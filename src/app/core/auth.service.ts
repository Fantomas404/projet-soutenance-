import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { unwrapOne } from './api.service';
import { fullName } from './utils';

export type Role = 'admin' | 'professeur' | 'etudiant';

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: Role;
  /** id du profil étudiant / professeur lié au compte */
  profileId: number | null;
  classeId: number | null;
  raw: any;
}

const TOKEN_KEY = 'bp.token';
const USER_KEY = 'bp.user';

export function normalizeRole(v: any): Role {
  const s = String(v?.name ?? v ?? '').toLowerCase();
  if (s.includes('prof') || s.includes('teacher')) return 'professeur';
  if (s.includes('etu') || s.includes('student')) return 'etudiant';
  return 'admin';
}

function toSession(u: any): SessionUser {
  const role = normalizeRole(u.role ?? u.type ?? u.roles?.[0]);
  const profile = role === 'professeur' ? u.professeur : role === 'etudiant' ? u.etudiant : null;
  return {
    id: u.id,
    name: fullName(u),
    email: u.email ?? '',
    role,
    profileId: profile?.id ?? (role === 'professeur' ? u.professeur_id : role === 'etudiant' ? u.etudiant_id : null) ?? null,
    classeId: profile?.classe_id ?? u.classe_id ?? null,
    raw: u,
  };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private base = environment.apiUrl;

  readonly token = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  readonly user = signal<SessionUser | null>(this.restore());
  readonly isLoggedIn = computed(() => !!this.token() && !!this.user());
  readonly role = computed(() => this.user()?.role ?? null);

  private restore(): SessionUser | null {
    try { return JSON.parse(localStorage.getItem(USER_KEY) ?? 'null'); } catch { return null; }
  }

  homeFor(role: Role | null): string {
    return role === 'professeur' ? '/professeur/dashboard' : role === 'etudiant' ? '/etudiant/dashboard' : '/admin/dashboard';
  }

  login(email: string, password: string): Observable<SessionUser> {
    return this.http.post<any>(`${this.base}/auth/login`, { email, password }).pipe(
      map((res) => {
        const token = res.token ?? res.access_token ?? res.data?.token;
        const u = res.user ?? res.data?.user ?? res.data;
        localStorage.setItem(TOKEN_KEY, token);
        this.token.set(token);
        const s = toSession(u);
        this.persist(s);
        return s;
      }),
    );
  }

  /** Recharge le profil depuis /auth/me (profil étudiant / professeur inclus). */
  refresh(): Observable<SessionUser> {
    return this.http.get<any>(`${this.base}/auth/me`).pipe(
      map((res) => toSession(unwrapOne(res.user ?? res))),
      tap((s) => this.persist(s)),
    );
  }

  private persist(s: SessionUser) {
    localStorage.setItem(USER_KEY, JSON.stringify(s));
    this.user.set(s);
  }

  logout(callApi = true) {
    if (callApi && this.token()) this.http.post(`${this.base}/auth/logout`, {}).subscribe({ error: () => {} });
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.token.set(null);
    this.user.set(null);
    this.router.navigateByUrl('/login');
  }
}
