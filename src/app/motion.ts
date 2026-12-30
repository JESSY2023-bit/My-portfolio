import { Directive, ElementRef, NgZone, OnDestroy, OnInit, inject, input } from '@angular/core';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Ajoute la classe `in` la première fois que l'élément entre à l'écran.
 * En mouvement réduit, le CSS ne garde qu'un fondu, sans déplacement.
 */
@Directive({ selector: '[reveal]', host: { class: 'reveal', '[style.--delay]': 'delay() + "ms"' } })
export class Reveal implements OnInit, OnDestroy {
  readonly delay = input(0, { alias: 'reveal', transform: (v: unknown) => Number(v) || 0 });
  private readonly node = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private observer?: IntersectionObserver;

  ngOnInit(): void {
    if (!('IntersectionObserver' in window)) {
      this.node.classList.add('in');
      return;
    }
    this.observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          this.node.classList.add('in');
          this.observer?.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    );
    this.observer.observe(this.node);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}

/** Une seule boucle pour tous les suivis : on lit toutes les positions, puis on écrit. */
class ScrollLoop {
  private readonly items = new Set<Track>();
  private frame = 0;
  private readonly request = () => {
    this.frame ||= requestAnimationFrame(() => {
      this.frame = 0;
      const items = [...this.items];
      const values = items.map((i) => i.measure());
      items.forEach((i, n) => i.write(values[n]));
    });
  };

  add(item: Track): void {
    if (!this.items.size) {
      window.addEventListener('scroll', this.request, { passive: true });
      window.addEventListener('resize', this.request);
    }
    this.items.add(item);
    this.request();
  }

  delete(item: Track): void {
    this.items.delete(item);
    if (this.items.size) return;
    window.removeEventListener('scroll', this.request);
    window.removeEventListener('resize', this.request);
  }
}
const loop = new ScrollLoop();

/**
 * Expose --p (0 → 1) selon le défilement, à la souris comme au doigt.
 * `page` : toute la page ; `pin` : bloc plus haut que l'écran, tant qu'il est épinglé ;
 * `enter` : du bas de l'écran jusqu'au tiers supérieur ; `pass` : toute la traversée de l'écran.
 */
@Directive({ selector: '[track]' })
export class Track implements OnInit, OnDestroy {
  readonly mode = input.required<'page' | 'pin' | 'enter' | 'pass'>({ alias: 'track' });
  private readonly node = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly zone = inject(NgZone);
  private last = '';

  ngOnInit(): void {
    if (prefersReducedMotion() && this.mode() !== 'page') return;
    this.zone.runOutsideAngular(() => loop.add(this));
  }

  measure(): number {
    const vh = window.innerHeight;
    if (this.mode() === 'page') return window.scrollY / Math.max(1, document.documentElement.scrollHeight - vh);
    const r = this.node.getBoundingClientRect();
    if (this.mode() === 'pin') return -r.top / Math.max(1, r.height - vh);
    if (this.mode() === 'enter') return (vh - r.top) / (vh * 0.68);
    return (vh - r.top) / (vh + r.height);
  }

  write(value: number): void {
    const p = Math.min(1, Math.max(0, value)).toFixed(3);
    if (p !== this.last) this.node.style.setProperty('--p', (this.last = p));
  }

  ngOnDestroy(): void {
    loop.delete(this);
  }
}

/**
 * Lumière sur les lames du portrait. Elle balaie l'image à l'arrivée, puis suit la souris ou le doigt,
 * et glisse avec le défilement. La boucle s'arrête dès que la lumière est posée.
 */
@Directive({ selector: '[slatLight]' })
export class SlatLight implements OnInit, OnDestroy {
  private readonly node = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly zone = inject(NgZone);
  private slats: { el: HTMLElement; x: number }[] = [];
  private frame = 0;
  private x = -0.4;
  private target = -0.4;
  private sweepStart = 0;

  ngOnInit(): void {
    if (prefersReducedMotion()) return;
    this.zone.runOutsideAngular(() => {
      requestAnimationFrame(() => {
        this.measure();
        this.sweepStart = performance.now() + 500;
        this.run();
      });
      this.node.addEventListener('pointermove', this.onPointer, { passive: true });
      this.node.addEventListener('pointerdown', this.onPointer, { passive: true });
      window.addEventListener('scroll', this.onScroll, { passive: true });
      window.addEventListener('resize', this.measure);
    });
  }

  /** Centre de chaque lame, en part de la largeur de l'en-tête. */
  private readonly measure = () => {
    const box = this.node.getBoundingClientRect();
    this.slats = [...this.node.querySelectorAll<HTMLElement>('.slats-portrait > i')].map((el) => {
      const r = el.getBoundingClientRect();
      return { el, x: (r.left + r.width / 2 - box.left) / box.width };
    });
  };

  private readonly onPointer = (e: PointerEvent) => {
    this.sweepStart = 0;
    this.aim(e.clientX / this.node.clientWidth);
  };

  private readonly onScroll = () => {
    if (this.sweepStart || window.scrollY > window.innerHeight * 1.5) return;
    this.aim(0.7 - (window.scrollY / window.innerHeight) * 1.1);
  };

  private aim(x: number): void {
    this.target = x;
    this.run();
  }

  private run(): void {
    this.frame ||= requestAnimationFrame(this.tick);
  }

  private readonly tick = (now: number) => {
    this.frame = 0;
    if (this.sweepStart) {
      // Un aller, un retour, puis la lumière se pose sur le visage.
      const t = (now - this.sweepStart) / 1000;
      this.target = t < 0 ? -0.4 : t < 1.9 ? t * 0.8 - 0.3 : t < 3.4 ? 1.2 - (t - 1.9) * 0.8 : 0.7;
      if (t > 3.4) this.sweepStart = 0;
    }
    this.x += (this.target - this.x) * 0.09;
    for (const s of this.slats) {
      const d = (s.x - this.x) / 0.14;
      s.el.style.setProperty('--lit', Math.exp(-d * d).toFixed(3));
    }
    if (this.sweepStart || Math.abs(this.target - this.x) > 0.002) this.run();
  };

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
    this.node.removeEventListener('pointermove', this.onPointer);
    this.node.removeEventListener('pointerdown', this.onPointer);
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this.measure);
  }
}
