import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { DevicesComponent } from './pages/devices/devices.component';
import { LoginComponent } from './pages/login/login.component';
import { ReadingsComponent } from './pages/readings/readings.component';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent, title: 'Sign in | Wattline' },
  { path: '', pathMatch: 'full', component: DashboardComponent, canActivate: [authGuard], title: 'Dashboard' },
  { path: 'devices', component: DevicesComponent, canActivate: [authGuard], title: 'Devices' },
  { path: 'readings', component: ReadingsComponent, canActivate: [authGuard], title: 'Readings' },
  { path: '**', redirectTo: 'login' }
];
