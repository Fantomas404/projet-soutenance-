import { Component, HostListener, input, output } from '@angular/core';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-modal',
  imports: [IconComponent],
  template: `
    <div class="backdrop" (click)="closed.emit()">
      <div class="modal" [class.sm]="small()" role="dialog" aria-modal="true" [attr.aria-label]="title()" (click)="$event.stopPropagation()">
        <div class="modal-head">
          <h2>{{ title() }}</h2>
          <span class="spacer"></span>
          <button class="act" type="button" (click)="closed.emit()" aria-label="Fermer"><app-icon name="x" [size]="18" /></button>
        </div>
        <div class="modal-body"><ng-content /></div>
        <div class="modal-foot"><ng-content select="[foot]" /></div>
      </div>
    </div>
  `,
})
export class ModalComponent {
  title = input('');
  small = input(false);
  closed = output<void>();
  @HostListener('document:keydown.escape') esc() { this.closed.emit(); }
}
