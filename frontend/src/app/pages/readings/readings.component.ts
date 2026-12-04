import { Component, OnInit, inject } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { Device, Reading } from '../../core/models';

@Component({
  selector: 'app-readings',
  standalone: true,
  imports: [FormsModule, DatePipe, DecimalPipe],
  template: `
    <header class="page-head">
      <div>
        <h1>Readings</h1>
        <p class="muted">Log a meter reading by hand. It shows up on the dashboard straight away.</p>
      </div>
    </header>

    <form class="panel form-row" (ngSubmit)="save()" #f="ngForm">
      <label>Device
        <select name="device" [(ngModel)]="deviceId" required>
          @for (d of devices; track d.id) { <option [ngValue]="d.id">{{ d.name }}</option> }
        </select>
      </label>
      <label>Hour starting
        <input name="time" type="datetime-local" [(ngModel)]="time" required>
      </label>
      <label>Energy used (kWh)
        <input name="kwh" type="number" min="0" step="0.01" [(ngModel)]="kwh" required>
      </label>
      <button class="btn primary" type="submit" [disabled]="f.invalid">Save reading</button>
    </form>

    @if (message) { <p class="notice" [class.error]="isError">{{ message }}</p> }
    @if (readingsError) { <p class="notice error">{{ readingsError }}</p> }

    <div class="panel table-wrap">
      <h2>Most recent readings</h2>
      <table>
        <thead><tr><th>Time</th><th>Device</th><th class="num">kWh</th></tr></thead>
        <tbody>
          @for (r of readings; track r.id) {
            <tr>
              <td>{{ r.readingTime | date:'d MMM, HH:mm' }}</td>
              <td>{{ r.deviceName }}</td>
              <td class="num">{{ r.consumptionKwh | number:'1.0-2' }}</td>
            </tr>
          } @empty {
            <tr><td colspan="3" class="muted">No readings yet.</td></tr>
          }
        </tbody>
      </table>
    </div>
  `
})
export class ReadingsComponent implements OnInit {
  private api = inject(ApiService);

  devices: Device[] = [];
  readings: Reading[] = [];
  deviceId: number | null = null;
  time = this.nowLocal();
  kwh = 1;
  message = '';
  isError = false;
  readingsError = '';

  ngOnInit(): void {
    this.api.devices().subscribe({
      next: d => { this.devices = d; this.deviceId = d[0]?.id ?? null; },
      error: () => this.fail('Could not load devices. Check that the backend is running on port 8080.')
    });
    this.refresh();
  }

  private nowLocal(): string {
    const d = new Date();
    d.setMinutes(0, 0, 0);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  }

  private refresh(): void {
    this.api.recentReadings(15).subscribe({
      next: r => {
        this.readings = r;
        this.readingsError = '';
      },
      error: () => this.readingsError = 'Could not load recent readings.'
    });
  }

  private fail(msg: string): void {
    this.message = msg;
    this.isError = true;
  }

  save(): void {
    if (this.deviceId == null) { return; }
    this.api.addReading({ deviceId: this.deviceId, readingTime: this.time, consumptionKwh: this.kwh }).subscribe({
      next: () => { this.message = 'Reading saved.'; this.isError = false; this.refresh(); },
      error: e => this.fail(e.error?.message ?? 'Could not save the reading.')
    });
  }
}
