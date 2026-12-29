import { Directive, ElementRef, OnDestroy, OnInit, inject, input } from '@angular/core';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Fait apparaître l'élément (classe `in`) la première fois qu'il entre à l'écran. */
@Directive({ selector: '[reveal]', host: { class: 'reveal', '[style.--delay]': 'delay() + "ms"' } })
export class Reveal implements OnInit, OnDestroy {
  readonly delay = input(0, { alias: 'reveal', transform: (v: unknown) => Number(v) || 0 });
  private readonly el = inject(ElementRef<HTMLElement>);
  private observer?: IntersectionObserver;

  ngOnInit(): void {
    const node = this.el.nativeElement as HTMLElement;
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      node.classList.add('in');
      return;
    }
    this.observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          node.classList.add('in');
          this.observer?.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -10% 0px' },
    );
    this.observer.observe(node);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}

/** Lumière qui suit la souris : dévoile un peu plus le portrait autour du curseur. */
@Directive({ selector: '[lamp]', host: { '(pointermove)': 'move($event)', '(pointerleave)': 'off()' } })
export class Lamp implements OnDestroy {
  private readonly node = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private frame = 0;

  move(e: PointerEvent): void {
    if (e.pointerType !== 'mouse' || prefersReducedMotion()) return;
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => {
      const r = this.node.getBoundingClientRect();
      this.node.style.setProperty('--lx', `${e.clientX - r.left}px`);
      this.node.style.setProperty('--ly', `${e.clientY - r.top}px`);
      this.node.classList.add('lit');
    });
  }

  off(): void {
    cancelAnimationFrame(this.frame);
    this.node.classList.remove('lit');
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
  }
}

/** Expose --progress (0 → 1) : défilement de la page entière, ou de l'élément si mode = 'element'. */
@Directive({ selector: '[scrollProgress]' })
export class ScrollProgress implements OnInit, OnDestroy {
  readonly mode = input<'page' | 'element', unknown>('page', { alias: 'scrollProgress', transform: (v: unknown) => (v === 'element' ? 'element' : 'page') });
  private readonly el = inject(ElementRef<HTMLElement>);
  private frame = 0;
  private readonly update = () => {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => {
      const node = this.el.nativeElement as HTMLElement;
      let p: number;
      if (this.mode() === 'page') {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        p = max > 0 ? window.scrollY / max : 0;
      } else {
        const r = node.getBoundingClientRect();
        p = (window.innerHeight * 0.85 - r.top) / r.height;
      }
      p = Math.min(1, Math.max(0, p));
      node.style.setProperty('--progress', p.toFixed(4));
    });
  };

  ngOnInit(): void {
    if (prefersReducedMotion()) {
      (this.el.nativeElement as HTMLElement).style.setProperty('--progress', this.mode() === 'page' ? '0' : '1');
      return;
    }
    this.update();
    window.addEventListener('scroll', this.update, { passive: true });
    window.addEventListener('resize', this.update);
  }

  ngOnDestroy(): void {
    window.removeEventListener('scroll', this.update);
    window.removeEventListener('resize', this.update);
    cancelAnimationFrame(this.frame);
  }
}
