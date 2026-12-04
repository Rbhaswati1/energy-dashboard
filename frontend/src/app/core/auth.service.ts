import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, catchError, switchMap, tap, throwError } from 'rxjs';

export interface AuthUser {
  username: string;
  name: string;
}

export interface AuthStatus {
  configured: boolean;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private userSubject = new BehaviorSubject<AuthUser | null>(null);
  readonly user$ = this.userSubject.asObservable();

  status(): Observable<AuthStatus> {
    return this.http.get<AuthStatus>('/api/auth/status');
  }

  currentUser(): Observable<AuthUser> {
    return this.http.get<AuthUser>('/api/auth/me').pipe(
      tap(user => this.userSubject.next(user)),
      catchError(error => {
        if (error instanceof HttpErrorResponse && error.status === 401) {
          this.userSubject.next(null);
        }
        return throwError(() => error);
      })
    );
  }

  login(username: string, password: string): Observable<AuthUser> {
    const form = new URLSearchParams();
    form.set('username', username);
    form.set('password', password);

    return this.csrf().pipe(
      switchMap(() => this.http.post<void>('/api/auth/login', form.toString(), {
        headers: new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' })
      })),
      switchMap(() => this.currentUser())
    );
  }

  csrf(): Observable<string> {
    return this.http.get('/api/auth/csrf', { responseType: 'text' });
  }

  logout(): Observable<void> {
    return this.csrf().pipe(
      switchMap(() => this.http.post<void>('/api/auth/logout', {})),
      tap(() => this.userSubject.next(null))
    );
  }
}
