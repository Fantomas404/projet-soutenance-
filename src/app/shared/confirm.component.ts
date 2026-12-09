import { Component, input, output } from '@angular/core';
import { ModalComponent } from './modal.component';

@Component({
  selector: 'app-confirm',
  imports: [ModalComponent],
  template: `
    <app-modal [title]="title()" [small]="true" (closed)="cancelled.emit()">
      <p class="muted">{{ message() }}</p>
      <ng-container foot>
        <button class="btn" type="button" (click)="cancelled.emit()">Annuler</button>
        <button class="btn" [class.danger]="danger()" [class.primary]="!danger()" type="button" (click)="confirmed.emit()">{{ confirmLabel() }}</button>
      </ng-container>
    </app-modal>
  `,
})
export class ConfirmComponent {
  title = input('Confirmer');
  message = input('');
  confirmLabel = input('Confirmer');
  danger = input(false);
  confirmed = output<void>();
  cancelled = output<void>();
}
