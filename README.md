# BioPointage - Front-end Angular

Application web pour le système de pointage biométrique et la gestion d'établissement scolaire.
Trois espaces : **Administration**, **Professeur**, **Étudiant** (Angular 22, composants standalone, signals, Chart.js).

## Démarrage

```bash
npm install
# 1. Renseigner l'URL de l'API Laravel dans src/environments/environment.ts (apiUrl)
npm start            # http://localhost:4200
npm run build        # build de production dans dist/
```

Côté Laravel, autorisez l'origine du front dans `config/cors.php` (ex. `http://localhost:4200`).

## Fonctionnalités

- Connexion Sanctum (`/auth/login`, `/auth/me`, `/auth/logout`), jeton Bearer, redirection selon le rôle, gardes de routes.
- Thèmes : clair / sombre / automatique + 4 couleurs d'accent (menu palette dans la barre du haut).
- Sidebar repliable, responsive mobile.
- **Admin** : tableau de bord (Chart.js), rapports avec export CSV, années académiques (activer / clôturer), classes, cours,
  emplois du temps, séances (démarrer / terminer), cahiers de texte, professeurs, étudiants, pointages, absences,
  justifications (valider / refuser), paiements, lecteurs biométriques, notifications (envoi en masse).
- **Professeur** : tableau de bord (heures par semaine), emploi du temps, démarrage d'un cours (classe, cours, heure),
  validation de fin de cours par empreinte, présences de la classe, cahier de texte et historique, notifications.
- **Étudiant** : tableau de bord (assiduité), validation de présence depuis l'emploi du temps, emploi du temps,
  présences et justification d'absence (avec pièce jointe), paiements, notifications.

## Structure

```
src/app/
  core/       auth, intercepteur HTTP, gardes, thème, toasts, utilitaires
  layout/     shell (sidebar + topbar) et navigation par rôle (nav.config.ts)
  shared/     icônes, graphiques Chart.js, modales, composants UI
  features/   auth, admin, prof, etudiant, common
```

## Adapter au backend

Les écrans CRUD de l'admin sont pilotés par `src/app/features/admin/resources.config.ts` : colonnes, champs de formulaire
et actions (`/seances/{id}/demarrer`, `/justifications/{id}/valider`, ...). Si vos migrations utilisent d'autres noms de champs,
modifiez uniquement ce fichier.

Hypothèses sur les réponses de l'API (modifiables dans `core/auth.service.ts` et `core/api.service.ts`) :

- Les listes peuvent être un tableau, `{ data: [] }` ou une ressource paginée `{ data: { data: [] } }`.
- `POST /auth/login` renvoie `token` (ou `access_token`) et `user` avec un `role` (admin / professeur / etudiant).
  Pour un professeur ou un étudiant, le profil lié (`professeur` / `etudiant`, ou `professeur_id` / `etudiant_id`, `classe_id`)
  doit être présent dans `user` ou dans `/auth/me`.
- Les relations sont attendues chargées (`etudiant`, `classe`, `cours`, `professeur`, `seance`) ; sinon l'identifiant est affiché.
- Pointage étudiant / présence : `POST /pointages` avec `{ etudiant_id, seance_id, statut, mode }`.
- Fin de cours professeur : `POST /pointages/biometrique` puis `POST /seances/{id}/terminer`.
- Justification : `POST /justifications` en `multipart/form-data` (`absence_id`, `motif`, `fichier`).
- Notification en masse : `POST /notifications/envoyer-masse` avec `{ titre, message, cible, canal }`.
