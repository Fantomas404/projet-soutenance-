import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ApiService, errorMessage } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { hhmm, label, todayISO, tone } from '../../core/utils';
import { IconComponent } from '../../shared/icon.component';
import { EmptyComponent, SkeletonComponent } from '../../shared/ui';

@Component({
  selector: 'app-valider-presence',
  imports: [IconComponent, EmptyComponent, SkeletonComponent],
  template: `
    <div class="page-head">
      <div><h1>Valider ma présence</h1><p>Choisissez le cours en cours dans votre emploi du temps pour confirmer que vous êtes en salle.</p></div>
    </div>

    <div class="card">
      @if (loading()) {
        <app-skeleton />
      } @else if (!today().length) {
        <app-empty icon="calendar" title="Aucun cours aujourd'hui" text="Vous n'avez aucune séance programmée pour aujourd'hui." />
      } @else {
        @for (s of today(); track s.id) {
          <div class="list-item">
            <span class="stat-ico" [class.ok]="done().has(s.id)" style="width:46px;height:46px"><app-icon [name]="done().has(s.id) ? 'check' : 'fingerprint'" /></span>
            <div style="flex:1;min-width:0">
              <div class="strong">{{ s.cours?.libelle ?? 'Séance #' + s.id }}</div>
              <div class="muted small">{{ hhmm(s.heure_debut) }} à {{ hhmm(s.heure_fin) || '...' }}{{ s.salle ? ' - ' + s.salle : '' }}</div>
            </div>
            <span class="badge" [class]="'badge ' + tone(s.statut)">{{ label(s.statut ?? 'planifiée') }}</span>
            @if (done().has(s.id)) {
              <span class="badge ok">Présence validée</span>
            } @else {
              <button class="btn primary sm" type="button" [disabled]="busy() === s.id || !RE_LIVE.test(s.statut ?? '')" [title]="RE_LIVE.test(s.statut ?? '') ? '' : 'Le professeur n\\'a pas encore démarré ce cours'" (click)="validate(s)"><app-icon name="check" [size]="16" />Je suis présent</button>
            }
          </div>
        }
      }
    </div>
  `,
})
export class ValiderPresenceComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  readonly RE_LIVE = /cours/i;
  readonly hhmm = hhmm; readonly tone = tone; readonly label = label;

  seances = signal<any[]>([]);
  done = signal<Set<number>>(new Set());
  loading = signal(true);
  busy = signal<number | null>(null);
  today = computed(() => this.seances().filter((s) => String(s.date ?? '').slice(0, 10) === todayISO()));

  ngOnInit() {
    const u = this.auth.user();
    this.api.listSafe('/seances').subscribe((l) => {
      this.seances.set(u?.classeId ? l.filter((x) => (x.classe_id ?? x.cours?.classe_id) === u.classeId) : l);
      this.loading.set(false);
    });
    if (u?.profileId) this.api.listSafe(`/etudiants/${u.profileId}/pointages`).subscribe((p) => this.done.set(new Set(p.map((x) => x.seance_id).filter(Boolean))));
  }

  validate(s: any) {
    this.busy.set(s.id);
    this.api.post('/pointages', { etudiant_id: this.auth.user()?.profileId, seance_id: s.id, statut: 'present', mode: 'application' }).subscribe({
      next: () => { this.busy.set(null); this.done.update((d) => new Set([...d, s.id])); this.toast.success('Présence validée'); },
      error: (e) => { this.busy.set(null); this.toast.error(errorMessage(e)); },
    });
  }
}
