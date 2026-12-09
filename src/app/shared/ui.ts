import { Component, input } from '@angular/core';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-empty',
  imports: [IconComponent],
  template: `<div class="empty"><div class="ring"><app-icon [name]="icon()" [size]="26" /></div><h3>{{ title() }}</h3><p>{{ text() }}</p></div>`,
})
export class EmptyComponent {
  icon = input('inbox');
  title = input('Rien à afficher');
  text = input('');
}

@Component({
  selector: 'app-stat',
  imports: [IconComponent],
  template: `
    <div class="card stat">
      <div class="stat-ico" [class]="tone()"><app-icon [name]="icon()" [size]="22" /></div>
      <div>
        <div class="stat-val">{{ value() }}</div>
        <div class="stat-label">{{ label() }}</div>
        @if (hint()) { <div class="stat-trend">{{ hint() }}</div> }
      </div>
    </div>
  `,
})
export class StatComponent {
  icon = input('info');
  label = input('');
  value = input<string | number>('-');
  hint = input('');
  tone = input<'' | 'ok' | 'info' | 'danger'>('');
}

@Component({
  selector: 'app-skeleton',
  template: `<div class="stack" style="padding:20px">@for (i of rows; track i) { <div class="skeleton" [style.width.%]="100 - i * 9"></div> }</div>`,
})
export class SkeletonComponent { rows = [0, 1, 2, 3, 4]; }
