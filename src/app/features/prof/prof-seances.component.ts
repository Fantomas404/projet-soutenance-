import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ApiService, errorMessage } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { fmtDate, hhmm, label, nowHHMM, todayISO, tone } from '../../core/utils';
import { IconComponent } from '../../shared/icon.component';
import { ModalComponent } from '../../shared/modal.component';
import { EmptyComponent, SkeletonComponent } from '../../shared/ui';

type Tab = 'today' | 'upcoming' | 'done';

@Component({
  selector: 'app-prof-seances',
  imports: [IconComponent, ModalComponent, EmptyComponent, SkeletonComponent],
  template: `
    <div class="page-head">
      <div><h1>Mes séances</h1><p>Démarrez un cours à votre arrivée et validez sa fin avec votre empreinte.</p></div>
      <span class="spacer"></span>
      <button class="btn primary" type="button" (click)="openStart()"><app-icon name="play" [size]="18" />Démarrer un cours</button>
    </div>

    <div class="tabs" style="margin-bottom:16px" role="tablist">
      <button type="button" [class.on]="tab() === 'today'" (click)="tab.set('today')">Aujourd'hui ({{ lists().today.length }})</button>
      <button type="button" [class.on]="tab() === 'upcoming'" (click)="tab.set('upcoming')">À venir ({{ lists().upcoming.length }})</button>
      <button type="button" [class.on]="tab() === 'done'" (click)="tab.set('done')">Terminées ({{ lists().done.length }})</button>
    </div>

    <div class="card">
      @if (loading()) {
        <app-skeleton />
      } @else if (!current().length) {
        <app-empty icon="clock" title="Aucune séance" text="Démarrez un cours pour qu'il apparaisse ici." />
      } @else {
        @for (s of current(); track s.id) {
          <div class="list-item">
            <span class="stat-ico" [class.ok]="running(s)" style="width:44px;height:44px"><app-icon name="clock" [size]="20" /></span>
            <div style="flex:1;min-width:0">
              <div class="strong">{{ s.cours?.libelle ?? s.libelle ?? 'Séance #' + s.id }}</div>
              <div class="muted small">{{ s.classe?.nom ?? s.cours?.classe?.nom ?? '' }} - {{ fmtD(s.date) }} - {{ hhmm(s.heure_debut) }} à {{ hhmm(s.heure_fin) || '...' }}</div>
            </div>
            <span class="badge" [class]="'badge ' + tone(s.statut)">{{ label(s.statut ?? 'planifiée') }}</span>
            @if (!running(s) && !finished(s)) {
              <button class="btn sm" type="button" (click)="start(s)"><app-icon name="play" [size]="16" />Démarrer</button>
            }
            @if (running(s)) {
              <button class="btn sm primary" type="button" (click)="scan.set(s); scanDone.set(false)"><app-icon name="fingerprint" [size]="16" />Terminer</button>
            }
          </div>
        }
      }
    </div>

    @if (startOpen()) {
      <app-modal title="Démarrer un cours" (closed)="startOpen.set(false)">
        <div class="form-grid">
          <div class="field">
            <label for="cl">Classe</label>
            <select id="cl" class="input" (change)="classeId.set($any($event.target).value)">
              <option value="">Choisir...</option>
              @for (c of classes(); track c.id) { <option [value]="c.id">{{ c.nom ?? c.libelle }}</option> }
            </select>
          </div>
          <div class="field">
            <label for="co">Cours</label>
            <select id="co" class="input" (change)="coursId.set($any($event.target).value)">
              <option value="">Choisir...</option>
              @for (c of coursFiltered(); track c.id) { <option [value]="c.id">{{ c.libelle ?? c.nom }}</option> }
            </select>
          </div>
          <div class="field"><label for="hd">Heure de début</label><input id="hd" class="input" type="time" [value]="heure()" (input)="heure.set($any($event.target).value)" /></div>
        </div>
        @if (formError()) { <p class="err" role="alert" style="margin-top:14px">{{ formError() }}</p> }
        <ng-container foot>
          <button class="btn" type="button" (click)="startOpen.set(false)">Annuler</button>
          <button class="btn primary" type="button" [disabled]="busy()" (click)="create()">{{ busy() ? 'Démarrage...' : 'Démarrer le cours' }}</button>
        </ng-container>
      </app-modal>
    }

    @if (scan(); as s) {
      <app-modal title="Valider la fin du cours" [small]="true" (closed)="scan.set(null)">
        <div style="text-align:center">
          <div class="scan" [class.ok]="scanDone()"><app-icon [name]="scanDone() ? 'check' : 'fingerprint'" [size]="64" /></div>
          <p class="strong">{{ scanDone() ? 'Empreinte reconnue' : 'Posez votre doigt sur le lecteur' }}</p>
          <p class="muted small" style="margin-top:4px">{{ scanDone() ? 'Le cours est terminé et l\\'heure de fin est enregistrée.' : 'La fin de « ' + (s.cours?.libelle ?? 'séance') + ' » sera enregistrée à la lecture.' }}</p>
        </div>
        <ng-container foot>
          @if (scanDone()) {
            <button class="btn primary" type="button" (click)="scan.set(null)">Fermer</button>
          } @else {
            <button class="btn" type="button" (click)="scan.set(null)">Annuler</button>
            <button class="btn primary" type="button" [disabled]="busy()" (click)="finish(s)">{{ busy() ? 'Lecture...' : 'Lancer la lecture' }}</button>
          }
        </ng-container>
      </app-modal>
    }
  `,
})
export class ProfSeancesComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  readonly hhmm = hhmm; readonly tone = tone; readonly label = label; readonly fmtD = fmtDate;

  seances = signal<any[]>([]);
  classes = signal<any[]>([]);
  cours = signal<any[]>([]);
  loading = signal(true);
  tab = signal<Tab>('today');
  startOpen = signal(false);
  scan = signal<any>(null);
  scanDone = signal(false);
  busy = signal(false);
  formError = signal('');
  classeId = signal('');
  coursId = signal('');
  heure = signal(nowHHMM());

  running = (s: any) => /cours/i.test(s.statut ?? '') && !s.heure_fin;
  finished = (s: any) => /termin/i.test(s.statut ?? '') || !!s.heure_fin;

  lists = computed(() => {
    const t = todayISO();
    const all = this.seances();
    return {
      today: all.filter((s) => String(s.date ?? '').slice(0, 10) === t && !this.finished(s)),
      upcoming: all.filter((s) => String(s.date ?? '').slice(0, 10) > t),
      done: all.filter((s) => this.finished(s)),
    };
  });
  current = computed(() => this.lists()[this.tab()]);
  coursFiltered = computed(() => this.cours().filter((c) => !this.classeId() || String(c.classe_id) === this.classeId()));

  ngOnInit() { this.load(); }

  load() {
    const id = this.auth.user()?.profileId;
    this.api.listSafe('/seances').subscribe((l) => {
      this.seances.set(id ? l.filter((x) => (x.professeur_id ?? x.professeur?.id) === id) : l);
      this.loading.set(false);
    });
  }

  openStart() {
    this.startOpen.set(true); this.formError.set(''); this.heure.set(nowHHMM());
    const id = this.auth.user()?.profileId;
    this.api.listSafe('/classes').subscribe((l) => this.classes.set(l));
    this.api.listSafe('/cours').subscribe((l) => this.cours.set(id ? l.filter((c) => !c.professeur_id || c.professeur_id === id) : l));
  }

  create() {
    if (!this.classeId() || !this.coursId()) { this.formError.set('Choisissez une classe et un cours.'); return; }
    this.busy.set(true);
    this.api.post('/seances', {
      cours_id: Number(this.coursId()), classe_id: Number(this.classeId()), professeur_id: this.auth.user()?.profileId ?? undefined,
      date: todayISO(), heure_debut: this.heure(),
    }).subscribe({
      next: (s) => this.api.post(`/seances/${s.id}/demarrer`).subscribe({
        next: () => { this.busy.set(false); this.startOpen.set(false); this.toast.success('Cours démarré'); this.tab.set('today'); this.load(); },
        error: (e) => { this.busy.set(false); this.formError.set(errorMessage(e)); },
      }),
      error: (e) => { this.busy.set(false); this.formError.set(errorMessage(e)); },
    });
  }

  start(s: any) {
    this.api.post(`/seances/${s.id}/demarrer`).subscribe({
      next: () => { this.toast.success('Cours démarré'); this.load(); },
      error: (e) => this.toast.error(errorMessage(e)),
    });
  }

  /** Lecture de l'empreinte puis validation de la fin de séance. */
  finish(s: any) {
    this.busy.set(true);
    this.api.post('/pointages/biometrique', { professeur_id: this.auth.user()?.profileId, seance_id: s.id, type: 'fin' }).subscribe({
      next: () => this.terminate(s),
      error: (e) => { this.busy.set(false); this.toast.error(errorMessage(e)); },
    });
  }
  private terminate(s: any) {
    this.api.post(`/seances/${s.id}/terminer`).subscribe({
      next: () => { this.busy.set(false); this.scanDone.set(true); this.load(); },
      error: (e) => { this.busy.set(false); this.toast.error(errorMessage(e)); },
    });
  }
}
