import { dateOf, fmtDate, fmtDateTime, fmtMoney, fullName, hhmm } from '../../core/utils';

/**
 * Configuration des écrans de gestion (CRUD) de l'administration.
 * Les noms de champs (nom, libelle, classe_id...) suivent les conventions du backend Laravel :
 * adaptez-les ici si vos migrations utilisent d'autres noms.
 */
export type FieldType = 'text' | 'email' | 'password' | 'number' | 'date' | 'time' | 'datetime-local' | 'select' | 'textarea' | 'checkbox';

export interface Field {
  key: string;
  label: string;
  type?: FieldType;
  required?: boolean;
  full?: boolean;
  options?: { value: any; label: string }[];
  /** Options chargées depuis l'API */
  from?: { path: string; label?: (r: any) => string };
  /** Champ visible uniquement à la création */
  createOnly?: boolean;
}

export interface Column {
  label: string;
  value: (r: any) => any;
  kind?: 'text' | 'badge' | 'user';
}

export interface RowAction {
  label: string;
  icon: string;
  tone?: 'ok' | 'danger' | '';
  /** POST sur ce chemin */
  post: (r: any) => string;
  body?: (r: any) => any;
  confirm?: string;
  when?: (r: any) => boolean;
  success: string;
}

export interface Resource {
  title: string;
  subtitle: string;
  path: string;
  singular: string;
  icon: string;
  columns: Column[];
  fields: Field[];
  create?: boolean;
  edit?: boolean;
  remove?: boolean;
  actions?: RowAction[];
}

const nameOf = (r: any) => fullName(r);
const rel = (r: any, k: string, f = 'nom') => r?.[k]?.[f] ?? r?.[k]?.libelle ?? (r?.[`${k}_id`] ? `#${r[`${k}_id`]}` : '-');
const statut = (r: any) => r.statut ?? r.status ?? (r.est_justifiee ? 'justifiée' : r.justifiee === false ? 'non justifiée' : '-');
const isActive = (r: any) => !!(r.est_active || r.active || r.en_cours || /cours|actif|active/i.test(r.statut ?? ''));

const classeOpt = { path: '/classes', label: (r: any) => r.nom ?? r.libelle };
const profOpt = { path: '/professeurs', label: nameOf };
const etuOpt = { path: '/etudiants', label: nameOf };
const coursOpt = { path: '/cours', label: (r: any) => r.libelle ?? r.nom };
const anneeOpt = { path: '/annees-academiques', label: (r: any) => r.libelle ?? r.nom ?? `${fmtDate(r.date_debut)} - ${fmtDate(r.date_fin)}` };

export const RESOURCES: Record<string, Resource> = {
  classes: {
    title: 'Classes', subtitle: 'Organisez les classes et leurs effectifs.', path: '/classes', singular: 'la classe', icon: 'school',
    create: true, edit: true, remove: true,
    columns: [
      { label: 'Classe', value: (r) => r.nom ?? r.libelle },
      { label: 'Niveau', value: (r) => r.niveau ?? '-' },
      { label: 'Filière', value: (r) => r.filiere ?? '-' },
      { label: 'Effectif', value: (r) => r.etudiants_count ?? r.effectif ?? r.etudiants?.length ?? '-' },
      { label: 'Année', value: (r) => rel(r, 'annee_academique', 'libelle') },
    ],
    fields: [
      { key: 'nom', label: 'Nom de la classe', required: true },
      { key: 'niveau', label: 'Niveau' },
      { key: 'filiere', label: 'Filière' },
      { key: 'annee_academique_id', label: 'Année académique', type: 'select', from: anneeOpt },
    ],
  },
  cours: {
    title: 'Cours', subtitle: 'Catalogue des cours et affectation aux professeurs.', path: '/cours', singular: 'le cours', icon: 'book',
    create: true, edit: true, remove: true,
    columns: [
      { label: 'Cours', value: (r) => r.libelle ?? r.nom },
      { label: 'Code', value: (r) => r.code ?? '-' },
      { label: 'Classe', value: (r) => rel(r, 'classe') },
      { label: 'Professeur', value: (r) => (r.professeur ? nameOf(r.professeur) : r.professeur_id ? `#${r.professeur_id}` : '-') },
      { label: 'Volume horaire', value: (r) => (r.volume_horaire ? `${r.volume_horaire} h` : '-') },
    ],
    fields: [
      { key: 'libelle', label: 'Libellé du cours', required: true },
      { key: 'code', label: 'Code' },
      { key: 'classe_id', label: 'Classe', type: 'select', from: classeOpt, required: true },
      { key: 'professeur_id', label: 'Professeur', type: 'select', from: profOpt },
      { key: 'volume_horaire', label: 'Volume horaire (heures)', type: 'number' },
    ],
  },
  'emplois-du-temps': {
    title: 'Emplois du temps', subtitle: 'Planifiez les semaines de cours par classe.', path: '/emplois-du-temps', singular: "l'emploi du temps", icon: 'layers',
    create: true, edit: true, remove: true,
    columns: [
      { label: 'Intitulé', value: (r) => r.libelle ?? r.nom ?? `Emploi du temps #${r.id}` },
      { label: 'Classe', value: (r) => rel(r, 'classe') },
      { label: 'Début', value: (r) => fmtDate(r.date_debut) },
      { label: 'Fin', value: (r) => fmtDate(r.date_fin) },
      { label: 'Séances', value: (r) => r.seances_count ?? r.seances?.length ?? '-' },
    ],
    fields: [
      { key: 'libelle', label: 'Intitulé', required: true },
      { key: 'classe_id', label: 'Classe', type: 'select', from: classeOpt, required: true },
      { key: 'date_debut', label: 'Date de début', type: 'date' },
      { key: 'date_fin', label: 'Date de fin', type: 'date' },
    ],
  },
  seances: {
    title: 'Séances', subtitle: 'Toutes les séances de cours planifiées et réalisées.', path: '/seances', singular: 'la séance', icon: 'clock',
    create: true, edit: true, remove: true,
    columns: [
      { label: 'Cours', value: (r) => rel(r, 'cours', 'libelle') },
      { label: 'Classe', value: (r) => (r.classe ? rel(r, 'classe') : rel(r.cours, 'classe')) },
      { label: 'Professeur', value: (r) => (r.professeur ? nameOf(r.professeur) : '-') },
      { label: 'Date', value: (r) => fmtDate(r.date) },
      { label: 'Horaire', value: (r) => `${hhmm(r.heure_debut)} - ${hhmm(r.heure_fin) || '...'}` },
      { label: 'Statut', value: (r) => statut(r), kind: 'badge' },
    ],
    fields: [
      { key: 'cours_id', label: 'Cours', type: 'select', from: coursOpt, required: true },
      { key: 'classe_id', label: 'Classe', type: 'select', from: classeOpt },
      { key: 'professeur_id', label: 'Professeur', type: 'select', from: profOpt },
      { key: 'date', label: 'Date', type: 'date', required: true },
      { key: 'heure_debut', label: 'Heure de début', type: 'time', required: true },
      { key: 'heure_fin', label: 'Heure de fin', type: 'time' },
      { key: 'salle', label: 'Salle' },
    ],
    actions: [
      { label: 'Démarrer', icon: 'play', tone: 'ok', post: (r) => `/seances/${r.id}/demarrer`, when: (r) => !/termin|cours/i.test(statut(r)), success: 'Séance démarrée' },
      { label: 'Terminer', icon: 'stop', post: (r) => `/seances/${r.id}/terminer`, when: (r) => /cours/i.test(statut(r)), confirm: "Terminer cette séance et enregistrer l'heure de fin ?", success: 'Séance terminée' },
    ],
  },
  professeurs: {
    title: 'Professeurs', subtitle: 'Gérez le corps enseignant et ses affectations.', path: '/professeurs', singular: 'le professeur', icon: 'user',
    create: true, edit: true, remove: true,
    columns: [
      { label: 'Professeur', value: (r) => nameOf(r), kind: 'user' },
      { label: 'E-mail', value: (r) => r.email ?? r.user?.email ?? '-' },
      { label: 'Téléphone', value: (r) => r.telephone ?? '-' },
      { label: 'Spécialité', value: (r) => r.specialite ?? '-' },
      { label: 'Heures effectuées', value: (r) => (r.heures_effectuees != null ? `${r.heures_effectuees} h` : '-') },
    ],
    fields: [
      { key: 'prenom', label: 'Prénom', required: true },
      { key: 'nom', label: 'Nom', required: true },
      { key: 'email', label: 'E-mail', type: 'email', required: true },
      { key: 'telephone', label: 'Téléphone' },
      { key: 'specialite', label: 'Spécialité' },
      { key: 'password', label: 'Mot de passe', type: 'password', createOnly: true, required: true },
    ],
  },
  etudiants: {
    title: 'Étudiants', subtitle: 'Inscriptions, classes et suivi individuel.', path: '/etudiants', singular: "l'étudiant", icon: 'cap',
    create: true, edit: true, remove: true,
    columns: [
      { label: 'Étudiant', value: (r) => nameOf(r), kind: 'user' },
      { label: 'Matricule', value: (r) => r.matricule ?? '-' },
      { label: 'Classe', value: (r) => rel(r, 'classe') },
      { label: 'E-mail', value: (r) => r.email ?? r.user?.email ?? '-' },
      { label: 'Paiement', value: (r) => r.statut_paiement ?? r.statut_financier ?? '-', kind: 'badge' },
    ],
    fields: [
      { key: 'prenom', label: 'Prénom', required: true },
      { key: 'nom', label: 'Nom', required: true },
      { key: 'matricule', label: 'Matricule', required: true },
      { key: 'email', label: 'E-mail', type: 'email', required: true },
      { key: 'telephone', label: 'Téléphone' },
      { key: 'classe_id', label: 'Classe', type: 'select', from: classeOpt },
      { key: 'password', label: 'Mot de passe', type: 'password', createOnly: true, required: true },
    ],
  },
  pointages: {
    title: 'Pointages', subtitle: 'Journal des pointages biométriques et manuels.', path: '/pointages', singular: 'le pointage', icon: 'fingerprint',
    create: true,
    columns: [
      { label: 'Personne', value: (r) => (r.etudiant ? nameOf(r.etudiant) : r.professeur ? nameOf(r.professeur) : '-'), kind: 'user' },
      { label: 'Profil', value: (r) => (r.etudiant || r.etudiant_id ? 'Étudiant' : 'Professeur') },
      { label: 'Séance', value: (r) => r.seance?.cours?.libelle ?? (r.seance_id ? `#${r.seance_id}` : 'Entrée établissement') },
      { label: 'Date et heure', value: (r) => fmtDateTime(dateOf(r)) },
      { label: 'Mode', value: (r) => r.mode ?? r.type ?? '-' },
      { label: 'Statut', value: (r) => r.statut ?? 'présent', kind: 'badge' },
    ],
    fields: [
      { key: 'etudiant_id', label: 'Étudiant', type: 'select', from: etuOpt },
      { key: 'seance_id', label: 'Séance (identifiant)', type: 'number' },
      { key: 'statut', label: 'Statut', type: 'select', options: [{ value: 'present', label: 'Présent' }, { value: 'absent', label: 'Absent' }, { value: 'retard', label: 'En retard' }] },
    ],
  },
  absences: {
    title: 'Absences', subtitle: 'Suivi des absences et de leur justification.', path: '/absences', singular: "l'absence", icon: 'alert',
    edit: true, remove: true,
    columns: [
      { label: 'Étudiant', value: (r) => (r.etudiant ? nameOf(r.etudiant) : '-'), kind: 'user' },
      { label: 'Cours', value: (r) => r.seance?.cours?.libelle ?? r.cours?.libelle ?? '-' },
      { label: 'Date', value: (r) => fmtDate(dateOf(r)) },
      { label: 'Statut', value: (r) => (r.est_justifiee || r.justifiee ? 'justifiée' : r.statut ?? 'non justifiée'), kind: 'badge' },
    ],
    fields: [
      { key: 'motif', label: 'Motif', type: 'textarea', full: true },
      { key: 'est_justifiee', label: 'Absence justifiée', type: 'checkbox' },
    ],
    actions: [
      { label: 'Marquer justifiée', icon: 'check', tone: 'ok', post: (r) => `/absences/${r.id}/justifier`, when: (r) => !(r.est_justifiee || r.justifiee), confirm: 'Marquer cette absence comme justifiée ?', success: 'Absence justifiée' },
    ],
  },
  justifications: {
    title: 'Justifications', subtitle: 'Examinez les justificatifs déposés pour les absences.', path: '/justifications', singular: 'la justification', icon: 'clipboard',
    remove: true,
    columns: [
      { label: 'Étudiant', value: (r) => (r.etudiant ? nameOf(r.etudiant) : r.absence?.etudiant ? nameOf(r.absence.etudiant) : '-'), kind: 'user' },
      { label: 'Motif', value: (r) => r.motif ?? '-' },
      { label: 'Déposée le', value: (r) => fmtDate(r.created_at) },
      { label: 'Statut', value: (r) => r.statut ?? 'en attente', kind: 'badge' },
    ],
    fields: [],
    actions: [
      { label: 'Valider', icon: 'check', tone: 'ok', post: (r) => `/justifications/${r.id}/valider`, when: (r) => /attente/i.test(r.statut ?? 'en attente'), success: 'Justification validée' },
      { label: 'Refuser', icon: 'x', tone: 'danger', post: (r) => `/justifications/${r.id}/refuser`, when: (r) => /attente/i.test(r.statut ?? 'en attente'), confirm: 'Refuser cette justification ?', success: 'Justification refusée' },
    ],
  },
  paiements: {
    title: 'Paiements', subtitle: 'Scolarité et statut financier des étudiants.', path: '/paiements', singular: 'le paiement', icon: 'wallet',
    create: true, edit: true, remove: true,
    columns: [
      { label: 'Étudiant', value: (r) => (r.etudiant ? nameOf(r.etudiant) : '-'), kind: 'user' },
      { label: 'Montant', value: (r) => fmtMoney(r.montant) },
      { label: 'Motif', value: (r) => r.motif ?? r.type ?? 'Scolarité' },
      { label: 'Date', value: (r) => fmtDate(r.date_paiement ?? r.created_at) },
      { label: 'Statut', value: (r) => r.statut ?? '-', kind: 'badge' },
    ],
    fields: [
      { key: 'etudiant_id', label: 'Étudiant', type: 'select', from: etuOpt, required: true },
      { key: 'montant', label: 'Montant (FCFA)', type: 'number', required: true },
      { key: 'motif', label: 'Motif' },
      { key: 'date_paiement', label: 'Date de paiement', type: 'date' },
      { key: 'statut', label: 'Statut', type: 'select', options: [{ value: 'paye', label: 'Payé' }, { value: 'partiel', label: 'Partiel' }, { value: 'impaye', label: 'Impayé' }] },
    ],
  },
  'cahiers-de-texte': {
    title: 'Cahiers de texte', subtitle: 'Contenu des cours saisi par les professeurs.', path: '/cahiers-de-texte', singular: 'le cahier de texte', icon: 'file',
    create: true, edit: true, remove: true,
    columns: [
      { label: 'Cours', value: (r) => rel(r, 'cours', 'libelle') },
      { label: 'Classe', value: (r) => rel(r, 'classe') },
      { label: 'Professeur', value: (r) => (r.professeur ? nameOf(r.professeur) : '-') },
      { label: 'Entrées', value: (r) => r.entrees_count ?? r.entrees?.length ?? '-' },
      { label: 'Mis à jour', value: (r) => fmtDate(r.updated_at) },
    ],
    fields: [
      { key: 'cours_id', label: 'Cours', type: 'select', from: coursOpt, required: true },
      { key: 'classe_id', label: 'Classe', type: 'select', from: classeOpt },
      { key: 'professeur_id', label: 'Professeur', type: 'select', from: profOpt },
    ],
  },
  lecteurs: {
    title: 'Lecteurs biométriques', subtitle: "Appareils de lecture d'empreintes installés dans l'établissement.", path: '/lecteurs-biometriques', singular: 'le lecteur', icon: 'scan',
    create: true, edit: true, remove: true,
    columns: [
      { label: 'Lecteur', value: (r) => r.nom ?? r.libelle ?? `Lecteur #${r.id}` },
      { label: 'Emplacement', value: (r) => r.emplacement ?? r.localisation ?? '-' },
      { label: 'Adresse IP', value: (r) => r.adresse_ip ?? r.ip ?? '-' },
      { label: 'Numéro de série', value: (r) => r.numero_serie ?? '-' },
      { label: 'Statut', value: (r) => r.statut ?? (r.actif === false ? 'inactif' : 'actif'), kind: 'badge' },
    ],
    fields: [
      { key: 'nom', label: 'Nom du lecteur', required: true },
      { key: 'emplacement', label: 'Emplacement (porte, salle...)' },
      { key: 'adresse_ip', label: 'Adresse IP' },
      { key: 'numero_serie', label: 'Numéro de série' },
      { key: 'statut', label: 'Statut', type: 'select', options: [{ value: 'actif', label: 'Actif' }, { value: 'inactif', label: 'Inactif' }] },
    ],
  },
  'annees-academiques': {
    title: 'Années académiques', subtitle: 'Ouvrez, activez et clôturez les années scolaires.', path: '/annees-academiques', singular: "l'année académique", icon: 'calendar',
    create: true, edit: true, remove: true,
    columns: [
      { label: 'Année', value: (r) => r.libelle ?? r.nom },
      { label: 'Début', value: (r) => fmtDate(r.date_debut) },
      { label: 'Fin', value: (r) => fmtDate(r.date_fin) },
      { label: 'Statut', value: (r) => (isActive(r) ? 'en cours' : 'clôturée'), kind: 'badge' },
    ],
    fields: [
      { key: 'libelle', label: 'Libellé (ex. 2025-2026)', required: true },
      { key: 'date_debut', label: 'Date de début', type: 'date', required: true },
      { key: 'date_fin', label: 'Date de fin', type: 'date', required: true },
    ],
    actions: [
      { label: 'Activer', icon: 'play', tone: 'ok', post: (r) => `/annees-academiques/${r.id}/activer`, when: (r) => !isActive(r), success: 'Année activée' },
      { label: 'Clôturer', icon: 'lock', post: (r) => `/annees-academiques/${r.id}/cloturer`, when: (r) => isActive(r), confirm: 'Clôturer cette année académique ? Cette action est définitive.', success: 'Année clôturée' },
    ],
  },
};
