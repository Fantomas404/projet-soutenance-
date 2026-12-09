import { Role } from '../core/auth.service';

export interface NavItem { label: string; icon: string; path: string; badge?: 'notifications'; }
export interface NavGroup { title: string; items: NavItem[]; }

export const NAV: Record<Role, NavGroup[]> = {
  admin: [
    { title: 'Pilotage', items: [
      { label: 'Tableau de bord', icon: 'dashboard', path: '/admin/dashboard' },
      { label: 'Rapports', icon: 'chart', path: '/admin/rapports' },
    ] },
    { title: 'Pédagogie', items: [
      { label: 'Années académiques', icon: 'calendar', path: '/admin/annees-academiques' },
      { label: 'Classes', icon: 'school', path: '/admin/classes' },
      { label: 'Cours', icon: 'book', path: '/admin/cours' },
      { label: 'Emplois du temps', icon: 'layers', path: '/admin/emplois-du-temps' },
      { label: 'Séances', icon: 'clock', path: '/admin/seances' },
      { label: 'Cahiers de texte', icon: 'file', path: '/admin/cahiers-de-texte' },
    ] },
    { title: 'Personnes', items: [
      { label: 'Professeurs', icon: 'user', path: '/admin/professeurs' },
      { label: 'Étudiants', icon: 'cap', path: '/admin/etudiants' },
    ] },
    { title: 'Suivi', items: [
      { label: 'Pointages', icon: 'fingerprint', path: '/admin/pointages' },
      { label: 'Absences', icon: 'alert', path: '/admin/absences' },
      { label: 'Justifications', icon: 'clipboard', path: '/admin/justifications' },
      { label: 'Paiements', icon: 'wallet', path: '/admin/paiements' },
    ] },
    { title: 'Système', items: [
      { label: 'Lecteurs biométriques', icon: 'scan', path: '/admin/lecteurs' },
      { label: 'Notifications', icon: 'bell', path: '/admin/notifications' },
    ] },
  ],
  professeur: [
    { title: 'Mon espace', items: [
      { label: 'Tableau de bord', icon: 'dashboard', path: '/professeur/dashboard' },
      { label: 'Emploi du temps', icon: 'calendar', path: '/professeur/emploi-du-temps' },
      { label: 'Mes séances', icon: 'fingerprint', path: '/professeur/seances' },
      { label: 'Présences', icon: 'clipboard', path: '/professeur/presences' },
      { label: 'Cahier de texte', icon: 'book', path: '/professeur/cahier-de-texte' },
      { label: 'Notifications', icon: 'bell', path: '/professeur/notifications', badge: 'notifications' },
    ] },
  ],
  etudiant: [
    { title: 'Mon espace', items: [
      { label: 'Tableau de bord', icon: 'dashboard', path: '/etudiant/dashboard' },
      { label: 'Valider ma présence', icon: 'fingerprint', path: '/etudiant/valider-presence' },
      { label: 'Emploi du temps', icon: 'calendar', path: '/etudiant/emploi-du-temps' },
      { label: 'Mes présences', icon: 'clipboard', path: '/etudiant/presences' },
      { label: 'Mes paiements', icon: 'wallet', path: '/etudiant/paiements' },
      { label: 'Notifications', icon: 'bell', path: '/etudiant/notifications', badge: 'notifications' },
    ] },
  ],
};

export const ROLE_LABEL: Record<Role, string> = { admin: 'Administration', professeur: 'Professeur', etudiant: 'Étudiant' };
