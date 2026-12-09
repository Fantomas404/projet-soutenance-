import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { dateOf, fmtMoney, fullName, hoursBetween, isoDay, monthKey } from '../../core/utils';
import { ChartComponent, Series } from '../../shared/chart.component';
import { IconComponent } from '../../shared/icon.component';
import { StatComponent } from '../../shared/ui';

@Component({
  selector: 'app-reports',
  imports: [ChartComponent, IconComponent, StatComponent],
  template: `
    <div class="page-head">
      <div><h1>Rapports</h1><p>Assiduité, volume horaire et situation financière sur la période choisie.</p></div>
      <span class="spacer"></span>
      <div class="field"><label for="du">Du</label><input id="du" class="input" type="date" [value]="from()" (input)="from.set($any($event.target).value)" /></div>
      <div class="field"><label for="au">Au</label><input id="au" class="input" type="date" [value]="to()" (input)="to.set($any($event.target).value)" /></div>
    </div>

    <div class="grid c4">
      <app-stat icon="fingerprint" label="Pointages" [value]="pointages().length" />
      <app-stat icon="alert" label="Absences" [value]="absences().length" tone="danger" />
      <app-stat icon="clock" label="Heures de cours" [value]="totalHours() + ' h'" tone="info" />
      <app-stat icon="wallet" label="Encaissé" [value]="money(totalPaid())" tone="ok" />
    </div>

    <div class="grid c2 mt">
      <div class="card">
        <div class="card-head"><div><h2>Heures effectuées par professeur</h2><p>Séances terminées sur la période</p></div><span class="spacer"></span><button class="btn sm" type="button" (click)="exportHours()"><app-icon name="download" [size]="16" />CSV</button></div>
        <div class="chart-box"><app-chart type="bar" [labels]="hours().labels" [series]="hours().series" label="Heures par professeur" /></div>
      </div>
      <div class="card">
        <div class="card-head"><div><h2>Absences par mois</h2><p>Évolution de l'assiduité</p></div><span class="spacer"></span><button class="btn sm" type="button" (click)="exportAbsences()"><app-icon name="download" [size]="16" />CSV</button></div>
        <div class="chart-box"><app-chart type="line" [labels]="absMonth().labels" [series]="absMonth().series" label="Absences par mois" /></div>
      </div>
    </div>

    <div class="card mt">
      <div class="card-head"><div><h2>Encaissements par mois</h2><p>Montants payés sur la période</p></div><span class="spacer"></span><button class="btn sm" type="button" (click)="exportPaiements()"><app-icon name="download" [size]="16" />CSV</button></div>
      <div class="chart-box"><app-chart type="bar" [labels]="payMonth().labels" [series]="payMonth().series" label="Encaissements par mois" /></div>
    </div>
  `,
})
export class ReportsComponent implements OnInit {
  private api = inject(ApiService);
  readonly money = fmtMoney;

  from = signal(isoDay(new Date(new Date().getFullYear(), 0, 1)));
  to = signal(isoDay(new Date()));
  private all = signal<{ p: any[]; a: any[]; s: any[]; pay: any[] }>({ p: [], a: [], s: [], pay: [] });

  ngOnInit() {
    forkJoin({ p: this.api.listSafe('/pointages'), a: this.api.listSafe('/absences'), s: this.api.listSafe('/seances'), pay: this.api.listSafe('/paiements') }).subscribe((r) => this.all.set(r));
  }

  private inRange = (v: any) => { const d = dateOf({ date: v }); if (!d) return true; const k = isoDay(d); return k >= this.from() && k <= this.to(); };
  pointages = computed(() => this.all().p.filter((x) => this.inRange(dateOf(x))));
  absences = computed(() => this.all().a.filter((x) => this.inRange(dateOf(x))));
  paiements = computed(() => this.all().pay.filter((x) => this.inRange(x.date_paiement ?? x.created_at)));
  seances = computed(() => this.all().s.filter((x) => x.heure_fin && this.inRange(x.date)));

  totalHours = computed(() => Math.round(this.seances().reduce((n, s) => n + hoursBetween(s.heure_debut, s.heure_fin), 0) * 10) / 10);
  totalPaid = computed(() => this.paiements().filter((x) => !/impay/i.test(x.statut ?? '')).reduce((n, x) => n + Number(x.montant || 0), 0));

  hours = computed(() => {
    const m = new Map<string, number>();
    this.seances().forEach((s) => { const k = s.professeur ? fullName(s.professeur) : `Professeur ${s.professeur_id ?? '?'}`; m.set(k, (m.get(k) ?? 0) + hoursBetween(s.heure_debut, s.heure_fin)); });
    return { labels: [...m.keys()], series: [{ label: 'Heures', data: [...m.values()].map((v) => Math.round(v * 10) / 10) }] as Series[] };
  });
  private byMonth(rows: any[], dateFn: (r: any) => Date | null, val: (r: any) => number) {
    const m = new Map<string, number>();
    [...rows].sort((a, b) => (dateFn(a)?.getTime() ?? 0) - (dateFn(b)?.getTime() ?? 0)).forEach((r) => { const d = dateFn(r); if (d) m.set(monthKey(d), (m.get(monthKey(d)) ?? 0) + val(r)); });
    return { labels: [...m.keys()], data: [...m.values()] };
  }
  absMonth = computed(() => { const r = this.byMonth(this.absences(), dateOf, () => 1); return { labels: r.labels, series: [{ label: 'Absences', data: r.data }] as Series[] }; });
  payMonth = computed(() => { const r = this.byMonth(this.paiements().filter((x) => !/impay/i.test(x.statut ?? '')), (x) => dateOf({ date: x.date_paiement ?? x.created_at }), (x) => Number(x.montant || 0)); return { labels: r.labels, series: [{ label: 'FCFA', data: r.data }] as Series[] }; });

  private csv(name: string, head: string[], rows: any[][]) {
    const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const blob = new Blob(['\ufeff' + [head, ...rows].map((r) => r.map(esc).join(';')).join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `${name}-${isoDay(new Date())}.csv`; a.click(); URL.revokeObjectURL(a.href);
  }
  exportHours() { this.csv('heures-professeurs', ['Professeur', 'Heures'], this.hours().labels.map((l, i) => [l, this.hours().series[0].data[i]])); }
  exportAbsences() { this.csv('absences', ['Étudiant', 'Date', 'Statut'], this.absences().map((a) => [fullName(a.etudiant), dateOf(a)?.toISOString().slice(0, 10), a.statut ?? ''])); }
  exportPaiements() { this.csv('paiements', ['Étudiant', 'Montant', 'Date', 'Statut'], this.paiements().map((p) => [fullName(p.etudiant), p.montant, p.date_paiement ?? p.created_at, p.statut ?? ''])); }
}
