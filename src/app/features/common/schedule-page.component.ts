import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { DAYS, fullName, hhmm, isoDay } from '../../core/utils';
import { IconComponent } from '../../shared/icon.component';
import { EmptyComponent, SkeletonComponent } from '../../shared/ui';

@Component({
  selector: 'app-schedule-page',
  imports: [IconComponent, EmptyComponent, SkeletonComponent],
  template: `
    <div class="page-head">
      <div><h1>Emploi du temps</h1><p>Semaine du {{ rangeLabel() }}</p></div>
      <span class="spacer"></span>
      <button class="btn" type="button" (click)="shift(-1)" aria-label="Semaine précédente"><app-icon name="left" [size]="18" /></button>
      <button class="btn" type="button" (click)="offset.set(0)">Cette semaine</button>
      <button class="btn" type="button" (click)="shift(1)" aria-label="Semaine suivante"><app-icon name="right" [size]="18" /></button>
    </div>

    <div class="card">
      @if (loading()) {
        <app-skeleton />
      } @else if (!total()) {
        <app-empty icon="calendar" title="Aucun cours cette semaine" text="Les séances planifiées pour cette période s'afficheront ici." />
      } @else {
        <div class="week">
          @for (d of week(); track d.key) {
            <div class="day-col" [class.today]="d.today">
              <div class="day-head">{{ d.name }}<span class="muted small"> {{ d.short }}</span></div>
              @for (s of d.items; track s.id) {
                <div class="slot" [class.live]="live(s)">
                  <div class="t">{{ s.cours?.libelle ?? s.libelle ?? 'Séance' }}</div>
                  <div class="m">{{ hhmm(s.heure_debut) }} - {{ hhmm(s.heure_fin) || '...' }}</div>
                  <div class="m">{{ s.classe?.nom ?? s.cours?.classe?.nom ?? '' }} {{ s.salle ? '- ' + s.salle : '' }}</div>
                  @if (showProf() && s.professeur) { <div class="m">{{ name(s.professeur) }}</div> }
                </div>
              } @empty {
                <span class="muted small">Pas de cours</span>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class SchedulePageComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);

  seances = signal<any[]>([]);
  loading = signal(true);
  offset = signal(0);
  readonly hhmm = hhmm;
  readonly name = fullName;
  showProf = computed(() => this.auth.role() !== 'professeur');

  ngOnInit() {
    this.api.listSafe('/seances').subscribe((l) => {
      const u = this.auth.user();
      let list = l;
      if (u?.role === 'professeur' && u.profileId) list = l.filter((s) => (s.professeur_id ?? s.professeur?.id) === u.profileId);
      if (u?.role === 'etudiant' && u.classeId) list = l.filter((s) => (s.classe_id ?? s.cours?.classe_id) === u.classeId);
      this.seances.set(list);
      this.loading.set(false);
    });
  }

  shift(n: number) { this.offset.update((o) => o + n); }
  live(s: any) { return /cours/i.test(s.statut ?? ''); }

  private monday = computed(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + this.offset() * 7);
    return d;
  });
  rangeLabel = computed(() => {
    const a = this.monday(), b = new Date(a); b.setDate(b.getDate() + 5);
    const f = (x: Date) => x.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
    return `${f(a)} au ${f(b)}`;
  });
  week = computed(() =>
    DAYS.map((name, i) => {
      const d = new Date(this.monday()); d.setDate(d.getDate() + i);
      const key = isoDay(new Date(d.getTime() - d.getTimezoneOffset() * 60000));
      const items = this.seances()
        .filter((s) => (s.date ? String(s.date).slice(0, 10) === key : String(s.jour ?? '').toLowerCase() === name.toLowerCase()))
        .sort((a, b) => String(a.heure_debut).localeCompare(String(b.heure_debut)));
      return { name, key, items, today: key === isoDay(new Date(Date.now() - new Date().getTimezoneOffset() * 60000)), short: d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) };
    }),
  );
  total = computed(() => this.week().reduce((n, d) => n + d.items.length, 0));
}
