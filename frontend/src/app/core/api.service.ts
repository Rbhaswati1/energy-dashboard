import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  DailyPoint, DashboardSummary, Device, DeviceRequest, HourlyPoint,
  LabelValue, Reading, ReadingRequest
} from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private base = '/api';

  // Dashboard
  summary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.base}/dashboard/summary`);
  }
  daily(days: number): Observable<DailyPoint[]> {
    return this.http.get<DailyPoint[]>(`${this.base}/dashboard/daily`, { params: { days } });
  }
  hourly(): Observable<HourlyPoint[]> {
    return this.http.get<HourlyPoint[]>(`${this.base}/dashboard/hourly`);
  }
  byType(days: number): Observable<LabelValue[]> {
    return this.http.get<LabelValue[]>(`${this.base}/dashboard/by-type`, { params: { days } });
  }
  topDevices(days: number, limit = 5): Observable<LabelValue[]> {
    return this.http.get<LabelValue[]>(`${this.base}/dashboard/top-devices`, { params: { days, limit } });
  }

  // Devices
  devices(): Observable<Device[]> {
    return this.http.get<Device[]>(`${this.base}/devices`);
  }
  createDevice(req: DeviceRequest): Observable<Device> {
    return this.http.post<Device>(`${this.base}/devices`, req);
  }
  updateDevice(id: number, req: DeviceRequest): Observable<Device> {
    return this.http.put<Device>(`${this.base}/devices/${id}`, req);
  }
  deleteDevice(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/devices/${id}`);
  }

  // Readings
  recentReadings(limit = 15): Observable<Reading[]> {
    return this.http.get<Reading[]>(`${this.base}/readings/recent`, { params: { limit } });
  }
  addReading(req: ReadingRequest): Observable<Reading> {
    return this.http.post<Reading>(`${this.base}/readings`, req);
  }
}
