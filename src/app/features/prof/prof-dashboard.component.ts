import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { hhmm, hoursBetween, label, todayISO, tone } from '../../core/utils';
import { ChartComponent, Series } from '../../shared/chart.component';
import { IconComponent } from '../../shared/icon.component';
import { EmptyComponent, StatComponent } from '../../shared/ui';

@Component({
  selector: 'app-prof-dashboard',
  imports: [RouterLink, ChartComponent, IconComponent, StatComponent, EmptyComponent],
  template: `
    <div class="page-head">
      <div><h1>Bonjour, {{ firstName() }}</h1><p>Votre activité pédagogique en un coup d'oeil.</p></div>
      <span class="spacer"></span>
      <a class="btn primary" routerLink="/professeur/seances"><app-icon name="fingerprint" [size]="18" />Démarrer un cours</a>
    </div>

    <div class="grid c4">
      <app-stat icon="calendar" label="Séances aujourd'hui" [value]="today().length" />
      <app-stat icon="clock" label="Heures effectuées (mois)" [value]="monthHours() + ' h'" tone="ok" />
      <app-stat icon="check" label="Séances terminées (mois)" [value]="monthDone()" tone="info" />
      <app-stat icon="bell" label="Notifications non lues" [value]="unread()" tone="danger" />
    </div>

    <div class="grid main-side mt">
      <div class="card">
        <div class="card-head"><div><h2>Heures effectuées par semaine</h2><p>Six dernières semaines, calculées avec vos pointages</p></div></div>
        <div class="chart-box"><app-chart type="bar" [labels]="weeks().labels" [series]="weeks().series" label="Heures par semaine" /></div>
      </div>
      <div class="card">
        <div class="card-head"><h2>Cours du jour</h2><span class="spacer"></span><a class="btn sm" routerLink="/professeur/emploi-du-temps">Emploi du temps</a></div>
        @if (!today().length) {
          <app-empty icon="calendar" title="Pas de cours aujourd'hui" text="Profitez-en pour mettre à jour vos cahiers de texte." />
        } @else {
          <div style="margin-top:8px">
            @for (s of today(); track s.id) {
              <div class="list-item">
                <span class="stat-ico" style="width:40px;height:40px"><app-icon name="clock" [size]="18" /></span>
                <div style="flex:1;min-width:0">
                  <div class="strong">{{ s.cours?.intitule ?? 'Séance #' + s.id }}</div>
                  <div class="muted small">{{ hhmm(s.heure_debut) }} - {{ hhmm(s.heure_fin) || '...' }} - {{ s.classe?.nom ?? s.cours?.classe?.nom ?? '' }}</div>
                </div>
                <span class="badge" [class]="'badge ' + tone(s.statut)">{{ label(s.statut ?? 'planifiée') }}</span>
              </div>
            }
          </div>
        }
      </div>
    </div>

    <div class="grid c3 mt">
      <a class="card card-pad row" routerLink="/professeur/presences"><span class="stat-ico"><app-icon name="clipboard" /></span><div><div class="strong">Gérer les présences</div><div class="muted small">Marquer présents et absents</div></div></a>
      <a class="card card-pad row" routerLink="/professeur/cahier-de-texte"><span class="stat-ico info"><app-icon name="book" /></span><div><div class="strong">Cahier de texte</div><div class="muted small">Renseigner le contenu des cours</div></div></a>
      <a class="card card-pad row" routerLink="/professeur/notifications"><span class="stat-ico ok"><app-icon name="bell" /></span><div><div class="strong">Notifications</div><div class="muted small">Messages de l'administration</div></div></a>
    </div>
  `,
})
export class ProfDashboardComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  readonly hhmm = hhmm; readonly tone = tone; readonly label = label;

  firstName = computed(() => (this.auth.user()?.name ?? '').split(' ')[0] || 'Professeur');
  seances = signal<any[]>([]);
  unread = signal(0);

  ngOnInit() {
    const id = this.auth.user()?.profileId;
    forkJoin({ s: this.api.listSafe('/seances'), n: this.api.listSafe('/notifications') }).subscribe(({ s, n }) => {
      this.seances.set(id ? s.filter((x) => (x.professeur_id ?? x.professeur?.id) === id) : s);
      this.unread.set(n.filter((x) => !(x.lu || x.lue || x.read_at || x.est_lue)).length);
    });
  }

  today = computed(() => this.seances().filter((s) => String(s.date ?? '').slice(0, 10) === todayISO()));
  private monthSeances = computed(() => {
    const m = new Date().getMonth(), y = new Date().getFullYear();
    return this.seances().filter((s) => { const d = new Date(s.date); return d.getMonth() === m && d.getFullYear() === y && s.heure_fin; });
  });
  monthHours = computed(() => Math.round(this.monthSeances().reduce((n, s) => n + hoursBetween(s.heure_debut, s.heure_fin), 0) * 10) / 10);
  monthDone = computed(() => this.monthSeances().length);
  weeks = computed(() => {
    const labels: string[] = [], data: number[] = [];
    const now = new Date(); now.setHours(0, 0, 0, 0);
    const monday = new Date(now); monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    for (let i = 5; i >= 0; i--) {
      const a = new Date(monday); a.setDate(a.getDate() - i * 7);
      const b = new Date(a); b.setDate(b.getDate() + 7);
      labels.push(a.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }));
      data.push(Math.round(this.seances().filter((s) => { const d = new Date(s.date); return d >= a && d < b && s.heure_fin; }).reduce((n, s) => n + hoursBetween(s.heure_debut, s.heure_fin), 0) * 10) / 10);
    }
    return { labels, series: [{ label: 'Heures', data }] as Series[] };
  });
}
