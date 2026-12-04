import {
  AfterViewInit, Component, ElementRef, Input, OnChanges, OnDestroy, ViewChild
} from '@angular/core';
import { Chart, ChartConfiguration, ChartType, registerables } from 'chart.js';

Chart.register(...registerables);

/** Small wrapper around Chart.js for single-series line, bar and doughnut charts. */
@Component({
  selector: 'app-chart',
  standalone: true,
  template: `<canvas #canvas></canvas>`,
  styles: [`:host { display: block; position: relative; height: 100%; width: 100%; }`]
})
export class ChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() type: ChartType = 'line';
  @Input() labels: string[] = [];
  @Input() data: number[] = [];
  @Input() label = 'kWh';
  @Input() colors: string[] = ['#138A7E'];
  @Input() horizontal = false;

  @ViewChild('canvas') canvas!: ElementRef<HTMLCanvasElement>;
  private chart?: Chart;
  private themeObserver?: MutationObserver;

  ngAfterViewInit(): void {
    this.render();
    this.themeObserver = new MutationObserver(() => this.render());
    this.themeObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  ngOnChanges(): void {
    if (this.chart) {
      this.render();
    }
  }

  ngOnDestroy(): void {
    this.themeObserver?.disconnect();
    this.chart?.destroy();
  }

  private render(): void {
    this.chart?.destroy();
    const isDoughnut = this.type === 'doughnut';
    const isLine = this.type === 'line';
    const styles = getComputedStyle(this.canvas.nativeElement);
    const ink = styles.getPropertyValue('--chart-ink').trim() || '#5B6B7A';
    const grid = styles.getPropertyValue('--chart-grid').trim() || '#E3E8ED';
    const tooltip = styles.getPropertyValue('--chart-tooltip').trim() || '#0F2233';

    const config: ChartConfiguration = {
      type: this.type,
      data: {
        labels: this.labels,
        datasets: [{
          label: this.label,
          data: this.data,
          borderColor: isDoughnut ? '#FFFFFF' : this.colors[0],
          backgroundColor: isDoughnut ? this.colors : isLine ? this.colors[0] + '26' : this.colors[0],
          borderWidth: isDoughnut ? 2 : isLine ? 2.5 : 0,
          fill: isLine,
          tension: 0.3,
          pointRadius: isLine ? 0 : undefined,
          pointHoverRadius: 5,
          borderRadius: this.type === 'bar' ? 3 : 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: this.horizontal ? 'y' : 'x',
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: isDoughnut, position: 'bottom', labels: { color: ink, boxWidth: 10, usePointStyle: true } },
          tooltip: {
            backgroundColor: tooltip,
            titleColor: ink,
            bodyColor: ink,
            borderColor: grid,
            borderWidth: 1,
            padding: 10,
            cornerRadius: 6
          }
        },
        scales: isDoughnut ? {} : {
          x: { grid: { display: false }, ticks: { color: ink, maxRotation: 0, autoSkipPadding: 14 }, border: { display: false } },
          y: { beginAtZero: true, grid: { color: grid }, ticks: { color: ink }, border: { display: false } }
        }
      }
    };
    this.chart = new Chart(this.canvas.nativeElement, config);
  }
}
