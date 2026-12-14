import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ApiService, errorMessage } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { fmtDateTime } from '../../core/utils';
import { IconComponent } from '../../shared/icon.component';
import { ModalComponent } from '../../shared/modal.component';
import { EmptyComponent, SkeletonComponent } from '../../shared/ui';

@Component({
  selector: 'app-notifications-page',
  imports: [IconComponent, ModalComponent, EmptyComponent, SkeletonComponent],
  template: `
    <div class="page-head">
      <div>
        <h1>Notifications</h1>
        <p>{{ isAdmin() ? 'Communiquez avec les étudiants et les professeurs.' : 'Les messages envoyés par l\\'administration.' }}</p>
      </div>
      <span class="spacer"></span>
      @if (!isAdmin() && unread() > 0) {
        <button class="btn" type="button" (click)="markAll()"><app-icon name="check" [size]="18" />Tout marquer comme lu</button>
      }
      @if (isAdmin()) {
        <button class="btn primary" type="button" (click)="composeOpen.set(true)"><app-icon name="send" [size]="18" />Nouvelle notification</button>
      }
    </div>

    <div class="card">
      @if (loading()) {
        <app-skeleton />
      } @else if (!items().length) {
        <app-empty icon="bell" title="Aucune notification" [text]="isAdmin() ? 'Les messages que vous enverrez apparaîtront ici.' : 'Vous êtes à jour.'" />
      } @else {
        @for (n of items(); track n.id) {
          <div class="list-item" [class.unread]="!isAdmin() && isUnread(n)">
            <span class="stat-ico" style="width:42px;height:42px"><app-icon name="bell" [size]="18" /></span>
            <div style="flex:1;min-width:0">
              <div class="strong">{{ n.titre || 'Notification' }}</div>
              <div class="muted" style="white-space:pre-line">{{ n.message }}</div>
              <div class="muted small" style="margin-top:2px">
                {{ fmt(n.date_envoi ?? n.created_at) }} - {{ canalLabel(n.canal) }}
                @if (isAdmin() && n.nombre_destinataires) { - {{ n.nombre_destinataires }} destinataire(s), {{ n.nombre_lus ?? 0 }} lu(s) }
              </div>
            </div>
            @if (!isAdmin() && isUnread(n)) {
              <button class="btn sm" type="button" (click)="read(n)"><app-icon name="check" [size]="16" />Marquer comme lu</button>
            }
          </div>
        }
      }
    </div>

    @if (composeOpen()) {
      <app-modal title="Nouvelle notification" (closed)="composeOpen.set(false)">
        <div class="form-grid">
          <div class="field full"><label for="t">Titre</label><input id="t" class="input" [value]="form().titre" (input)="patch('titre', $any($event.target).value)" /></div>
          <div class="field full"><label for="m">Message</label><textarea id="m" class="input" [value]="form().message" (input)="patch('message', $any($event.target).value)"></textarea></div>
          <div class="field">
            <label for="c">Destinataires</label>
            <select id="c" class="input" (change)="patch('cible', $any($event.target).value)">
              <option value="tous">Tout le monde</option>
              <option value="etudiants">Tous les étudiants</option>
              <option value="professeurs">Tous les professeurs</option>
            </select>
          </div>
          <div class="field">
            <label for="k">Canal d'envoi</label>
            <select id="k" class="input" (change)="patch('canal', $any($event.target).value)">
              <option value="interne">Application</option>
              <option value="email">E-mail</option>
            </select>
          </div>
        </div>
        @if (formError()) { <p class="err" role="alert" style="margin-top:14px">{{ formError() }}</p> }
        <ng-container foot>
          <button class="btn" type="button" (click)="composeOpen.set(false)">Annuler</button>
          <button class="btn primary" type="button" [disabled]="sending()" (click)="send()"><app-icon name="send" [size]="18" />{{ sending() ? 'Envoi...' : 'Envoyer' }}</button>
        </ng-container>
      </app-modal>
    }
  `,
})
export class NotificationsPageComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);

  isAdmin = computed(() => this.auth.role() === 'admin');
  items = signal<any[]>([]);
  loading = signal(true);
  composeOpen = signal(false);
  sending = signal(false);
  formError = signal('');
  private emptyForm = () => ({ titre: '', message: '', cible: 'tous', canal: 'interne' });
  form = signal(this.emptyForm());
  readonly fmt = fmtDateTime;
  canalLabel = (c: string) => (c === 'email' ? 'E-mail' : 'Application');

  isUnread = (n: any) => !(n.lu || n.lue || n.read_at || n.est_lue);
  unread = computed(() => this.items().filter(this.isUnread).length);

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.listSafe('/notifications').subscribe((l) => { this.items.set(l); this.loading.set(false); });
  }
  patch(k: string, v: string) { this.form.update((f) => ({ ...f, [k]: v })); }

  read(n: any) {
    this.api.put(`/notifications/${n.id}/lire`).subscribe({
      next: () => this.items.update((l) => l.map((x) => (x.id === n.id ? { ...x, lu: true } : x))),
      error: (e) => this.toast.error(errorMessage(e)),
    });
  }
  markAll() { this.items().filter(this.isUnread).forEach((n) => this.read(n)); }

  send() {
    const f = this.form();
    if (!f.titre.trim() || !f.message.trim()) { this.formError.set('Le titre et le message sont obligatoires.'); return; }
    this.sending.set(true);
    this.api.post('/notifications/envoyer-masse', f).subscribe({
      next: (r) => {
        this.sending.set(false); this.composeOpen.set(false);
        if (r?.emails_echecs > 0) this.toast.error(r.message);
        else if (f.canal === 'email') this.toast.success(`E-mail envoyé à ${r?.emails_envoyes ?? 0} destinataire(s)`);
        else this.toast.success(`Notification envoyée à ${r?.nombre_destinataires ?? 0} destinataire(s)`);
        this.form.set(this.emptyForm()); this.load();
      },
      error: (e) => { this.sending.set(false); this.formError.set(errorMessage(e)); },
    });
  }
}
