import { Component, ElementRef, OnDestroy, effect, inject, input, untracked, viewChild } from '@angular/core';
import { Chart, ChartConfiguration, ChartType, registerables } from 'chart.js';
import { ThemeService } from '../core/theme.service';

Chart.register(...registerables);

export interface Series { label: string; data: number[]; color?: string | string[]; }

const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function alpha(hex: string, a: number) {
  const h = hex.replace('#', '');
  const v = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `rgba(${(v >> 16) & 255},${(v >> 8) & 255},${v & 255},${a})`;
}

@Component({
  selector: 'app-chart',
  template: `<canvas #cv role="img" [attr.aria-label]="label()"></canvas>`,
  styles: [':host{display:block;position:relative;width:100%;height:100%}'],
})
export class ChartComponent implements OnDestroy {
  type = input<ChartType>('line');
  labels = input<string[]>([]);
  series = input<Series[]>([]);
  stacked = input(false);
  label = input('Graphique');
  private cv = viewChild<ElementRef<HTMLCanvasElement>>('cv');
  private theme = inject(ThemeService);
  private chart?: Chart;

  constructor() {
    effect(() => {
      this.theme.version();
      const el = this.cv();
      const type = this.type(), labels = this.labels(), series = this.series(), stacked = this.stacked();
      if (!el) return;
      untracked(() => this.draw(el.nativeElement, type, labels, series, stacked));
    });
  }

  private draw(canvas: HTMLCanvasElement, type: ChartType, labels: string[], series: Series[], stacked: boolean) {
    this.chart?.destroy();
    const palette = [css('--accent'), css('--info'), css('--ok'), css('--danger'), css('--warn')];
    const text = css('--muted'), grid = css('--border'), surface = css('--surface');
    const circular = type === 'doughnut' || type === 'pie';

    const datasets: any[] = series.map((s, i) => {
      const base = (typeof s.color === 'string' ? s.color : undefined) ?? palette[i % palette.length];
      if (circular) return { label: s.label, data: s.data, backgroundColor: (s.color as string[]) ?? labels.map((_, j) => palette[j % palette.length]), borderColor: surface, borderWidth: 3, hoverOffset: 6 };
      if (type === 'line') return { label: s.label, data: s.data, borderColor: base, backgroundColor: alpha(base, 0.14), fill: true, tension: 0.38, pointRadius: 3, pointHoverRadius: 5, pointBackgroundColor: base, borderWidth: 2.5 };
      return { label: s.label, data: s.data, backgroundColor: base, borderRadius: 6, borderSkipped: false, maxBarThickness: 34 };
    });

    const cfg: ChartConfiguration = {
      type,
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        ...(circular ? ({ cutout: '68%' } as any) : {}),
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: circular || series.length > 1, position: circular ? 'right' : 'bottom', labels: { color: text, usePointStyle: true, boxWidth: 8, font: { family: "'Instrument Sans', system-ui, sans-serif", size: 12.5 } } },
          tooltip: { backgroundColor: css('--ink'), titleFont: { family: "'Instrument Sans', system-ui, sans-serif" }, bodyFont: { family: "'Instrument Sans', system-ui, sans-serif" }, padding: 10, cornerRadius: 10 },
        },
        scales: circular ? {} : {
          x: { stacked, grid: { display: false }, ticks: { color: text, font: { family: "'Instrument Sans', system-ui, sans-serif" } }, border: { display: false } },
          y: { stacked, beginAtZero: true, grid: { color: grid }, ticks: { color: text, precision: 0, font: { family: "'Instrument Sans', system-ui, sans-serif" } }, border: { display: false } },
        },
      },
    };
    this.chart = new Chart(canvas, cfg);
  }

  ngOnDestroy() { this.chart?.destroy(); }
}
