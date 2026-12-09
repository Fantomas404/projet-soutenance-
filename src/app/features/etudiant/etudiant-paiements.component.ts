import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { fmtDate, fmtMoney, label, tone } from '../../core/utils';
import { EmptyComponent, SkeletonComponent, StatComponent } from '../../shared/ui';

@Component({
  selector: 'app-etudiant-paiements',
  imports: [EmptyComponent, SkeletonComponent, StatComponent],
  template: `
    <div class="page-head"><div><h1>Mes paiements</h1><p>Historique de votre scolarité et statut financier.</p></div></div>
    <div class="grid c3" style="margin-bottom:18px">
      <app-stat icon="wallet" label="Total versé" [value]="money(total())" tone="ok" />
      <app-stat icon="file" label="Paiements enregistrés" [value]="items().length" tone="info" />
      <app-stat icon="shield" label="Statut" [value]="global()" />
    </div>
    <div class="card">
      @if (loading()) {
        <app-skeleton />
      } @else if (!items().length) {
        <app-empty icon="wallet" title="Aucun paiement" text="Vos paiements apparaîtront ici dès leur enregistrement par l'administration." />
      } @else {
        <div class="table-wrap"><table class="table">
          <thead><tr><th>Motif</th><th>Montant</th><th>Date</th><th>Statut</th></tr></thead>
          <tbody>
            @for (p of items(); track p.id) {
              <tr><td class="strong">{{ p.motif ?? p.type ?? 'Scolarité' }}</td><td>{{ money(p.montant) }}</td><td>{{ fmtD(p.date_paiement ?? p.created_at) }}</td><td><span class="badge" [class]="'badge ' + tone(p.statut)">{{ label(p.statut) }}</span></td></tr>
            }
          </tbody>
        </table></div>
      }
    </div>
  `,
})
export class EtudiantPaiementsComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  readonly tone = tone; readonly label = label; readonly fmtD = fmtDate; readonly money = fmtMoney;
  items = signal<any[]>([]);
  loading = signal(true);
  total = computed(() => this.items().filter((p) => !/impay/i.test(p.statut ?? '')).reduce((n, p) => n + Number(p.montant || 0), 0));
  global = computed(() => (!this.items().length ? 'Aucun paiement' : this.items().every((p) => /^pay|valid/i.test(p.statut ?? '')) ? 'À jour' : this.items().some((p) => /impay/i.test(p.statut ?? '')) ? 'Impayé' : 'Partiel'));

  ngOnInit() {
    const id = this.auth.user()?.profileId;
    this.api.listSafe(id ? `/etudiants/${id}/paiements` : '/paiements').subscribe((l) => { this.items.set(l); this.loading.set(false); });
  }
}
