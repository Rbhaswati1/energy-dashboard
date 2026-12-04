import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin, Subscription } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { DashboardSummary } from '../../core/models';
import { ChartComponent } from '../../shared/chart.component';

const TYPE_COLORS = ['#138A7E', '#F5A623', '#2F5D8A', '#D9534F', '#8A6FBF', '#9AA7B2'];

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [ChartComponent, DecimalPipe, DatePipe, FormsModule],
  template: `
    <header class="page-head">
      <div>
        <h1>Energy overview</h1>
        @if (updated) { <p class="muted">Updated {{ updated | date:'HH:mm:ss' }}. Refreshes every 30 seconds.</p> }
      </div>
      <div class="dashboard-controls">
        <label class="inline-field">
          Show last
          <select [(ngModel)]="days" (ngModelChange)="load()">
            <option [ngValue]="7">7 days</option>
            <option [ngValue]="14">14 days</option>
            <option [ngValue]="30">30 days</option>
          </select>
        </label>
        <button class="btn secondary" type="button" (click)="load()" [disabled]="isLoading">
          <span aria-hidden="true">{{ isLoading ? '…' : '↻' }}</span>
          {{ isLoading ? 'Refreshing' : 'Refresh' }}
        </button>
      </div>
    </header>

    @if (error) {
      <p class="notice error">{{ error }}</p>
    }

    @if (summary) {
      <section class="hero">
        <div class="hero-load">
          <p class="muted">Load right now, {{ summary.activeDevices }} of {{ summary.totalDevices }} devices active</p>
          <p class="big">{{ summary.currentLoadKw | number:'1.0-1' }}<span>kW</span></p>
          <p class="muted">
            Today's busiest hour was {{ pad(summary.peakHour) }}:00 at {{ summary.peakHourKwh | number:'1.0-1' }} kWh.
          </p>
        </div>
        <div class="hero-chart">
          <h2>Today, hour by hour</h2>
          <div class="chart-box short">
            <app-chart type="bar" label="kWh" [labels]="hourLabels" [data]="hourValues" [colors]="['#F5A623']" />
          </div>
        </div>
      </section>

      <section class="stats">
        <div class="stat">
          <p class="stat-label">Used today</p>
          <p class="stat-value">{{ summary.todayKwh | number:'1.0-0' }} <small>kWh</small></p>
          <p class="stat-note" [class.up]="summary.changePercent > 0" [class.down]="summary.changePercent < 0">
            {{ summary.changePercent > 0 ? '+' : '' }}{{ summary.changePercent | number:'1.0-1' }}% vs full day yesterday
          </p>
        </div>
        <div class="stat">
          <p class="stat-label">This month</p>
          <p class="stat-value">{{ summary.monthKwh | number:'1.0-0' }} <small>kWh</small></p>
          <p class="stat-note">Since the 1st</p>
        </div>
        <div class="stat">
          <p class="stat-label">Estimated bill</p>
          <p class="stat-value">₹{{ summary.monthCost | number:'1.0-0' }}</p>
          <p class="stat-note">At the tariff set in application.properties</p>
        </div>
        <div class="stat">
          <p class="stat-label">Carbon emitted</p>
          <p class="stat-value">{{ summary.monthCo2Kg | number:'1.0-0' }} <small>kg CO₂</small></p>
          <p class="stat-note">This month</p>
        </div>
      </section>

      <section class="grid-2">
        <div class="panel">
          <h2>Daily consumption</h2>
          <div class="chart-box">
            <app-chart type="line" label="kWh" [labels]="dailyLabels" [data]="dailyValues" [colors]="['#138A7E']" />
          </div>
        </div>
        <div class="panel">
          <h2>Where it goes</h2>
          <div class="chart-box">
            <app-chart type="doughnut" label="kWh" [labels]="typeLabels" [data]="typeValues" [colors]="typeColors" />
          </div>
        </div>
      </section>

      <section class="panel">
        <h2>Biggest consumers</h2>
        <div class="chart-box short">
          <app-chart type="bar" label="kWh" [horizontal]="true" [labels]="topLabels" [data]="topValues" [colors]="['#2F5D8A']" />
        </div>
      </section>
    } @else if (!error) {
      <p class="muted">Loading data…</p>
    }
  `
})
export class DashboardComponent implements OnInit, OnDestroy {
  private api = inject(ApiService);
  private timer?: ReturnType<typeof setInterval>;
  private loadSubscription?: Subscription;

  days = 14;
  updated?: Date;
  error = '';
  isLoading = false;
  summary?: DashboardSummary;

  hourLabels: string[] = [];
  hourValues: number[] = [];
  dailyLabels: string[] = [];
  dailyValues: number[] = [];
  typeLabels: string[] = [];
  typeValues: number[] = [];
  typeColors = TYPE_COLORS;
  topLabels: string[] = [];
  topValues: number[] = [];

  ngOnInit(): void {
    this.load();
    this.timer = setInterval(() => this.load(), 30_000);
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
    this.loadSubscription?.unsubscribe();
  }

  pad(n: number): string {
    return String(n).padStart(2, '0');
  }

  load(): void {
    this.loadSubscription?.unsubscribe();
    this.isLoading = true;
    this.loadSubscription = forkJoin({
      summary: this.api.summary(),
      hourly: this.api.hourly(),
      daily: this.api.daily(this.days),
      byType: this.api.byType(this.days),
      top: this.api.topDevices(this.days, 5)
    }).subscribe({
      next: r => {
        this.summary = r.summary;

        const byHour = new Map(r.hourly.map(p => [p.hour, p.kwh]));
        this.hourLabels = Array.from({ length: 24 }, (_, h) => this.pad(h));
        this.hourValues = this.hourLabels.map((_, h) => byHour.get(h) ?? 0);

        this.dailyLabels = r.daily.map(p =>
          new Date(p.date + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }));
        this.dailyValues = r.daily.map(p => p.kwh);

        this.typeLabels = r.byType.map(p => p.label.charAt(0) + p.label.slice(1).toLowerCase());
        this.typeValues = r.byType.map(p => p.value);

        this.topLabels = r.top.map(p => p.label);
        this.topValues = r.top.map(p => p.value);

        this.updated = new Date();
        this.error = '';
      },
      error: () => {
        this.error = 'Could not load data. Check that the backend is running on port 8080.';
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }
}
