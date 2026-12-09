import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ApiService, errorMessage } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { dateOf, fmtDate, fmtDateTime, label, tone } from '../../core/utils';
import { IconComponent } from '../../shared/icon.component';
import { ModalComponent } from '../../shared/modal.component';
import { EmptyComponent, SkeletonComponent } from '../../shared/ui';

@Component({
  selector: 'app-etudiant-presences',
  imports: [IconComponent, ModalComponent, EmptyComponent, SkeletonComponent],
  template: `
    <div class="page-head"><div><h1>Mes présences</h1><p>Consultez vos pointages et justifiez vos absences.</p></div></div>
    <div class="tabs" style="margin-bottom:16px">
      <button type="button" [class.on]="tab() === 'abs'" (click)="tab.set('abs')">Absences ({{ absences().length }})</button>
      <button type="button" [class.on]="tab() === 'pres'" (click)="tab.set('pres')">Pointages ({{ pointages().length }})</button>
    </div>

    <div class="card">
      @if (loading()) {
        <app-skeleton />
      } @else if (tab() === 'abs') {
        @if (!absences().length) {
          <app-empty icon="check" title="Aucune absence" text="Vous n'avez enregistré aucune absence." />
        } @else {
          <div class="table-wrap"><table class="table">
            <thead><tr><th>Cours</th><th>Date</th><th>Statut</th><th class="right">Action</th></tr></thead>
            <tbody>
              @for (a of absences(); track a.id) {
                <tr>
                  <td class="strong">{{ a.seance?.cours?.libelle ?? a.cours?.libelle ?? 'Séance' }}</td>
                  <td>{{ fmtD(dt(a)) }}</td>
                  <td><span class="badge" [class]="'badge ' + tone(st(a))">{{ label(st(a)) }}</span></td>
                  <td class="right">
                    @if (!RE_JUST.test(st(a)) && !RE_WAIT.test(st(a))) {
                      <button class="btn sm" type="button" (click)="open(a)"><app-icon name="upload" [size]="16" />Justifier</button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table></div>
        }
      } @else {
        @if (!pointages().length) {
          <app-empty icon="fingerprint" title="Aucun pointage" text="Vos pointages apparaîtront ici." />
        } @else {
          <div class="table-wrap"><table class="table">
            <thead><tr><th>Cours</th><th>Date et heure</th><th>Mode</th><th>Statut</th></tr></thead>
            <tbody>
              @for (p of pointages(); track p.id) {
                <tr><td class="strong">{{ p.seance?.cours?.libelle ?? 'Entrée établissement' }}</td><td>{{ fmtDT(dt(p)) }}</td><td>{{ p.mode ?? p.type ?? '-' }}</td><td><span class="badge" [class]="'badge ' + tone(p.statut ?? 'présent')">{{ label(p.statut ?? 'présent') }}</span></td></tr>
              }
            </tbody>
          </table></div>
        }
      }
    </div>

    @if (target(); as a) {
      <app-modal title="Justifier une absence" (closed)="target.set(null)">
        <div class="stack">
          <p class="muted">{{ a.seance?.cours?.libelle ?? 'Séance' }} - {{ fmtD(dt(a)) }}</p>
          <div class="field"><label for="mo">Motif</label><textarea id="mo" class="input" [value]="motif()" (input)="motif.set($any($event.target).value)" placeholder="Expliquez la raison de votre absence"></textarea></div>
          <div class="field"><label for="fi">Justificatif (facultatif)</label><input id="fi" class="input" type="file" accept=".pdf,.jpg,.jpeg,.png" (change)="file.set($any($event.target).files?.[0] ?? null)" style="padding-top:8px" /></div>
          @if (formError()) { <p class="err" role="alert">{{ formError() }}</p> }
        </div>
        <ng-container foot>
          <button class="btn" type="button" (click)="target.set(null)">Annuler</button>
          <button class="btn primary" type="button" [disabled]="busy()" (click)="submit(a)"><app-icon name="send" [size]="18" />{{ busy() ? 'Envoi...' : 'Envoyer' }}</button>
        </ng-container>
      </app-modal>
    }
  `,
})
export class EtudiantPresencesComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  readonly tone = tone; readonly label = label; readonly fmtD = fmtDate; readonly fmtDT = fmtDateTime; readonly dt = dateOf;
  readonly RE_JUST = /^justifi/;
  readonly RE_WAIT = /attente/;

  tab = signal<'abs' | 'pres'>('abs');
  absences = signal<any[]>([]);
  pointages = signal<any[]>([]);
  loading = signal(true);
  target = signal<any>(null);
  motif = signal('');
  file = signal<File | null>(null);
  busy = signal(false);
  formError = signal('');

  st = (a: any) => (a.est_justifiee || a.justifiee ? 'justifiée' : a.justification?.statut ?? a.statut ?? 'non justifiée');

  ngOnInit() { this.load(); }
  load() {
    const id = this.auth.user()?.profileId;
    this.api.listSafe(id ? `/etudiants/${id}/absences` : '/absences').subscribe((l) => { this.absences.set(l); this.loading.set(false); });
    this.api.listSafe(id ? `/etudiants/${id}/pointages` : '/pointages').subscribe((l) => this.pointages.set(l));
  }
  open(a: any) { this.target.set(a); this.motif.set(''); this.file.set(null); this.formError.set(''); }

  submit(a: any) {
    if (!this.motif().trim()) { this.formError.set('Indiquez le motif de votre absence.'); return; }
    const fd = new FormData();
    fd.append('absence_id', String(a.id));
    fd.append('motif', this.motif());
    if (this.file()) fd.append('fichier', this.file()!);
    this.busy.set(true);
    this.api.post('/justifications', fd).subscribe({
      next: () => { this.busy.set(false); this.target.set(null); this.toast.success('Justification envoyée'); this.load(); },
      error: (e) => { this.busy.set(false); this.formError.set(errorMessage(e)); },
    });
  }
}
