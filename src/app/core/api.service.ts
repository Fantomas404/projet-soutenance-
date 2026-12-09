import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, of, catchError } from 'rxjs';
import { environment } from '../../environments/environment';

/** Extrait les données d'une réponse Laravel (tableau brut, {data: []}, ressource paginée...). */
export function unwrapList(res: any): any[] {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  return [];
}
export function unwrapOne(res: any): any {
  return res?.data && !Array.isArray(res.data) ? res.data : res;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  private params(p?: Record<string, any>) {
    let hp = new HttpParams();
    Object.entries(p ?? {}).forEach(([k, v]) => v !== null && v !== undefined && v !== '' && (hp = hp.set(k, String(v))));
    return hp;
  }

  list(path: string, params?: Record<string, any>): Observable<any[]> {
    return this.http.get<any>(`${this.base}${path}`, { params: this.params(params) }).pipe(map(unwrapList));
  }
  /** Comme list() mais retourne [] en cas d'erreur (utile pour les tableaux de bord). */
  listSafe(path: string, params?: Record<string, any>): Observable<any[]> {
    return this.list(path, params).pipe(catchError(() => of([])));
  }
  get(path: string): Observable<any> {
    return this.http.get<any>(`${this.base}${path}`).pipe(map(unwrapOne));
  }
  post(path: string, body: any = {}): Observable<any> {
    return this.http.post<any>(`${this.base}${path}`, body).pipe(map(unwrapOne));
  }
  put(path: string, body: any = {}): Observable<any> {
    return this.http.put<any>(`${this.base}${path}`, body).pipe(map(unwrapOne));
  }
  delete(path: string): Observable<any> {
    return this.http.delete<any>(`${this.base}${path}`);
  }
}

/** Message d'erreur lisible depuis une réponse d'erreur Laravel (422, 401, ...). */
export function errorMessage(e: any): string {
  const err = e?.error;
  if (err?.errors) return Object.values(err.errors).flat().join(' ');
  return err?.message ?? (e?.status === 0 ? 'Serveur injoignable. Vérifiez la connexion à l\'API.' : 'Une erreur est survenue.');
}
