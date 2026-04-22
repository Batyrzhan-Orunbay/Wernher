import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  AuthResponse,
  AuthTokens,
  LoginRequest,
  RefreshResponse,
  RegisterRequest,
  User,
} from '../models';

const ACCESS_KEY = 'wernher.access';
const REFRESH_KEY = 'wernher.refresh';
const USER_KEY = 'wernher.user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/auth`;

  private readonly _currentUser = signal<User | null>(this.readStoredUser());
  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this._currentUser() !== null);

  register(payload: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.base}/register/`, payload)
      .pipe(tap((res) => this.persistAuth(res)));
  }

  login(payload: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.base}/login/`, payload)
      .pipe(tap((res) => this.persistAuth(res)));
  }

  logout(): Observable<void> {
    const refresh = this.getRefresh();
    const req = this.http.post<void>(`${this.base}/logout/`, { refresh });
    return req.pipe(tap(() => this.clearAuth()));
  }

  refresh(): Observable<RefreshResponse> {
    const refresh = this.getRefresh();
    return this.http
      .post<RefreshResponse>(`${this.base}/refresh/`, { refresh })
      .pipe(tap((res) => localStorage.setItem(ACCESS_KEY, res.access)));
  }

  me(): Observable<User> {
    return this.http
      .get<User>(`${this.base}/me/`)
      .pipe(tap((user) => this.setUser(user)));
  }

  getAccess(): string | null {
    return localStorage.getItem(ACCESS_KEY);
  }

  getRefresh(): string | null {
    return localStorage.getItem(REFRESH_KEY);
  }

  clearAuth(): void {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
    this._currentUser.set(null);
  }

  private persistAuth(res: AuthResponse): void {
    const tokens: AuthTokens = { access: res.access, refresh: res.refresh };
    localStorage.setItem(ACCESS_KEY, tokens.access);
    localStorage.setItem(REFRESH_KEY, tokens.refresh);
    this.setUser(res.user);
  }

  private setUser(user: User): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this._currentUser.set(user);
  }

  private readStoredUser(): User | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  }
}
