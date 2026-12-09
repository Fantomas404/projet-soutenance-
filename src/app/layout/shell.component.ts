import { Component, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { ACCENTS, ThemeService } from '../core/theme.service';
import { ToastService } from '../core/toast.service';
import { ApiService } from '../core/api.service';
import { initials } from '../core/utils';
import { IconComponent } from '../shared/icon.component';
import { NAV, ROLE_LABEL } from './nav.config';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconComponent],
  template: `
    <div class="shell" [class.collapsed]="collapsed()" [class.mobile-open]="mobileOpen()">
      <aside class="sidebar" aria-label="Navigation principale">
        <div class="brand">
          <div class="brand-mark"><app-icon name="fingerprint" [size]="22" /></div>
          <div class="brand-text">
            <div class="brand-name">BioPointage</div>
            <div class="brand-role">{{ roleLabel() }}</div>
          </div>
        </div>
        <nav class="nav">
          @for (g of groups(); track g.title) {
            <div class="nav-group">
              <div class="nav-title">{{ g.title }}</div>
              @for (i of g.items; track i.path) {
                <a class="nav-item" [routerLink]="i.path" routerLinkActive="active" [title]="collapsed() ? i.label : ''">
                  <app-icon [name]="i.icon" />
                  <span class="nav-label">{{ i.label }}</span>
                  @if (i.badge && unread() > 0) { <span class="nav-badge">{{ unread() }}</span> }
                </a>
              }
            </div>
          }
        </nav>
        <div class="side-foot">
          <div class="user-card">
            <div class="avatar">{{ ini() }}</div>
            <div class="who">
              <div class="name">{{ auth.user()?.name }}</div>
              <div class="role">{{ roleLabel() }}</div>
            </div>
            <button class="icon-btn-dark" type="button" (click)="auth.logout()" title="Se déconnecter" aria-label="Se déconnecter"><app-icon name="logout" [size]="18" /></button>
          </div>
        </div>
      </aside>

      <div class="main">
        <header class="topbar">
          <button class="icon-btn menu-toggle" type="button" (click)="mobileOpen.set(!mobileOpen())" aria-label="Ouvrir le menu"><app-icon name="menu" /></button>
          <button class="icon-btn desktop-only" type="button" (click)="toggleCollapse()" [attr.aria-label]="collapsed() ? 'Agrandir le menu' : 'Réduire le menu'"><app-icon [name]="collapsed() ? 'right' : 'panel'" /></button>
          <div class="search"><app-icon name="search" [size]="18" /><input type="search" placeholder="Rechercher dans la page..." (input)="onSearch($event)" aria-label="Rechercher" /></div>
          <span class="spacer"></span>

          <div class="dropdown">
            <button class="icon-btn" type="button" (click)="menu.set(menu() === 'theme' ? null : 'theme')" aria-label="Apparence"><app-icon name="palette" /></button>
            @if (menu() === 'theme') {
              <div class="dropdown-panel">
                <div class="dropdown-title">Mode</div>
                <div class="seg">
                  <button type="button" [class.on]="theme.mode() === 'light'" (click)="theme.setMode('light')"><app-icon name="sun" [size]="16" />Clair</button>
                  <button type="button" [class.on]="theme.mode() === 'dark'" (click)="theme.setMode('dark')"><app-icon name="moon" [size]="16" />Sombre</button>
                  <button type="button" [class.on]="theme.mode() === 'system'" (click)="theme.setMode('system')"><app-icon name="monitor" [size]="16" />Auto</button>
                </div>
                <div class="dropdown-title" style="margin-top:8px">Couleur d'accent</div>
                <div class="swatches">
                  @for (a of accents; track a.id) {
                    <button type="button" class="swatch" [class.on]="theme.accent() === a.id" [style.background]="a.color" [title]="a.label" [attr.aria-label]="a.label" (click)="theme.setAccent(a.id)">
                      @if (theme.accent() === a.id) { <app-icon name="check" [size]="14" /> }
                    </button>
                  }
                </div>
              </div>
            }
          </div>

          <a class="icon-btn" [routerLink]="notifPath()" aria-label="Notifications">
            <app-icon name="bell" />
            @if (unread() > 0) { <span class="dot-badge">{{ unread() }}</span> }
          </a>

          <div class="dropdown">
            <button class="row icon-btn" style="display:flex;width:auto;padding:0 10px 0 6px;gap:8px" type="button" (click)="menu.set(menu() === 'user' ? null : 'user')">
              <span class="avatar" style="width:30px;height:30px">{{ ini() }}</span><app-icon name="down" [size]="16" />
            </button>
            @if (menu() === 'user') {
              <div class="dropdown-panel">
                <div class="dropdown-title">{{ auth.user()?.name }}<br>{{ auth.user()?.email }}</div>
                <button class="dropdown-item" type="button" (click)="auth.logout()"><app-icon name="logout" [size]="18" />Se déconnecter</button>
              </div>
            }
          </div>
        </header>
        <main class="page"><router-outlet /></main>
      </div>
    </div>

    <div class="toasts" aria-live="polite">
      @for (t of toast.toasts(); track t.id) {
        <div class="toast" [class.error]="t.kind === 'error'"><app-icon [name]="t.kind === 'error' ? 'alert' : 'check'" [size]="18" />{{ t.text }}</div>
      }
    </div>
  `,
})
export class ShellComponent implements OnInit {
  auth = inject(AuthService);
  theme = inject(ThemeService);
  toast = inject(ToastService);
  private api = inject(ApiService);
  private router = inject(Router);

  accents = ACCENTS;
  collapsed = signal(localStorage.getItem('bp.collapsed') === '1');
  mobileOpen = signal(false);
  menu = signal<'theme' | 'user' | null>(null);
  unread = signal(0);

  groups = computed(() => NAV[this.auth.role() ?? 'admin']);
  roleLabel = computed(() => ROLE_LABEL[this.auth.role() ?? 'admin']);
  ini = computed(() => initials(this.auth.user()?.name ?? ''));
  notifPath = computed(() => `/${this.auth.role() === 'admin' ? 'admin' : this.auth.role()}/notifications`);

  ngOnInit() {
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => { this.mobileOpen.set(false); this.menu.set(null); });
    this.api.listSafe('/notifications').subscribe((l) => this.unread.set(l.filter((n) => !n.lu && !n.lue && !n.read_at && !n.est_lue).length));
    // Rafraîchit le profil (ids étudiant / professeur) si besoin
    if (this.auth.role() !== 'admin' && !this.auth.user()?.profileId) this.auth.refresh().subscribe({ error: () => {} });
  }

  toggleCollapse() {
    this.collapsed.update((v) => !v);
    localStorage.setItem('bp.collapsed', this.collapsed() ? '1' : '0');
  }

  onSearch(e: Event) {
    window.dispatchEvent(new CustomEvent('bp:search', { detail: (e.target as HTMLInputElement).value }));
  }

  @HostListener('document:click', ['$event']) outside(e: Event) {
    if (!(e.target as HTMLElement).closest('.dropdown')) this.menu.set(null);
  }
}
