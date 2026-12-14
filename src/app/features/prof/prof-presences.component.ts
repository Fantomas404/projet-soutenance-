import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { ApiService, errorMessage } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { fmtDate, fullName, hhmm, initials, todayISO, seanceClasseId } from '../../core/utils';
import { IconComponent } from '../../shared/icon.component';
import { EmptyComponent, SkeletonComponent } from '../../shared/ui';

@Component({
  selector: 'app-prof-presences',
  imports: [IconComponent, EmptyComponent, SkeletonComponent],
  template: `
    <div class="page-head">
      <div><h1>Présences</h1><p>Les étudiants qui ont pointé à l'entrée sont déjà présents. Ajustez la liste à la fin du cours.</p></div>
      <span class="spacer"></span>
      <div class="field" style="min-width:280px">
        <select class="input" aria-label="Séance" (change)="select($any($event.target).value)">
          <option value="">Choisir une séance...</option>
          @for (s of seances(); track s.id) { <option [value]="s.id" [selected]="'' + selected() === '' + s.id">{{ s.cours?.intitule ?? 'Séance #' + s.id }} - {{ fmtD(s.date) }} {{ hhmm(s.heure_debut) }}</option> }
        </select>
      </div>
    </div>

    <div class="card">
      @if (!selected()) {
        <app-empty icon="clipboard" title="Choisissez une séance" text="La liste des étudiants de la classe s'affichera ici." />
      } @else if (loading()) {
        <app-skeleton />
      } @else if (!students().length) {
        <app-empty icon="users" title="Aucun étudiant" text="Cette classe ne contient pas encore d'étudiants." />
      } @else {
        <div class="toolbar">
          <span class="strong">{{ presentCount() }} présent(s) sur {{ students().length }}</span>
          <div class="progress" style="width:160px"><span [style.width.%]="rate()"></span></div>
          <span class="spacer"></span>
          <button class="btn" type="button" (click)="markAll('present')"><app-icon name="check" [size]="18" />Tout marquer présent</button>
        </div>
        @for (e of students(); track e.id) {
          <div class="list-item">
            <span class="avatar">{{ ini(name(e)) }}</span>
            <div style="flex:1;min-width:0"><div class="strong">{{ name(e) }}</div><div class="muted small">{{ e.matricule ?? '' }}</div></div>
            <div class="seg" style="width:230px">
              <button type="button" [class.on]="status(e) === 'present'" (click)="mark(e, 'present')"><app-icon name="check" [size]="16" />Présent</button>
              <button type="button" [class.on]="status(e) === 'absent'" (click)="mark(e, 'absent')"><app-icon name="x" [size]="16" />Absent</button>
            </div>
          </div>
        }
      }
    </div>
  `,
})
export class ProfPresencesComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  readonly name = fullName; readonly ini = initials; readonly fmtD = fmtDate; readonly hhmm = hhmm;

  seances = signal<any[]>([]);
  selected = signal<number | null>(null);
  students = signal<any[]>([]);
  marks = signal<Record<number, string>>({});
  loading = signal(false);

  presentCount = computed(() => this.students().filter((e) => this.status(e) === 'present').length);
  rate = computed(() => (this.students().length ? Math.round((this.presentCount() / this.students().length) * 100) : 0));

  ngOnInit() {
    const id = this.auth.user()?.profileId;
    this.api.listSafe('/seances').subscribe((l) => {
      const mine = id ? l.filter((x) => (x.professeur_id ?? x.professeur?.id) === id) : l;
      this.seances.set(mine.sort((a, b) => String(b.date).localeCompare(String(a.date))));
      const live = mine.find((s) => String(s.date).slice(0, 10) === todayISO());
      if (live) this.select(String(live.id));
    });
  }

  status(e: any) { return this.marks()[e.id] ?? 'absent'; }

  select(v: string) {
    if (!v) { this.selected.set(null); return; }
    const id = Number(v), s = this.seances().find((x) => x.id === id);
    const classeId = seanceClasseId(s);
    this.selected.set(id); this.loading.set(true);
    forkJoin({
      classe: classeId ? this.api.get(`/classes/${classeId}`) : this.api.listSafe('/etudiants'),
      pointages: this.api.listSafe('/pointages', { seance_id: id }),
    }).subscribe({
      next: ({ classe, pointages }) => {
        const list = Array.isArray(classe) ? classe : classe?.etudiants ?? [];
        this.students.set(list);
        const m: Record<number, string> = {};
        pointages.filter((p) => (p.seance_id ?? p.seance?.id) === id).forEach((p) => { if (p.etudiant_id) m[p.etudiant_id] = /absent/i.test(p.statut ?? '') ? 'absent' : 'present'; });
        this.marks.set(m); this.loading.set(false);
      },
      error: () => { this.loading.set(false); this.toast.error('Impossible de charger la classe.'); },
    });
  }

  mark(e: any, statut: 'present' | 'absent') {
    const prev = this.marks()[e.id];
    this.marks.update((m) => ({ ...m, [e.id]: statut }));
    this.api.post('/pointages', { etudiant_id: e.id, seance_id: this.selected(), type: 'DEBUT_COURS', statut }).subscribe({
      error: (err) => { this.marks.update((m) => ({ ...m, [e.id]: prev ?? 'absent' })); this.toast.error(errorMessage(err)); },
    });
  }
  markAll(statut: 'present') {
    this.students().filter((e) => this.status(e) !== statut).forEach((e) => this.mark(e, statut));
    this.toast.success('Liste mise à jour');
  }
}
