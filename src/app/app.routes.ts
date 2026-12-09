import { Routes } from '@angular/router';
import { authGuard, guestGuard, roleGuard } from './core/guards';
import { ShellComponent } from './layout/shell.component';

const resource = (key: string) => ({
  path: key,
  data: { resource: key },
  loadComponent: () => import('./features/admin/resource-page.component').then((m) => m.ResourcePageComponent),
});
const notifications = () => import('./features/common/notifications-page.component').then((m) => m.NotificationsPageComponent);
const schedule = () => import('./features/common/schedule-page.component').then((m) => m.SchedulePageComponent);

export const routes: Routes = [
  { path: 'login', canActivate: [guestGuard], loadComponent: () => import('./features/auth/login.component').then((m) => m.LoginComponent) },

  {
    path: 'admin',
    component: ShellComponent,
    canActivate: [authGuard, roleGuard('admin')],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', loadComponent: () => import('./features/admin/admin-dashboard.component').then((m) => m.AdminDashboardComponent) },
      { path: 'rapports', loadComponent: () => import('./features/admin/reports.component').then((m) => m.ReportsComponent) },
      resource('annees-academiques'), resource('classes'), resource('cours'), resource('emplois-du-temps'), resource('seances'),
      resource('cahiers-de-texte'), resource('professeurs'), resource('etudiants'), resource('pointages'), resource('absences'),
      resource('justifications'), resource('paiements'), resource('lecteurs'),
      { path: 'notifications', loadComponent: notifications },
    ],
  },
  {
    path: 'professeur',
    component: ShellComponent,
    canActivate: [authGuard, roleGuard('professeur')],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', loadComponent: () => import('./features/prof/prof-dashboard.component').then((m) => m.ProfDashboardComponent) },
      { path: 'emploi-du-temps', loadComponent: schedule },
      { path: 'seances', loadComponent: () => import('./features/prof/prof-seances.component').then((m) => m.ProfSeancesComponent) },
      { path: 'presences', loadComponent: () => import('./features/prof/prof-presences.component').then((m) => m.ProfPresencesComponent) },
      { path: 'cahier-de-texte', loadComponent: () => import('./features/prof/prof-cahier.component').then((m) => m.ProfCahierComponent) },
      { path: 'notifications', loadComponent: notifications },
    ],
  },
  {
    path: 'etudiant',
    component: ShellComponent,
    canActivate: [authGuard, roleGuard('etudiant')],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', loadComponent: () => import('./features/etudiant/etudiant-dashboard.component').then((m) => m.EtudiantDashboardComponent) },
      { path: 'valider-presence', loadComponent: () => import('./features/etudiant/valider-presence.component').then((m) => m.ValiderPresenceComponent) },
      { path: 'emploi-du-temps', loadComponent: schedule },
      { path: 'presences', loadComponent: () => import('./features/etudiant/etudiant-presences.component').then((m) => m.EtudiantPresencesComponent) },
      { path: 'paiements', loadComponent: () => import('./features/etudiant/etudiant-paiements.component').then((m) => m.EtudiantPaiementsComponent) },
      { path: 'notifications', loadComponent: notifications },
    ],
  },
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: '**', redirectTo: 'login' },
];
