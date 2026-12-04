import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, AuthStatus } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  template: `
    <main class="login-page">
      <section class="login-aside" aria-label="Wattline energy dashboard">
        <div class="login-brand">
          <span class="brand-mark" aria-hidden="true"></span>
          <span>Wattline</span>
        </div>
        <div class="login-aside-copy">
          <span class="login-eyebrow">ENERGY, IN FOCUS</span>
          <h1>Make every<br>kilowatt count.</h1>
          <p>One clear view of your energy use, equipment and operational trends.</p>
        </div>
        <div class="login-insight" aria-label="Energy insights at a glance">
          <div class="insight-top">
            <span class="insight-dot" aria-hidden="true"></span>
            LIVE ENERGY OVERVIEW
          </div>
          <div class="insight-reading">24<span>h</span></div>
          <div class="insight-caption">A clearer picture of your daily consumption.</div>
          <div class="insight-bars" aria-hidden="true">
            <span></span><span></span><span></span><span></span><span></span><span></span>
            <span></span><span></span><span></span><span></span><span></span><span></span>
          </div>
        </div>
        <p class="login-aside-foot">Energy insights for better decisions.</p>
      </section>

      <section class="login-content">
        <div class="login-card">
          <div class="login-mobile-brand" aria-hidden="true">
            <span class="brand-mark"></span><span>Wattline</span>
          </div>
          <span class="login-eyebrow">WELCOME BACK</span>
          <h2>Sign in to your dashboard</h2>
          <p class="login-description">Enter your Wattline account details to continue.</p>

          @if (error) { <p class="login-alert" role="alert">{{ error }}</p> }

          <form class="login-form" (ngSubmit)="signIn()" #loginForm="ngForm">
            <label for="username">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              autocomplete="username"
              [(ngModel)]="username"
              required>
            <label for="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autocomplete="current-password"
              [(ngModel)]="password"
              required>
            <button
              class="login-submit"
              type="submit"
              [disabled]="!status?.configured || loading || submitting || loginForm.invalid">
              {{ submitting ? 'Signing in…' : 'Sign in' }}
            </button>
          </form>

          @if (status && !status.configured) {
            <p class="login-setup" role="status">
              Local sign-in isn’t configured. Set <code>APP_AUTH_USERNAME</code> and
              <code>APP_AUTH_PASSWORD</code> in the backend environment.
            </p>
          } @else if (loading) {
            <p class="login-setup" role="status">Checking sign-in configuration…</p>
          } @else if (statusError) {
            <p class="login-setup" role="status">{{ statusError }}</p>
          }

          <div class="login-divider"><span>SECURE ACCESS</span></div>
          <p class="login-security">
            <span aria-hidden="true">▣</span>
            This workspace is protected by a local account and a secure session.
          </p>
          <p class="login-legal">Use the account configured by your dashboard administrator.</p>
        </div>
        <p class="login-footer">Wattline Energy Dashboard</p>
      </section>
    </main>
  `
})
export class LoginComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);

  status?: AuthStatus;
  loading = true;
  submitting = false;
  statusError = '';
  error = '';
  username = '';
  password = '';

  ngOnInit(): void {
    this.auth.status().subscribe({
      next: status => {
        this.status = status;
        this.loading = false;
      },
      error: () => {
        this.statusError = 'Could not reach the sign-in service. Make sure the backend is running.';
        this.loading = false;
      }
    });
  }

  signIn(): void {
    if (!this.status?.configured || this.submitting) {
      return;
    }

    this.error = '';
    this.submitting = true;
    this.auth.login(this.username, this.password).subscribe({
      next: () => this.router.navigateByUrl('/'),
      error: response => {
        this.submitting = false;
        this.error = response.status === 401
          ? 'The username or password is incorrect.'
          : 'Could not sign in. Check that the backend is running and try again.';
      }
    });
  }
}
