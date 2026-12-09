import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { errorMessage } from '../../core/api.service';
import { IconComponent } from '../../shared/icon.component';

@Component({
  selector: 'app-login',
  imports: [IconComponent],
  template: `
    <div class="login">
      <section class="login-art">
        <div class="row">
          <div class="brand-mark"><app-icon name="fingerprint" [size]="22" /></div>
          <span class="brand-name">BioPointage</span>
        </div>
        <div>
          <h1>Chaque présence compte, une empreinte suffit.</h1>
          <p>Pointage biométrique, emplois du temps, absences et paiements réunis dans un seul espace pour l'administration, les professeurs et les étudiants.</p>
        </div>
        <div class="login-points">
          <div><app-icon name="fingerprint" />Identification par empreinte digitale</div>
          <div><app-icon name="clock" />Heures effectives des professeurs calculées automatiquement</div>
          <div><app-icon name="chart" />Suivi en temps réel des présences et des paiements</div>
        </div>
      </section>

      <section class="login-form">
        <div class="login-card stack" style="gap:22px">
          <div>
            <h2>Connexion</h2>
            <p class="muted" style="margin-top:6px">Entrez vos identifiants pour accéder à votre espace.</p>
          </div>
          <div class="role-hint">
            <div><app-icon name="shield" [size]="20" />Administration</div>
            <div><app-icon name="user" [size]="20" />Professeur</div>
            <div><app-icon name="cap" [size]="20" />Étudiant</div>
          </div>
          <div class="stack">
            <div class="field">
              <label for="email">Adresse e-mail</label>
              <div class="input-ico"><app-icon name="mail" [size]="18" /><input id="email" class="input" type="email" autocomplete="username" [value]="email()" (input)="email.set($any($event.target).value)" (keydown.enter)="submit()" placeholder="nom@etablissement.sn" /></div>
            </div>
            <div class="field">
              <label for="pwd">Mot de passe</label>
              <div class="input-ico"><app-icon name="lock" [size]="18" /><input id="pwd" class="input" [type]="show() ? 'text' : 'password'" autocomplete="current-password" [value]="password()" (input)="password.set($any($event.target).value)" (keydown.enter)="submit()" placeholder="Votre mot de passe" /></div>
              <button type="button" class="btn ghost sm" style="align-self:flex-start" (click)="show.set(!show())"><app-icon [name]="show() ? 'eye' : 'lock'" [size]="16" />{{ show() ? 'Masquer' : 'Afficher' }} le mot de passe</button>
            </div>
            @if (error()) { <div class="err" role="alert">{{ error() }}</div> }
            <button class="btn primary block" type="button" [disabled]="loading() || !email() || !password()" (click)="submit()">
              {{ loading() ? 'Connexion en cours...' : 'Se connecter' }}
            </button>
          </div>
        </div>
      </section>
    </div>
  `,
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  email = signal('');
  password = signal('');
  show = signal(false);
  loading = signal(false);
  error = signal('');

  submit() {
    if (this.loading() || !this.email() || !this.password()) return;
    this.loading.set(true);
    this.error.set('');
    this.auth.login(this.email().trim(), this.password()).subscribe({
      next: (u) => this.router.navigateByUrl(this.auth.homeFor(u.role)),
      error: (e) => { this.loading.set(false); this.error.set(e.status === 401 || e.status === 422 ? 'Identifiants incorrects.' : errorMessage(e)); },
    });
  }
}
