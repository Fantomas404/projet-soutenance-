import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { dateOf, fmtDate, hhmm, label, todayISO, tone } from '../../core/utils';
import { ChartComponent, Series } from '../../shared/chart.component';
import { IconComponent } from '../../shared/icon.component';
import { EmptyComponent, StatComponent } from '../../shared/ui';

@Component({
  selector: 'app-etudiant-dashboard',
  imports: [RouterLink, ChartComponent, IconComponent, StatComponent, EmptyComponent],
  template: `
    <div class="page-head">
      <div><h1>Bonjour, {{ firstName() }}</h1><p>Voici votre progression et vos prochains cours.</p></div>
      <span class="spacer"></span>
      <a class="btn primary" routerLink="/etudiant/valider-presence"><app-icon name="fingerprint" [size]="18" />Valider ma présence</a>
    </div>

    <div class="grid c4">
      <app-stat icon="check" label="Présences" [value]="presents()" tone="ok" />
      <app-stat icon="alert" label="Absences" [value]="absences().length" tone="danger" />
      <app-stat icon="trend" label="Assiduité" [value]="rate() + ' %'" />
      <app-stat icon="wallet" label="Scolarité" [value]="payLabel()" tone="info" />
    </div>

    <div class="grid main-side mt">
      <div class="card">
        <div class="card-head"><div><h2>Mes prochains cours</h2><p>Les séances à venir de votre classe</p></div><span class="spacer"></span><a class="btn sm" routerLink="/etudiant/emploi-du-temps">Emploi du temps</a></div>
        @if (!upcoming().length) {
          <app-empty icon="calendar" title="Aucun cours à venir" text="Votre emploi du temps est vide pour le moment." />
        } @else {
          <div style="margin-top:8px">
            @for (s of upcoming(); track s.id) {
              <div class="list-item">
                <span class="stat-ico" style="width:42px;height:42px"><app-icon name="book" [size]="18" /></span>
                <div style="flex:1;min-width:0">
                  <div class="strong">{{ s.cours?.libelle ?? 'Séance #' + s.id }}</div>
                  <div class="muted small">{{ fmtD(s.date) }} - {{ hhmm(s.heure_debut) }} à {{ hhmm(s.heure_fin) || '...' }}{{ s.salle ? ' - ' + s.salle : '' }}</div>
                </div>
                <span class="badge" [class]="'badge ' + tone(s.statut)">{{ label(s.statut ?? 'planifiée') }}</span>
              </div>
            }
          </div>
        }
      </div>
      <div class="card">
        <div class="card-head"><div><h2>Assiduité</h2><p>Présences et absences cumulées</p></div></div>
        <div class="chart-box"><app-chart type="doughnut" [labels]="chart().labels" [series]="chart().series" label="Assiduité" /></div>
      </div>
    </div>
  `,
})
export class EtudiantDashboardComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  readonly hhmm = hhmm; readonly tone = tone; readonly label = label; readonly fmtD = fmtDate;

  firstName = computed(() => (this.auth.user()?.name ?? '').split(' ')[0] || 'Étudiant');
  pointages = signal<any[]>([]);
  absences = signal<any[]>([]);
  paiements = signal<any[]>([]);
  seances = signal<any[]>([]);

  ngOnInit() {
    const u = this.auth.user();
    const id = u?.profileId;
    forkJoin({
      p: id ? this.api.listSafe(`/etudiants/${id}/pointages`) : this.api.listSafe('/pointages'),
      a: id ? this.api.listSafe(`/etudiants/${id}/absences`) : this.api.listSafe('/absences'),
      pay: id ? this.api.listSafe(`/etudiants/${id}/paiements`) : this.api.listSafe('/paiements'),
      s: this.api.listSafe('/seances'),
    }).subscribe(({ p, a, pay, s }) => {
      this.pointages.set(p); this.absences.set(a); this.paiements.set(pay);
      this.seances.set(u?.classeId ? s.filter((x) => (x.classe_id ?? x.cours?.classe_id) === u.classeId) : s);
    });
  }

  presents = computed(() => this.pointages().filter((p) => !/absent/i.test(p.statut ?? '')).length);
  rate = computed(() => { const t = this.presents() + this.absences().length; return t ? Math.round((this.presents() / t) * 100) : 100; });
  payLabel = computed(() => {
    const p = this.paiements();
    if (!p.length) return 'Aucun paiement';
    return p.every((x) => /^pay|valid/i.test(x.statut ?? '')) ? 'À jour' : p.some((x) => /impay/i.test(x.statut ?? '')) ? 'Impayé' : 'Partiel';
  });
  upcoming = computed(() => this.seances().filter((s) => String(s.date ?? '').slice(0, 10) >= todayISO()).sort((a, b) => String(a.date + a.heure_debut).localeCompare(String(b.date + b.heure_debut))).slice(0, 5));
  chart = computed(() => ({ labels: ['Présences', 'Absences'], series: [{ label: 'Assiduité', data: [this.presents(), this.absences().length], color: ['#11806f', '#cf3a31'] }] as Series[] }));
}
