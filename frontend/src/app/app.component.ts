import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService, AuthUser } from './core/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="shell" [class.login-shell]="!user">
      @if (user) {
        <nav class="nav" aria-label="Main">
          <div class="brand">
            <span class="brand-mark" aria-hidden="true"></span>
            <span>Wattline</span>
          </div>
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Dashboard</a>
          <a routerLink="/devices" routerLinkActive="active">Devices</a>
          <a routerLink="/readings" routerLinkActive="active">Readings</a>
          <div class="nav-account" [title]="user.username">
            <span class="account-avatar" aria-hidden="true">{{ user.name.charAt(0).toUpperCase() }}</span>
            <span class="account-email">{{ user.username }}</span>
          </div>
          <button class="nav-action" type="button" (click)="logout()" [disabled]="loggingOut">
            {{ loggingOut ? 'Signing out…' : 'Sign out' }}
          </button>
          <button
            class="theme-toggle"
            type="button"
            [attr.aria-pressed]="isDark"
            [attr.aria-label]="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
            (click)="toggleTheme()">
            <span aria-hidden="true">{{ isDark ? '☀' : '☾' }}</span>
            {{ isDark ? 'Light theme' : 'Dark theme' }}
          </button>
        </nav>
      }
      <main [class.main]="!!user">
        @if (logoutError) { <p class="notice error" role="alert">{{ logoutError }}</p> }
        @if (authError) { <p class="notice error" role="alert">{{ authError }}</p> }
        <router-outlet />
      </main>
    </div>
  `
})
export class AppComponent implements OnInit, OnDestroy {
  private auth = inject(AuthService);
  private userSubscription?: Subscription;

  isDark = localStorage.getItem('wattline-theme') !== 'light';
  user?: AuthUser;
  loggingOut = false;
  logoutError = '';
  authError = '';

  ngOnInit(): void {
    this.applyTheme();
    this.userSubscription = this.auth.user$.subscribe(user => this.user = user ?? undefined);
    this.auth.currentUser().subscribe({
      error: error => {
        if (!(error instanceof HttpErrorResponse && error.status === 401)) {
          this.authError = 'Could not verify your session. Check that the backend is running.';
        }
      }
    });
  }

  ngOnDestroy(): void {
    this.userSubscription?.unsubscribe();
  }

  toggleTheme(): void {
    this.isDark = !this.isDark;
    localStorage.setItem('wattline-theme', this.isDark ? 'dark' : 'light');
    this.applyTheme();
  }

  logout(): void {
    this.loggingOut = true;
    this.logoutError = '';
    this.auth.logout().subscribe({
      next: () => window.location.assign('/login'),
      error: () => {
        this.loggingOut = false;
        this.logoutError = 'Could not sign out. Please refresh the page and try again.';
      }
    });
  }

  private applyTheme(): void {
    document.body.classList.toggle('theme-dark', this.isDark);
  }
}
