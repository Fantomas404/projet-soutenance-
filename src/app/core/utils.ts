/** Utilitaires tolérants aux variations de noms de champs de l'API Laravel. */

export function fullName(r: any): string {
  if (!r) return '';
  const u = r.utilisateur ?? r.user ?? r;
  const parts = [u.prenom ?? r.prenom, u.nom ?? r.nom].filter(Boolean);
  if (parts.length) return parts.join(' ');
  return u.name ?? r.name ?? u.email ?? r.email ?? `#${r.id ?? ''}`;
}

/** Nom d'un cours (colonne `intitule` de la table cours). */
export function coursName(c: any, fallback = '-'): string {
  return c?.intitule ?? c?.libelle ?? c?.nom ?? fallback;
}

/** Classe d'une séance : seance -> emploi_du_temps -> classe_id. */
export function seanceClasseId(s: any): number | null {
  return s?.emploi_du_temps?.classe_id ?? s?.emploi_du_temps?.classe?.id ?? s?.classe_id ?? null;
}

export function initials(name: string): string {
  return (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0]!.toUpperCase()).join('');
}

export function dateOf(r: any): Date | null {
  const v = r?.date ?? r?.date_heure ?? r?.date_pointage ?? r?.heure ?? r?.created_at;
  if (!v) return null;
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
}

export function fmtDate(v: any): string {
  if (!v) return '-';
  const d = new Date(v);
  return isNaN(d.getTime()) ? String(v) : d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function fmtDateTime(v: any): string {
  if (!v) return '-';
  const d = new Date(v);
  return isNaN(d.getTime()) ? String(v) : d.toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export function fmtMoney(v: any): string {
  const n = Number(v);
  return isNaN(n) ? '-' : new Intl.NumberFormat('fr-FR').format(n) + ' FCFA';
}

export function hhmm(v: any): string {
  if (!v) return '';
  const s = String(v);
  const m = s.match(/(\d{2}):(\d{2})/);
  return m ? `${m[1]}:${m[2]}` : s;
}

export const isoDay = (d: Date) => d.toISOString().slice(0, 10);

/** Statut -> couleur de badge */
export function tone(statut: any): 'ok' | 'warn' | 'danger' | 'info' | '' {
  const s = String(statut ?? '').toLowerCase();
  if (/(pay|valid|present|actif|active|termin|justifi|lu\b|en_cours|ok|clotur)/.test(s) && !/impay|non/.test(s)) return 'ok';
  if (/(attente|partiel|planifi|brouillon|retard|pending)/.test(s)) return 'warn';
  if (/(impay|absent|refus|rejet|inactif|annul|non_just|non just|erreur)/.test(s)) return 'danger';
  if (s) return 'info';
  return '';
}

export function label(statut: any): string {
  const s = String(statut ?? '').replace(/_/g, ' ').trim();
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : '-';
}

export const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

/** Durée en heures entre deux horaires "HH:MM" (ou datetime). */
export function hoursBetween(a: any, b: any): number {
  const toMin = (v: any) => { const m = String(v ?? '').match(/(\d{1,2}):(\d{2})/); return m ? Number(m[1]) * 60 + Number(m[2]) : NaN; };
  const d = toMin(b) - toMin(a);
  return isNaN(d) || d < 0 ? 0 : Math.round((d / 60) * 100) / 100;
}

export const nowHHMM = () => new Date().toTimeString().slice(0, 5);
export const todayISO = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
export const monthKey = (d: Date) => d.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' });
