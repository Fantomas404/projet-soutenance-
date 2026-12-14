import { Component, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { ApiService, errorMessage } from '../../core/api.service';
import { ToastService } from '../../core/toast.service';
import { initials, label, tone } from '../../core/utils';
import { IconComponent } from '../../shared/icon.component';
import { ModalComponent } from '../../shared/modal.component';
import { ConfirmComponent } from '../../shared/confirm.component';
import { EmptyComponent, SkeletonComponent } from '../../shared/ui';
import { Field, RESOURCES, Resource, RowAction } from './resources.config';

const PAGE = 10;

@Component({
  selector: 'app-resource-page',
  imports: [IconComponent, ModalComponent, ConfirmComponent, EmptyComponent, SkeletonComponent],
  template: `
    <div class="page-head">
      <div>
        <h1>{{ cfg.title }}</h1>
        <p>{{ cfg.subtitle }}</p>
      </div>
      <span class="spacer"></span>
      <button class="btn" type="button" (click)="load()" aria-label="Actualiser"><app-icon name="refresh" [size]="18" />Actualiser</button>
      @if (cfg.create) {
        <button class="btn primary" type="button" (click)="openForm()"><app-icon name="plus" [size]="18" />Ajouter</button>
      }
    </div>

    <div class="card">
      <div class="toolbar">
        <div class="search" style="display:flex;width:min(360px,100%)">
          <app-icon name="search" [size]="18" />
          <input type="search" [value]="query()" (input)="setQuery($any($event.target).value)" [placeholder]="'Rechercher parmi ' + rows().length + ' élément(s)'" aria-label="Rechercher" />
        </div>
        <span class="muted small">{{ filtered().length }} résultat(s)</span>
      </div>

      @if (loading()) {
        <app-skeleton />
      } @else if (error()) {
        <app-empty icon="alert" title="Chargement impossible" [text]="error()" />
      } @else if (!filtered().length) {
        <app-empty [icon]="cfg.icon" title="Aucun élément" [text]="query() ? 'Aucun résultat pour cette recherche.' : 'Rien n\\'a encore été enregistré ici.'" />
      } @else {
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                @for (c of cfg.columns; track c.label) { <th>{{ c.label }}</th> }
                @if (hasActions) { <th class="right">Actions</th> }
              </tr>
            </thead>
            <tbody>
              @for (r of pageRows(); track r.id ?? $index) {
                <tr>
                  @for (c of cfg.columns; track c.label) {
                    <td>
                      @switch (c.kind) {
                        @case ('badge') { <span class="badge" [class]="'badge ' + tone(c.value(r))">{{ label(c.value(r)) }}</span> }
                        @case ('user') {
                          <div class="cell-user"><span class="avatar">{{ initials(c.value(r)) }}</span><span class="strong">{{ c.value(r) }}</span></div>
                        }
                        @default { {{ c.value(r) }} }
                      }
                    </td>
                  }
                  @if (hasActions) {
                    <td class="right" style="white-space:nowrap">
                      @for (a of cfg.actions ?? []; track a.label) {
                        @if (!a.when || a.when(r)) {
                          <button class="act" [class]="'act ' + (a.tone ?? '')" type="button" [title]="a.label" [attr.aria-label]="a.label" (click)="runAction(a, r)"><app-icon [name]="a.icon" [size]="18" /></button>
                        }
                      }
                      @if (cfg.edit) { <button class="act" type="button" title="Modifier" aria-label="Modifier" (click)="openForm(r)"><app-icon name="edit" [size]="18" /></button> }
                      @if (cfg.remove) { <button class="act danger" type="button" title="Supprimer" aria-label="Supprimer" (click)="toDelete.set(r)"><app-icon name="trash" [size]="18" /></button> }
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        </div>
        <div class="pager">
          <span>Page {{ page() }} sur {{ pages() }}</span>
          <span class="spacer"></span>
          <button class="btn sm" type="button" [disabled]="page() === 1" (click)="page.set(page() - 1)"><app-icon name="left" [size]="16" />Précédent</button>
          <button class="btn sm" type="button" [disabled]="page() === pages()" (click)="page.set(page() + 1)">Suivant<app-icon name="right" [size]="16" /></button>
        </div>
      }
    </div>

    @if (formOpen()) {
      <app-modal [title]="(editing() ? 'Modifier ' : 'Ajouter ') + cfg.singular" (closed)="formOpen.set(false)">
        <div class="form-grid">
          @for (f of visibleFields(); track f.key) {
            <div class="field" [class.full]="f.full || f.type === 'textarea'">
              @if (f.type === 'checkbox') {
                <label class="check"><input type="checkbox" [checked]="!!model()[f.key]" (change)="set(f.key, $any($event.target).checked)" />{{ f.label }}</label>
              } @else {
                <label [for]="'f-' + f.key">{{ f.label }}@if (f.required) { <span class="muted"> (obligatoire)</span> }</label>
                @switch (f.type) {
                  @case ('select') {
                    <select class="input" [id]="'f-' + f.key" (change)="set(f.key, $any($event.target).value)">
                      <option value="" [selected]="!model()[f.key]">Choisir...</option>
                      @for (o of optionsFor(f); track o.value) { <option [value]="o.value" [selected]="'' + model()[f.key] === '' + o.value">{{ o.label }}</option> }
                    </select>
                  }
                  @case ('textarea') { <textarea class="input" [id]="'f-' + f.key" [value]="model()[f.key] ?? ''" (input)="set(f.key, $any($event.target).value)"></textarea> }
                  @case ('tel') {
                    <!-- Chiffres uniquement : toute lettre ou symbole est retiré pendant la saisie -->
                    <input class="input" [id]="'f-' + f.key" type="tel" inputmode="numeric" pattern="[0-9]*" autocomplete="tel"
                      [attr.maxlength]="f.maxLength ?? null" [attr.placeholder]="f.placeholder ?? null"
                      [value]="model()[f.key] ?? ''" (keypress)="onlyDigits($event)" (input)="setDigits(f.key, $event)" />
                  }
                  @default { <input class="input" [id]="'f-' + f.key" [type]="f.type ?? 'text'" [attr.placeholder]="f.placeholder ?? null" [value]="model()[f.key] ?? ''" (input)="set(f.key, $any($event.target).value)" /> }
                }
                @if (f.hint) { <span class="muted small">{{ f.hint }}</span> }
              }
            </div>
          }
        </div>
        @if (formError()) { <p class="err" role="alert" style="margin-top:14px">{{ formError() }}</p> }
        <ng-container foot>
          <button class="btn" type="button" (click)="formOpen.set(false)">Annuler</button>
          <button class="btn primary" type="button" [disabled]="saving()" (click)="save()">{{ saving() ? 'Enregistrement...' : 'Enregistrer' }}</button>
        </ng-container>
      </app-modal>
    }

    @if (toDelete()) {
      <app-confirm title="Supprimer cet élément ?" message="Cette action est définitive et ne peut pas être annulée." confirmLabel="Supprimer" [danger]="true" (confirmed)="remove()" (cancelled)="toDelete.set(null)" />
    }
    @if (pending()) {
      <app-confirm [title]="pending()!.a.label" [message]="pending()!.a.confirm ?? ''" [confirmLabel]="pending()!.a.label" (confirmed)="exec(pending()!.a, pending()!.r)" (cancelled)="pending.set(null)" />
    }
  `,
})
export class ResourcePageComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);

  cfg: Resource = RESOURCES[this.route.snapshot.data['resource']];
  hasActions = !!(this.cfg.edit || this.cfg.remove || this.cfg.actions?.length);

  rows = signal<any[]>([]);
  loading = signal(true);
  error = signal('');
  query = signal('');
  page = signal(1);
  options = signal<Record<string, { value: any; label: string }[]>>({});

  formOpen = signal(false);
  editing = signal<any>(null);
  model = signal<Record<string, any>>({});
  formError = signal('');
  saving = signal(false);
  toDelete = signal<any>(null);
  pending = signal<{ a: RowAction; r: any } | null>(null);

  readonly tone = tone;
  readonly label = label;
  readonly initials = initials;

  filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.rows();
    return this.rows().filter((r) => this.cfg.columns.some((c) => String(c.value(r) ?? '').toLowerCase().includes(q)));
  });
  pages = computed(() => Math.max(1, Math.ceil(this.filtered().length / PAGE)));
  pageRows = computed(() => this.filtered().slice((this.page() - 1) * PAGE, this.page() * PAGE));
  visibleFields = computed(() => this.cfg.fields.filter((f) => !f.createOnly || !this.editing()));

  ngOnInit() {
    this.load();
    const sources = this.cfg.fields.filter((f) => f.from);
    if (sources.length) {
      forkJoin(sources.map((f) => this.api.listSafe(f.from!.path))).subscribe((res) => {
        const o: Record<string, { value: any; label: string }[]> = {};
        sources.forEach((f, i) => (o[f.key] = res[i].map((r) => ({ value: r.id, label: (f.from!.label ?? ((x: any) => x.nom))(r) }))));
        this.options.set(o);
      });
    }
  }

  @HostListener('window:bp:search', ['$event']) onGlobalSearch(e: Event) {
    this.setQuery((e as CustomEvent).detail ?? '');
  }

  load() {
    this.loading.set(true);
    this.error.set('');
    this.api.list(this.cfg.path).subscribe({
      next: (r) => { this.rows.set(r); this.loading.set(false); this.page.set(1); },
      error: (e) => { this.error.set(errorMessage(e)); this.loading.set(false); },
    });
  }

  setQuery(v: string) { this.query.set(v); this.page.set(1); }
  optionsFor(f: Field) { return f.options ?? this.options()[f.key] ?? []; }
  set(k: string, v: any) { this.model.update((m) => ({ ...m, [k]: v })); }

  /** Bloque la frappe de tout caractère qui n'est pas un chiffre. */
  onlyDigits(e: KeyboardEvent) {
    if (e.key.length === 1 && !/[0-9]/.test(e.key)) e.preventDefault();
  }
  /** Nettoie aussi le texte collé : seuls les chiffres sont conservés. */
  setDigits(k: string, e: Event) {
    const input = e.target as HTMLInputElement;
    const clean = input.value.replace(/\D/g, '');
    if (input.value !== clean) input.value = clean;
    this.set(k, clean);
  }

  /** Valeur initiale d'un champ en modification (adaptée au format des <input>). */
  private initial(f: Field, row: any) {
    let v = f.value ? f.value(row) : (row[f.key] ?? row.utilisateur?.[f.key] ?? row.user?.[f.key]);
    if (v == null) return f.type === 'checkbox' ? false : '';
    if (f.type === 'date') v = String(v).slice(0, 10);
    if (f.type === 'time') v = String(v).slice(0, 5);
    return v;
  }

  openForm(row?: any) {
    this.editing.set(row ?? null);
    this.formError.set('');
    const m: Record<string, any> = {};
    for (const f of this.cfg.fields) m[f.key] = row ? this.initial(f, row) : f.type === 'checkbox' ? false : '';
    this.model.set(m);
    this.formOpen.set(true);
  }

  save() {
    const missing = this.visibleFields().filter((f) => f.required && (this.model()[f.key] === '' || this.model()[f.key] == null));
    if (missing.length) { this.formError.set(`Champ obligatoire : ${missing[0].label}.`); return; }
    for (const f of this.visibleFields()) {
      const v = String(this.model()[f.key] ?? '');
      if (!v) continue;
      if (f.type === 'tel' && !/^[0-9]+$/.test(v)) { this.formError.set(`${f.label} : seuls les chiffres sont autorisés.`); return; }
      if (f.minLength && v.length < f.minLength) { this.formError.set(`${f.label} : ${f.minLength} caractères minimum.`); return; }
    }
    const body: Record<string, any> = {};
    for (const f of this.visibleFields()) {
      let v = this.model()[f.key];
      if (v === '' || v == null) continue;
      if (f.type === 'number' || (f.type === 'select' && /_id$/.test(f.key))) v = Number(v);
      body[f.key] = v;
    }
    this.saving.set(true);
    const row = this.editing();
    const req = row ? this.api.put(`${this.cfg.path}/${row.id}`, body) : this.api.post(this.cfg.path, body);
    req.subscribe({
      next: () => { this.saving.set(false); this.formOpen.set(false); this.toast.success(row ? 'Modifications enregistrées' : 'Élément ajouté'); this.load(); },
      error: (e) => { this.saving.set(false); this.formError.set(errorMessage(e)); },
    });
  }

  remove() {
    const r = this.toDelete();
    this.toDelete.set(null);
    this.api.delete(`${this.cfg.path}/${r.id}`).subscribe({
      next: () => { this.toast.success('Élément supprimé'); this.load(); },
      error: (e) => this.toast.error(errorMessage(e)),
    });
  }

  runAction(a: RowAction, r: any) {
    a.confirm ? this.pending.set({ a, r }) : this.exec(a, r);
  }
  exec(a: RowAction, r: any) {
    this.pending.set(null);
    const body = a.body?.(r) ?? {};
    const req = a.method === 'put' ? this.api.put(a.post(r), body) : this.api.post(a.post(r), body);
    req.subscribe({
      next: () => { this.toast.success(a.success); this.load(); },
      error: (e) => this.toast.error(errorMessage(e)),
    });
  }
}
