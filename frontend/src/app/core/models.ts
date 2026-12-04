export type DeviceType = 'HVAC' | 'LIGHTING' | 'MACHINERY' | 'IT' | 'APPLIANCE' | 'OTHER';

export const DEVICE_TYPES: DeviceType[] = ['HVAC', 'LIGHTING', 'MACHINERY', 'IT', 'APPLIANCE', 'OTHER'];

export interface Device {
  id: number;
  name: string;
  type: DeviceType;
  location: string | null;
  ratedPowerKw: number;
  active: boolean;
}

export interface DeviceRequest {
  name: string;
  type: DeviceType;
  location: string | null;
  ratedPowerKw: number;
  active: boolean;
}

export interface Reading {
  id: number;
  deviceId: number;
  deviceName: string;
  readingTime: string;
  consumptionKwh: number;
}

export interface ReadingRequest {
  deviceId: number;
  readingTime: string;
  consumptionKwh: number;
}

export interface DashboardSummary {
  todayKwh: number;
  yesterdayKwh: number;
  changePercent: number;
  monthKwh: number;
  monthCost: number;
  monthCo2Kg: number;
  currentLoadKw: number;
  peakHour: number;
  peakHourKwh: number;
  activeDevices: number;
  totalDevices: number;
}

export interface DailyPoint { date: string; kwh: number; }
export interface HourlyPoint { hour: number; kwh: number; }
export interface LabelValue { label: string; value: number; }
