import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ApiService, errorMessage } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { fmtDate, todayISO } from '../../core/utils';
import { IconComponent } from '../../shared/icon.component';
import { ModalComponent } from '../../shared/modal.component';
import { EmptyComponent, SkeletonComponent } from '../../shared/ui';

@Component({
  selector: 'app-prof-cahier',
  imports: [IconComponent, ModalComponent, EmptyComponent, SkeletonComponent],
  template: `
    <div class="page-head">
      <div><h1>Cahier de texte</h1><p>Consignez le contenu de chaque séance et consultez votre historique.</p></div>
      <span class="spacer"></span>
      @if (cahiers().length) {
        <div class="field" style="min-width:260px">
          <select class="input" aria-label="Cahier" (change)="open($any($event.target).value)">
            @for (c of cahiers(); track c.id) { <option [value]="c.id" [selected]="current()?.id === c.id">{{ c.cours?.intitule ?? 'Cahier #' + c.id }} {{ c.classe?.nom ? '- ' + c.classe.nom : '' }}</option> }
          </select>
        </div>
        <button class="btn primary" type="button" (click)="entryOpen.set(true)"><app-icon name="plus" [size]="18" />Nouvelle entrée</button>
      }
    </div>

    @if (loading()) {
      <div class="card"><app-skeleton /></div>
    } @else if (!cahiers().length) {
      <div class="card"><app-empty icon="book" title="Aucun cahier de texte" text="Demandez à l'administration de créer le cahier de votre cours, ou créez-le depuis la section Cahiers de texte." /></div>
    } @else {
      <div class="card">
        @if (!entries().length) {
          <app-empty icon="file" title="Aucune entrée" text="Ajoutez la première entrée pour ce cahier de texte." />
        } @else {
          @for (e of entries(); track e.id) {
            <div class="list-item" style="align-items:flex-start">
              <span class="stat-ico" style="width:42px;height:42px"><app-icon name="file" [size]="18" /></span>
              <div style="flex:1;min-width:0">
                <div class="strong">{{ fmtD(e.date ?? e.created_at) }} - {{ hm(e.heure_debut) }} à {{ hm(e.heure_fin) }}</div>
                <div class="muted" style="white-space:pre-line">{{ e.contenu }}</div>
              </div>
            </div>
          }
        }
      </div>
    }

    @if (entryOpen()) {
      <app-modal title="Nouvelle entrée" (closed)="entryOpen.set(false)">
        <div class="form-grid">
          <div class="field"><label for="d">Date</label><input id="d" class="input" type="date" [value]="form().date" (input)="patch('date', $any($event.target).value)" /></div>
          <div class="field"><label for="hd">Heure de début</label><input id="hd" class="input" type="time" [value]="form().heure_debut" (input)="patch('heure_debut', $any($event.target).value)" /></div>
          <div class="field"><label for="hf">Heure de fin</label><input id="hf" class="input" type="time" [value]="form().heure_fin" (input)="patch('heure_fin', $any($event.target).value)" /></div>
          <div class="field full"><label for="ct">Contenu abordé</label><textarea id="ct" class="input" [value]="form().contenu" (input)="patch('contenu', $any($event.target).value)"></textarea></div>
        </div>
        @if (formError()) { <p class="err" role="alert" style="margin-top:14px">{{ formError() }}</p> }
        <ng-container foot>
          <button class="btn" type="button" (click)="entryOpen.set(false)">Annuler</button>
          <button class="btn primary" type="button" [disabled]="saving()" (click)="save()">{{ saving() ? 'Enregistrement...' : 'Enregistrer' }}</button>
        </ng-container>
      </app-modal>
    }
  `,
})
export class ProfCahierComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  readonly fmtD = fmtDate;

  cahiers = signal<any[]>([]);
  current = signal<any>(null);
  entries = signal<any[]>([]);
  loading = signal(true);
  entryOpen = signal(false);
  saving = signal(false);
  formError = signal('');
  private emptyForm = () => ({ date: todayISO(), heure_debut: '', heure_fin: '', contenu: '' });
  form = signal(this.emptyForm());
  canSave = computed(() => !!this.form().date && !!this.form().heure_debut && !!this.form().heure_fin && !!this.form().contenu.trim());
  hm = (v: any) => String(v ?? '').slice(0, 5);

  ngOnInit() {
    const id = this.auth.user()?.profileId;
    this.api.listSafe('/cahiers-de-texte').subscribe((l) => {
      const mine = id ? l.filter((c) => !c.professeur_id || c.professeur_id === id) : l;
      this.cahiers.set(mine); this.loading.set(false);
      if (mine.length) this.open(String(mine[0].id));
    });
  }

  open(v: string) {
    const c = this.cahiers().find((x) => String(x.id) === v);
    this.current.set(c ?? null);
    if (c) this.api.listSafe(`/cahiers-de-texte/${c.id}/entrees`).subscribe((l) => this.entries.set(l));
  }
  patch(k: string, v: string) { this.form.update((f) => ({ ...f, [k]: v })); }

  save() {
    if (!this.canSave()) { this.formError.set('La date, les heures de début et de fin et le contenu sont obligatoires.'); return; }
    const f = this.form();
    if (f.heure_fin <= f.heure_debut) { this.formError.set("L'heure de fin doit être après l'heure de début."); return; }
    this.saving.set(true);
    this.api.post(`/cahiers-de-texte/${this.current().id}/entrees`, f).subscribe({
      next: () => { this.saving.set(false); this.entryOpen.set(false); this.toast.success('Entrée ajoutée'); this.form.set(this.emptyForm()); this.open(String(this.current().id)); },
      error: (e) => { this.saving.set(false); this.formError.set(errorMessage(e)); },
    });
  }
}
