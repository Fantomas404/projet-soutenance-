import { Injectable, signal } from '@angular/core';

export type Mode = 'light' | 'dark' | 'system';
export type Accent = 'amber' | 'teal' | 'indigo' | 'rose';
export const ACCENTS: { id: Accent; label: string; color: string }[] = [
  { id: 'amber', label: 'Ambre', color: '#e8a010' },
  { id: 'teal', label: 'Turquoise', color: '#14a091' },
  { id: 'indigo', label: 'Indigo', color: '#5a6bf0' },
  { id: 'rose', label: 'Rose', color: '#e0446a' },
];

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly mode = signal<Mode>((localStorage.getItem('bp.mode') as Mode) || 'system');
  readonly accent = signal<Accent>((localStorage.getItem('bp.accent') as Accent) || 'amber');
  /** Incrémenté à chaque changement pour que les graphiques relisent les couleurs CSS. */
  readonly version = signal(0);
  private mq = matchMedia('(prefers-color-scheme: dark)');

  constructor() {
    this.mq.addEventListener('change', () => this.mode() === 'system' && this.apply());
    this.apply();
  }

  setMode(m: Mode) { this.mode.set(m); localStorage.setItem('bp.mode', m); this.apply(); }
  setAccent(a: Accent) { this.accent.set(a); localStorage.setItem('bp.accent', a); this.apply(); }
  get isDark() { return document.documentElement.dataset['theme'] === 'dark'; }
  toggle() { this.setMode(this.isDark ? 'light' : 'dark'); }

  private apply() {
    const dark = this.mode() === 'dark' || (this.mode() === 'system' && this.mq.matches);
    document.documentElement.dataset['theme'] = dark ? 'dark' : 'light';
    document.documentElement.dataset['accent'] = this.accent();
    this.version.update((v) => v + 1);
  }
}
