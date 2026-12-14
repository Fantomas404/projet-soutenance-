import { coursName, dateOf, fmtDate, fmtDateTime, fmtMoney, fullName, hhmm } from '../../core/utils';

/**
 * Configuration des écrans de gestion (CRUD) de l'administration.
 * Les noms de champs suivent exactement les règles de validation du backend Laravel
 * (app/Http/Requests et contrôleurs) : gardez-les synchronisés.
 */
export type FieldType = 'text' | 'email' | 'password' | 'number' | 'date' | 'time' | 'datetime-local' | 'select' | 'textarea' | 'checkbox' | 'tel';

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
  /** Valeur initiale en modification (quand elle n'est pas directement row[key]) */
  value?: (r: any) => any;
  /** Nombre minimal de caractères */
  minLength?: number;
  /** Nombre maximal de caractères (champ téléphone) */
  maxLength?: number;
  placeholder?: string;
  /** Aide affichée sous le champ */
  hint?: string;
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
  /** Chemin appelé (POST par défaut) */
  post: (r: any) => string;
  /** Méthode HTTP, POST par défaut */
  method?: 'post' | 'put';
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
const emailOf = (r: any) => r?.utilisateur?.email ?? r?.email ?? '-';
const telOf = (r: any) => r?.utilisateur?.telephone ?? r?.telephone ?? '-';
/** Première classe d'un étudiant (relation many-to-many etudiant_classe). */
const classeOf = (r: any) => r?.classes?.[0];
const anneeOf = (r: any) => r?.annee_academique?.libelle ?? '-';
const isActive = (r: any) => /cours|actif|active/i.test(r?.statut ?? '');

const SEANCE_STATUTS: Record<string, string> = { planifiee: 'planifiée', en_cours: 'en cours', terminee: 'terminée' };
const PAIEMENT_STATUTS = [{ value: 'valide', label: 'Validé' }, { value: 'en_attente', label: 'En attente' }, { value: 'rejete', label: 'Rejeté' }];

const classeOpt = { path: '/classes', label: (r: any) => r.nom };
const profOpt = { path: '/professeurs', label: nameOf };
const etuOpt = { path: '/etudiants', label: (r: any) => `${nameOf(r)}${r.matricule ? ' (' + r.matricule + ')' : ''}` };
const coursOpt = { path: '/cours', label: coursName };
const anneeOpt = { path: '/annees-academiques', label: (r: any) => r.libelle ?? `${fmtDate(r.date_debut)} - ${fmtDate(r.date_fin)}` };
const emploiOpt = { path: '/emplois-du-temps', label: (r: any) => `Semaine ${r.semaine} - ${r.classe?.nom ?? 'classe #' + r.classe_id}` };
const seanceOpt = { path: '/seances', label: (r: any) => `${coursName(r.cours)} - ${fmtDate(r.date)} ${hhmm(r.heure_debut)}` };

const telField: Field = {
  key: 'telephone', label: 'Téléphone', type: 'tel', maxLength: 15, placeholder: 'Ex. 771234567', hint: 'Chiffres uniquement.',
};
const passwordField: Field = {
  key: 'password', label: 'Mot de passe', type: 'password', createOnly: true, required: true, minLength: 8, hint: '8 caractères minimum.',
};

export const RESOURCES: Record<string, Resource> = {
  classes: {
    title: 'Classes', subtitle: 'Organisez les classes et leurs effectifs.', path: '/classes', singular: 'la classe', icon: 'school',
    create: true, edit: true, remove: true,
    columns: [
      { label: 'Classe', value: (r) => r.nom },
      { label: 'Niveau', value: (r) => r.niveau ?? '-' },
      { label: 'Effectif', value: (r) => r.etudiants?.length ?? 0 },
      { label: 'Année', value: anneeOf },
    ],
    fields: [
      { key: 'nom', label: 'Nom de la classe', required: true, placeholder: 'Ex. L3GL' },
      { key: 'niveau', label: 'Niveau', required: true, placeholder: 'Ex. Licence 3' },
      { key: 'annee_academique_id', label: 'Année académique', type: 'select', from: anneeOpt },
    ],
  },
  cours: {
    title: 'Cours', subtitle: 'Catalogue des cours.', path: '/cours', singular: 'le cours', icon: 'book',
    create: true, edit: true, remove: true,
    columns: [
      { label: 'Cours', value: (r) => coursName(r) },
      { label: 'Classes', value: (r) => (r.classes?.length ? r.classes.map((c: any) => c.nom).join(', ') : '-') },
      { label: 'Volume horaire', value: (r) => (r.volume_horaire ? `${r.volume_horaire} h` : '-') },
      { label: 'Coefficient', value: (r) => r.coefficient ?? '-' },
    ],
    fields: [
      { key: 'intitule', label: 'Intitulé du cours', required: true },
      { key: 'volume_horaire', label: 'Volume horaire (heures)', type: 'number', required: true },
      { key: 'coefficient', label: 'Coefficient', type: 'number', required: true },
    ],
  },
  'emplois-du-temps': {
    title: 'Emplois du temps', subtitle: 'Planifiez les semaines de cours par classe.', path: '/emplois-du-temps', singular: "l'emploi du temps", icon: 'layers',
    create: true, edit: true, remove: true,
    columns: [
      { label: 'Semaine', value: (r) => `Semaine ${r.semaine}` },
      { label: 'Classe', value: (r) => r.classe?.nom ?? '-' },
      { label: 'Année', value: anneeOf },
      { label: 'Séances', value: (r) => r.seances_count ?? r.seances?.length ?? 0 },
    ],
    fields: [
      { key: 'semaine', label: 'Numéro de semaine (1 à 53)', type: 'number', required: true },
      { key: 'classe_id', label: 'Classe', type: 'select', from: classeOpt, required: true },
      { key: 'annee_academique_id', label: 'Année académique', type: 'select', from: anneeOpt },
    ],
  },
  seances: {
    title: 'Séances', subtitle: 'Toutes les séances de cours planifiées et réalisées.', path: '/seances', singular: 'la séance', icon: 'clock',
    create: true, edit: true, remove: true,
    columns: [
      { label: 'Cours', value: (r) => coursName(r.cours) },
      { label: 'Classe', value: (r) => r.emploi_du_temps?.classe?.nom ?? '-' },
      { label: 'Professeur', value: (r) => (r.professeur ? nameOf(r.professeur) : '-') },
      { label: 'Date', value: (r) => fmtDate(r.date) },
      { label: 'Horaire', value: (r) => `${hhmm(r.heure_debut)} - ${hhmm(r.heure_fin) || '...'}` },
      { label: 'Salle', value: (r) => r.salle ?? '-' },
      { label: 'Statut', value: (r) => SEANCE_STATUTS[r.statut] ?? r.statut ?? '-', kind: 'badge' },
    ],
    fields: [
      { key: 'cours_id', label: 'Cours', type: 'select', from: coursOpt, required: true },
      { key: 'emploi_du_temps_id', label: 'Emploi du temps (semaine et classe)', type: 'select', from: emploiOpt, required: true },
      { key: 'professeur_id', label: 'Professeur', type: 'select', from: profOpt, required: true },
      { key: 'date', label: 'Date', type: 'date', required: true },
      { key: 'heure_debut', label: 'Heure de début', type: 'time', required: true },
      { key: 'heure_fin', label: 'Heure de fin', type: 'time' },
      { key: 'salle', label: 'Salle' },
    ],
    actions: [
      { label: 'Démarrer', icon: 'play', tone: 'ok', post: (r) => `/seances/${r.id}/demarrer`, when: (r) => r.statut !== 'en_cours' && r.statut !== 'terminee', success: 'Séance démarrée' },
      { label: 'Terminer', icon: 'stop', post: (r) => `/seances/${r.id}/terminer`, when: (r) => r.statut === 'en_cours', confirm: 'Terminer cette séance ? Les étudiants non pointés seront marqués absents.', success: 'Séance terminée' },
    ],
  },
  professeurs: {
    title: 'Professeurs', subtitle: 'Gérez le corps enseignant.', path: '/professeurs', singular: 'le professeur', icon: 'user',
    create: true, edit: true, remove: true,
    columns: [
      { label: 'Professeur', value: (r) => nameOf(r), kind: 'user' },
      { label: 'E-mail', value: emailOf },
      { label: 'Téléphone', value: telOf },
      { label: 'Spécialité', value: (r) => r.specialite ?? '-' },
    ],
    fields: [
      { key: 'prenom', label: 'Prénom', required: true },
      { key: 'nom', label: 'Nom', required: true },
      { key: 'email', label: 'E-mail', type: 'email', required: true },
      telField,
      { key: 'specialite', label: 'Spécialité', required: true },
      passwordField,
    ],
  },
  etudiants: {
    title: 'Étudiants', subtitle: 'Inscriptions, classes et suivi individuel. Le matricule est attribué automatiquement.', path: '/etudiants', singular: "l'étudiant", icon: 'cap',
    create: true, edit: true, remove: true,
    columns: [
      { label: 'Étudiant', value: (r) => nameOf(r), kind: 'user' },
      { label: 'Matricule', value: (r) => r.matricule ?? '-' },
      { label: 'Classe', value: (r) => classeOf(r)?.nom ?? '-' },
      { label: 'E-mail', value: emailOf },
      { label: 'Téléphone', value: telOf },
    ],
    fields: [
      { key: 'prenom', label: 'Prénom', required: true },
      { key: 'nom', label: 'Nom', required: true },
      { key: 'email', label: 'E-mail', type: 'email', required: true },
      { key: 'date_naissance', label: 'Date de naissance', type: 'date', required: true },
      telField,
      { key: 'classe_id', label: 'Classe', type: 'select', from: classeOpt, value: (r) => classeOf(r)?.id },
      passwordField,
    ],
  },
  pointages: {
    title: 'Pointages', subtitle: 'Journal des pointages biométriques et manuels.', path: '/pointages', singular: 'le pointage', icon: 'fingerprint',
    create: true,
    columns: [
      { label: 'Étudiant', value: (r) => (r.etudiant ? nameOf(r.etudiant) : '-'), kind: 'user' },
      { label: 'Séance', value: (r) => (r.seance ? coursName(r.seance.cours) : '-') },
      { label: 'Date et heure', value: (r) => fmtDateTime(dateOf(r)) },
      { label: 'Type', value: (r) => (r.type === 'FIN_COURS' ? 'Fin de cours' : 'Début de cours') },
      { label: 'Statut', value: (r) => r.statut ?? '-', kind: 'badge' },
    ],
    fields: [
      { key: 'etudiant_id', label: 'Étudiant', type: 'select', from: etuOpt, required: true },
      { key: 'seance_id', label: 'Séance', type: 'select', from: seanceOpt, required: true },
      { key: 'type', label: 'Type', type: 'select', required: true, options: [{ value: 'DEBUT_COURS', label: 'Début de cours' }, { value: 'FIN_COURS', label: 'Fin de cours' }] },
      { key: 'statut', label: 'Statut', type: 'select', options: [{ value: 'present', label: 'Présent' }, { value: 'retard', label: 'En retard' }, { value: 'absent', label: 'Absent' }] },
    ],
  },
  absences: {
    title: 'Absences', subtitle: 'Suivi des absences et de leur justification.', path: '/absences', singular: "l'absence", icon: 'alert',
    edit: true, remove: true,
    columns: [
      { label: 'Étudiant', value: (r) => (r.etudiant ? nameOf(r.etudiant) : '-'), kind: 'user' },
      { label: 'Cours', value: (r) => coursName(r.seance?.cours) },
      { label: 'Date', value: (r) => fmtDate(dateOf(r)) },
      { label: 'Statut', value: (r) => (r.is_justifiee ? 'justifiée' : 'non justifiée'), kind: 'badge' },
    ],
    fields: [
      { key: 'motif', label: 'Motif', type: 'textarea', full: true },
      { key: 'is_justifiee', label: 'Absence justifiée', type: 'checkbox' },
    ],
    actions: [
      { label: 'Marquer justifiée', icon: 'check', tone: 'ok', method: 'put', post: (r) => `/absences/${r.id}`, body: () => ({ is_justifiee: true }), when: (r) => !r.is_justifiee, confirm: 'Marquer cette absence comme justifiée ?', success: 'Absence justifiée' },
    ],
  },
  justifications: {
    title: 'Justifications', subtitle: 'Examinez les justificatifs déposés pour les absences.', path: '/justifications', singular: 'la justification', icon: 'clipboard',
    remove: true,
    columns: [
      { label: 'Étudiant', value: (r) => (r.absence?.etudiant ? nameOf(r.absence.etudiant) : '-'), kind: 'user' },
      { label: 'Motif', value: (r) => r.motif ?? '-' },
      { label: 'Déposée le', value: (r) => fmtDate(r.date_depot ?? r.created_at) },
      { label: 'Statut', value: (r) => r.statut ?? 'en_attente', kind: 'badge' },
    ],
    fields: [],
    actions: [
      { label: 'Valider', icon: 'check', tone: 'ok', post: (r) => `/justifications/${r.id}/valider`, when: (r) => (r.statut ?? 'en_attente') === 'en_attente', success: 'Justification validée' },
      { label: 'Refuser', icon: 'x', tone: 'danger', post: (r) => `/justifications/${r.id}/refuser`, when: (r) => (r.statut ?? 'en_attente') === 'en_attente', confirm: 'Refuser cette justification ?', success: 'Justification refusée' },
    ],
  },
  paiements: {
    title: 'Paiements', subtitle: 'Scolarité et statut financier des étudiants.', path: '/paiements', singular: 'le paiement', icon: 'wallet',
    create: true, edit: true, remove: true,
    columns: [
      { label: 'Étudiant', value: (r) => (r.etudiant ? nameOf(r.etudiant) : '-'), kind: 'user' },
      { label: 'Montant', value: (r) => fmtMoney(r.montant) },
      { label: 'Mois', value: (r) => r.mois ?? '-' },
      { label: 'Date', value: (r) => fmtDate(r.date_paiement ?? r.created_at) },
      { label: 'Reçu', value: (r) => r.recu ?? '-' },
      { label: 'Statut', value: (r) => r.statut ?? '-', kind: 'badge' },
    ],
    fields: [
      { key: 'etudiant_id', label: 'Étudiant', type: 'select', from: etuOpt, required: true },
      { key: 'montant', label: 'Montant (FCFA)', type: 'number', required: true },
      { key: 'date_paiement', label: 'Date de paiement', type: 'date', required: true },
      { key: 'mois', label: 'Mois concerné', placeholder: 'Ex. Janvier 2026' },
      { key: 'recu', label: 'Numéro de reçu' },
      { key: 'statut', label: 'Statut', type: 'select', required: true, options: PAIEMENT_STATUTS },
    ],
  },
  'cahiers-de-texte': {
    title: 'Cahiers de texte', subtitle: 'Contenu des cours saisi par les professeurs.', path: '/cahiers-de-texte', singular: 'le cahier de texte', icon: 'file',
    create: true, edit: true, remove: true,
    columns: [
      { label: 'Cours', value: (r) => coursName(r.cours) },
      { label: 'Professeur', value: (r) => (r.professeur ? nameOf(r.professeur) : '-') },
      { label: 'Entrées', value: (r) => r.entrees_count ?? r.entrees?.length ?? 0 },
      { label: 'Mis à jour', value: (r) => fmtDate(r.updated_at) },
    ],
    fields: [
      { key: 'cours_id', label: 'Cours', type: 'select', from: coursOpt, required: true },
      { key: 'professeur_id', label: 'Professeur', type: 'select', from: profOpt, required: true },
    ],
  },
  lecteurs: {
    title: 'Lecteurs biométriques', subtitle: "Appareils de lecture d'empreintes installés dans l'établissement.", path: '/lecteurs-biometriques', singular: 'le lecteur', icon: 'scan',
    create: true, edit: true, remove: true,
    columns: [
      { label: 'Modèle', value: (r) => r.modele ?? `Lecteur #${r.id}` },
      { label: 'Emplacement', value: (r) => r.emplacement ?? '-' },
      { label: 'État', value: (r) => r.etat ?? '-', kind: 'badge' },
    ],
    fields: [
      { key: 'modele', label: 'Modèle', required: true },
      { key: 'emplacement', label: 'Emplacement (porte, salle...)', required: true },
      { key: 'etat', label: 'État', type: 'select', required: true, options: [{ value: 'actif', label: 'Actif' }, { value: 'inactif', label: 'Inactif' }, { value: 'maintenance', label: 'En maintenance' }] },
    ],
  },
  'annees-academiques': {
    title: 'Années académiques', subtitle: 'Ouvrez, activez et clôturez les années scolaires.', path: '/annees-academiques', singular: "l'année académique", icon: 'calendar',
    create: true, edit: true, remove: true,
    columns: [
      { label: 'Année', value: (r) => r.libelle },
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
