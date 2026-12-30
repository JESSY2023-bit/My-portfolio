import { Component, DestroyRef, NgZone, afterNextRender, computed, effect, inject, signal } from '@angular/core';
import { TranslationService } from './translation.service';
import { FEATURED, MILESTONES, OTHER_PROJECTS, PORTRAIT, SKILL_GROUPS, Text } from './portfolio.data';
import { Reveal, SlatLight, Track, prefersReducedMotion } from './motion';

@Component({
  selector: 'app-root',
  imports: [Reveal, SlatLight, Track],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly i18n = inject(TranslationService);
  private readonly zone = inject(NgZone);
  protected readonly language = this.i18n.language;
  /** Noir et bleu ciel par défaut ; le thème clair reste au choix du visiteur. */
  protected readonly dark = signal(true);
  protected readonly menuOpen = signal(false);
  protected readonly active = signal('');
  /** Étape du parcours ouverte : la plus récente au départ. */
  protected readonly openStep = signal(0);

  protected readonly name = ['Jessy', 'Odriv'];
  protected readonly slats = Array.from({ length: 12 }, (_, i) => i);
  protected readonly shutters = Array.from({ length: 8 }, (_, i) => i);
  protected readonly lead = computed(() => this.i18n.translate('aboutText1').split(' '));

  protected readonly portrait = PORTRAIT;
  protected readonly featured = FEATURED;
  protected readonly projects = OTHER_PROJECTS;
  protected readonly skillGroups = SKILL_GROUPS;
  protected readonly milestones = MILESTONES;
  protected readonly year = new Date().getFullYear();

  constructor() {
    const destroyRef = inject(DestroyRef);

    effect(() => {
      document.documentElement.dataset['theme'] = this.dark() ? 'dark' : 'light';
      document.documentElement.lang = this.language();
    });

    // Section en cours de lecture : lien du menu souligné.
    afterNextRender(() => {
      const spy = new IntersectionObserver(
        (entries) => {
          for (const e of entries) if (e.isIntersecting) this.active.set(e.target.id);
        },
        { rootMargin: '-45% 0px -50% 0px' },
      );
      document.querySelectorAll('main > section[id]').forEach((s) => spy.observe(s));

      destroyRef.onDestroy(() => spy.disconnect());
    });
  }

  protected t(key: string): string {
    return this.i18n.translate(key);
  }

  protected l(text: Text | string): string {
    return typeof text === 'string' ? text : text[this.language()];
  }

  protected toggleLanguage(): void {
    this.transition(() => this.i18n.toggle());
  }

  /** Le nouveau thème s'étend en cercle depuis le bouton. */
  protected toggleTheme(event: MouseEvent): void {
    const r = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    this.transition(
      () => this.dark.update((v) => !v),
      () =>
        document.documentElement.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 550, easing: 'cubic-bezier(.3, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' },
        ),
    );
  }

  protected toggleMenu(): void {
    this.menuOpen.update((v) => !v);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  private transition(change: () => void, onReady?: () => void): void {
    if (prefersReducedMotion() || !document.startViewTransition) {
      change();
      return;
    }
    document.documentElement.classList.toggle('vt-circle', !!onReady);
    // Le navigateur appelle ce rappel hors zone ; `run` y revient et rend la page aussitôt.
    const vt = document.startViewTransition(() => this.zone.run(change));
    // Une transition interrompue par un nouveau clic rejette `ready` : sans conséquence.
    vt.ready.then(onReady, () => undefined);
  }
}
