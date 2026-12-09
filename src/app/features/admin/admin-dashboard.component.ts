import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { dateOf, fmtDate, fmtDateTime, fmtMoney, fullName, hhmm, isoDay, label, tone } from '../../core/utils';
import { ChartComponent, Series } from '../../shared/chart.component';
import { IconComponent } from '../../shared/icon.component';
import { EmptyComponent, StatComponent } from '../../shared/ui';

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink, ChartComponent, IconComponent, StatComponent, EmptyComponent],
  template: `
    <div class="page-head">
      <div>
        <h1>Bonjour, {{ firstName() }}</h1>
        <p>Voici l'activité de l'établissement aujourd'hui, {{ today }}.</p>
      </div>
      <span class="spacer"></span>
      <a class="btn" routerLink="/admin/notifications"><app-icon name="send" [size]="18" />Envoyer une notification</a>
      <a class="btn primary" routerLink="/admin/etudiants"><app-icon name="plus" [size]="18" />Nouvel étudiant</a>
    </div>

    <div class="grid c4">
      <app-stat icon="cap" label="Étudiants" [value]="d().etudiants.length" />
      <app-stat icon="user" label="Professeurs" [value]="d().professeurs.length" tone="info" />
      <app-stat icon="fingerprint" label="Pointages aujourd'hui" [value]="pointagesToday()" tone="ok" />
      <app-stat icon="alert" label="Absences non justifiées" [value]="absencesOpen()" tone="danger" />
    </div>

    <div class="grid main-side mt">
      <div class="card">
        <div class="card-head"><div><h2>Pointages des 14 derniers jours</h2><p>Évolution quotidienne des passages biométriques</p></div></div>
        <div class="chart-box"><app-chart type="line" [labels]="days().labels" [series]="pointageSeries()" label="Pointages par jour" /></div>
      </div>
      <div class="card">
        <div class="card-head"><div><h2>Statut des paiements</h2><p>Répartition des étudiants</p></div></div>
        <div class="chart-box"><app-chart type="doughnut" [labels]="paiementChart().labels" [series]="paiementChart().series" label="Statut des paiements" /></div>
      </div>
    </div>

    <div class="grid c2 mt">
      <div class="card">
        <div class="card-head"><div><h2>Effectif par classe</h2><p>Nombre d'étudiants inscrits</p></div></div>
        <div class="chart-box sm"><app-chart type="bar" [labels]="classChart().labels" [series]="classChart().series" label="Effectif par classe" /></div>
      </div>
      <div class="card">
        <div class="card-head"><div><h2>Absences</h2><p>Justifiées et non justifiées</p></div></div>
        <div class="chart-box sm"><app-chart type="doughnut" [labels]="absenceChart().labels" [series]="absenceChart().series" label="Absences" /></div>
      </div>
    </div>

    <div class="grid main-side mt">
      <div class="card">
        <div class="card-head"><h2>Dernières absences</h2><span class="spacer"></span><a class="btn sm" routerLink="/admin/absences">Voir tout</a></div>
        @if (!recentAbsences().length) {
          <app-empty icon="check" title="Aucune absence" text="Les absences enregistrées apparaîtront ici." />
        } @else {
          <div class="table-wrap" style="margin-top:14px">
            <table class="table">
              <thead><tr><th>Étudiant</th><th>Cours</th><th>Date</th><th>Statut</th></tr></thead>
              <tbody>
                @for (a of recentAbsences(); track a.id) {
                  <tr>
                    <td class="strong">{{ name(a.etudiant) }}</td>
                    <td>{{ a.seance?.cours?.libelle ?? a.cours?.libelle ?? '-' }}</td>
                    <td>{{ fmt(a) }}</td>
                    <td><span class="badge" [class]="'badge ' + tone(status(a))">{{ label(status(a)) }}</span></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
      <div class="card">
        <div class="card-head"><h2>Séances du jour</h2><span class="spacer"></span><a class="btn sm" routerLink="/admin/seances">Planning</a></div>
        @if (!todaySeances().length) {
          <app-empty icon="calendar" title="Aucune séance aujourd'hui" text="Les cours planifiés pour aujourd'hui s'afficheront ici." />
        } @else {
          <div style="margin-top:8px">
            @for (s of todaySeances(); track s.id) {
              <div class="list-item">
                <span class="stat-ico" style="width:40px;height:40px"><app-icon name="clock" [size]="18" /></span>
                <div style="min-width:0;flex:1">
                  <div class="strong">{{ s.cours?.libelle ?? 'Séance #' + s.id }}</div>
                  <div class="muted small">{{ hhmm(s.heure_debut) }} - {{ hhmm(s.heure_fin) || '...' }} - {{ name(s.professeur) }}</div>
                </div>
                <span class="badge" [class]="'badge ' + tone(s.statut)">{{ label(s.statut ?? 'planifiée') }}</span>
              </div>
            }
          </div>
        }
      </div>
    </div>

    <div class="card mt">
      <div class="card-head"><div><h2>Encaissements</h2><p>Total des paiements enregistrés : {{ totalPaid() }}</p></div></div>
      <div style="padding:14px 20px 20px"><div class="progress"><span [style.width.%]="paidRate()"></span></div><p class="muted small" style="margin-top:8px">{{ paidRate() }} % des étudiants sont à jour de leur scolarité</p></div>
    </div>
  `,
})
export class AdminDashboardComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);

  today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  firstName = computed(() => (this.auth.user()?.name ?? '').split(' ')[0] || 'Administrateur');
  d = signal<{ etudiants: any[]; professeurs: any[]; classes: any[]; pointages: any[]; absences: any[]; paiements: any[]; seances: any[] }>({
    etudiants: [], professeurs: [], classes: [], pointages: [], absences: [], paiements: [], seances: [],
  });

  readonly tone = tone;
  readonly label = label;
  readonly hhmm = hhmm;
  readonly name = fullName;
  readonly fmt = (a: any) => fmtDate(dateOf(a));

  ngOnInit() {
    forkJoin({
      etudiants: this.api.listSafe('/etudiants'),
      professeurs: this.api.listSafe('/professeurs'),
      classes: this.api.listSafe('/classes'),
      pointages: this.api.listSafe('/pointages'),
      absences: this.api.listSafe('/absences'),
      paiements: this.api.listSafe('/paiements'),
      seances: this.api.listSafe('/seances'),
    }).subscribe((r) => this.d.set(r));
  }

  status = (a: any) => (a.est_justifiee || a.justifiee ? 'justifiée' : a.statut ?? 'non justifiée');

  pointagesToday = computed(() => this.d().pointages.filter((p) => { const x = dateOf(p); return x && isoDay(x) === isoDay(new Date()); }).length);
  absencesOpen = computed(() => this.d().absences.filter((a) => !/^justifi/.test(this.status(a))).length);
  recentAbsences = computed(() => [...this.d().absences].sort((a, b) => (dateOf(b)?.getTime() ?? 0) - (dateOf(a)?.getTime() ?? 0)).slice(0, 5));
  todaySeances = computed(() => this.d().seances.filter((s) => (s.date ?? '').slice(0, 10) === isoDay(new Date())).slice(0, 6));

  days = computed(() => {
    const keys: string[] = [], labels: string[] = [];
    for (let i = 13; i >= 0; i--) {
      const x = new Date(); x.setDate(x.getDate() - i);
      keys.push(isoDay(x)); labels.push(x.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }));
    }
    return { keys, labels };
  });
  pointageSeries = computed<Series[]>(() => {
    const { keys } = this.days();
    const count = keys.map(() => 0);
    this.d().pointages.forEach((p) => { const x = dateOf(p); const i = x ? keys.indexOf(isoDay(x)) : -1; if (i >= 0) count[i]++; });
    return [{ label: 'Pointages', data: count }];
  });

  private payStatus = (p: any) => String(p.statut ?? '').toLowerCase();
  paiementChart = computed(() => {
    const p = this.d().paiements;
    const paye = p.filter((x) => /^pay|valid/.test(this.payStatus(x))).length;
    const partiel = p.filter((x) => /partiel/.test(this.payStatus(x))).length;
    const impaye = p.length - paye - partiel;
    return { labels: ['Payé', 'Partiel', 'Impayé'], series: [{ label: 'Paiements', data: [paye, partiel, impaye], color: ['#11806f', '#e8a010', '#cf3a31'] }] as Series[] };
  });
  paidRate = computed(() => {
    const p = this.d().paiements;
    return p.length ? Math.round((p.filter((x) => /^pay|valid/.test(this.payStatus(x))).length / p.length) * 100) : 0;
  });
  totalPaid = computed(() => fmtMoney(this.d().paiements.filter((x) => /^pay|valid|partiel/.test(this.payStatus(x))).reduce((s, x) => s + Number(x.montant || 0), 0)));
  classChart = computed(() => {
    const byClass = new Map<string, number>();
    this.d().classes.forEach((c) => byClass.set(c.nom ?? c.libelle ?? `#${c.id}`, c.etudiants_count ?? c.etudiants?.length ?? 0));
    if (![...byClass.values()].some((v) => v > 0)) {
      this.d().etudiants.forEach((e) => { const k = e.classe?.nom ?? (e.classe_id ? `Classe ${e.classe_id}` : 'Sans classe'); byClass.set(k, (byClass.get(k) ?? 0) + 1); });
    }
    return { labels: [...byClass.keys()], series: [{ label: 'Étudiants', data: [...byClass.values()] }] as Series[] };
  });
  absenceChart = computed(() => {
    const a = this.d().absences;
    const j = a.filter((x) => /^justifi/.test(this.status(x))).length;
    return { labels: ['Justifiées', 'Non justifiées'], series: [{ label: 'Absences', data: [j, a.length - j], color: ['#11806f', '#cf3a31'] }] as Series[] };
  });
}
