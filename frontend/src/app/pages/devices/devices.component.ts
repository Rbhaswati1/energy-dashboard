import { Component, OnInit, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { DEVICE_TYPES, Device, DeviceRequest } from '../../core/models';

@Component({
  selector: 'app-devices',
  standalone: true,
  imports: [FormsModule, DecimalPipe],
  template: `
    <header class="page-head">
      <div>
        <h1>Devices</h1>
        <p class="muted">Equipment whose energy use is tracked on the dashboard.</p>
      </div>
    </header>

    <form class="panel form-row" (ngSubmit)="add()" #f="ngForm">
      <label>Name
        <input name="name" [(ngModel)]="form.name" required maxlength="100" placeholder="e.g. Boiler room pump">
      </label>
      <label>Type
        <select name="type" [(ngModel)]="form.type">
          @for (t of types; track t) { <option [value]="t">{{ t }}</option> }
        </select>
      </label>
      <label>Location
        <input name="location" [(ngModel)]="form.location" maxlength="100" placeholder="e.g. Floor 3">
      </label>
      <label>Rated power (kW)
        <input name="power" type="number" min="0.1" step="0.1" [(ngModel)]="form.ratedPowerKw" required>
      </label>
      <button class="btn primary" type="submit" [disabled]="f.invalid">Add device</button>
    </form>

    @if (error) { <p class="notice error">{{ error }}</p> }

    <div class="panel table-wrap">
      <table>
        <thead>
          <tr><th>Name</th><th>Type</th><th>Location</th><th class="num">Rated kW</th><th>Status</th><th></th></tr>
        </thead>
        <tbody>
          @for (d of devices; track d.id) {
            <tr>
              <td>{{ d.name }}</td>
              <td>{{ d.type }}</td>
              <td>{{ d.location || '–' }}</td>
              <td class="num">{{ d.ratedPowerKw | number:'1.0-1' }}</td>
              <td>
                <button class="chip" [class.on]="d.active" (click)="toggle(d)"
                        [attr.aria-pressed]="d.active">
                  {{ d.active ? 'Active' : 'Paused' }}
                </button>
              </td>
              <td class="right"><button class="btn link danger" (click)="remove(d)">Delete</button></td>
            </tr>
          } @empty {
            <tr><td colspan="6" class="muted">No devices yet. Add your first device above.</td></tr>
          }
        </tbody>
      </table>
    </div>
  `
})
export class DevicesComponent implements OnInit {
  private api = inject(ApiService);

  types = DEVICE_TYPES;
  devices: Device[] = [];
  error = '';
  form: DeviceRequest = this.emptyForm();

  ngOnInit(): void {
    this.refresh();
  }

  private emptyForm(): DeviceRequest {
    return { name: '', type: 'HVAC', location: '', ratedPowerKw: 5, active: true };
  }

  private refresh(): void {
    this.api.devices().subscribe({
      next: d => { this.devices = d; this.error = ''; },
      error: () => this.error = 'Could not load devices. Check that the backend is running on port 8080.'
    });
  }

  add(): void {
    this.api.createDevice(this.form).subscribe({
      next: () => { this.form = this.emptyForm(); this.refresh(); },
      error: e => this.error = e.error?.message ?? 'Could not add the device.'
    });
  }

  toggle(d: Device): void {
    const req: DeviceRequest = {
      name: d.name, type: d.type, location: d.location, ratedPowerKw: d.ratedPowerKw, active: !d.active
    };
    this.api.updateDevice(d.id, req).subscribe({
      next: () => this.refresh(),
      error: () => this.error = 'Could not update the device.'
    });
  }

  remove(d: Device): void {
    if (!confirm(`Delete "${d.name}" and all of its readings?`)) {
      return;
    }
    this.api.deleteDevice(d.id).subscribe({
      next: () => this.refresh(),
      error: () => this.error = 'Could not delete the device.'
    });
  }
}
