# 🎓 Système de Pointage Biométrique — API Backend

Backend **Laravel 12** + **PostgreSQL** pour la gestion du pointage biométrique à l'ISI.

---

## 📋 Prérequis

| Outil | Version minimale |
|---|---|
| PHP | 8.2+ |
| Composer | 2.x |
| PostgreSQL | 14+ |
| Laravel | 12.x |

---

## ⚡ Installation

### 1. Cloner et installer les dépendances
```bash
git clone <repo-url> pointage-biometrique-api
cd pointage-biometrique-api
composer install
```

### 2. Configurer l'environnement
```bash
cp .env.example .env
php artisan key:generate
```

Editer `.env` et renseigner les identifiants PostgreSQL :
```env
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=pointage_biometrique
DB_USERNAME=postgres
DB_PASSWORD=votre_mot_de_passe
```

### 3. Créer la base de données PostgreSQL
```sql
CREATE DATABASE pointage_biometrique;
```

### 4. Exécuter les migrations
```bash
php artisan migrate
```

### 5. Peupler la base avec les données de test
```bash
php artisan db:seed
```
> **Comptes créés :**
> - Admin : `admin@isi.sn` / `password`
> - Profs : `mndiaye@isi.sn`, `ffall@isi.sn`, `osarr@isi.sn` / `password`
> - 20 Étudiants : `prenom.nomN@isi.sn` / `password`

### 6. Lancer le serveur
```bash
php artisan serve
# Disponible sur http://localhost:8000
```

---

## 🗂️ Structure du projet

```
app/
├── Enums/
│   └── TypePointage.php              # Enum : DEBUT_COURS / FIN_COURS
├── Http/
│   ├── Controllers/Api/              # 14 controllers REST
│   ├── Middleware/
│   │   └── RoleMiddleware.php        # Contrôle des rôles
│   ├── Requests/                     # 11 Form Requests de validation
│   └── Resources/                   # 8 API Resources JSON
├── Models/                          # 16 modèles Eloquent
database/
├── migrations/                      # 19 migrations PostgreSQL
└── seeders/
    └── DatabaseSeeder.php
routes/
└── api.php                          # Toutes les routes API
```

---

## 🔗 Relations entre entités

```
Utilisateur (type: etudiant|professeur|administrateur)
│
├─── Etudiant ──────────► Classe (N:N via etudiant_classe)
│         │               └── Cours (N:N via classe_cours)
│         │                   └── EmploiDuTemps ──► Seance
│         │
│         ├──────────────► Pointage ◄── Seance
│         ├──────────────► Absence  ──► Justification
│         └──────────────► Paiement
│
├─── Professeur ─────────► Seance
│         └──────────────► CahierDeTexte ──► EntreeCahier
│
└─── Administrateur (gestion globale)

Utilisateur ─────────────► Notification
LecteurBiometrique (capture empreinte biométrique)
```

---

## 📡 Routes API complètes

Toutes les routes (sauf `/api/auth/login`) requièrent :
```
Authorization: Bearer {token}
```

### Authentification
| Méthode | URL | Description |
|---|---|---|
| POST | `/api/auth/login` | Connexion → retourne token |
| POST | `/api/auth/logout` | Déconnexion |
| GET | `/api/auth/me` | Utilisateur connecté |

### Classes
| Méthode | URL | Description |
|---|---|---|
| GET/POST | `/api/classes` | Liste / Créer |
| GET/PUT/DELETE | `/api/classes/{id}` | Détail / Modifier / Supprimer |
| POST | `/api/classes/{id}/etudiants` | Affecter étudiant |
| DELETE | `/api/classes/{id}/etudiants/{etudiantId}` | Retirer étudiant |

### Cours
| Méthode | URL | Description |
|---|---|---|
| GET/POST | `/api/cours` | Liste / Créer |
| GET/PUT/DELETE | `/api/cours/{id}` | Détail / Modifier / Supprimer |

### Emplois du temps
| Méthode | URL | Description |
|---|---|---|
| GET/POST | `/api/emplois-du-temps` | Liste / Créer |
| GET/PUT/DELETE | `/api/emplois-du-temps/{id}` | CRUD |
| POST | `/api/emplois-du-temps/{id}/seances` | Ajouter une séance |

### Séances
| Méthode | URL | Description |
|---|---|---|
| GET/POST | `/api/seances` | Liste / Créer |
| GET/PUT/DELETE | `/api/seances/{id}` | CRUD |
| POST | `/api/seances/{id}/demarrer` | Démarrer (statut → en_cours) |
| POST | `/api/seances/{id}/terminer` | Terminer + absences automatiques |

### Étudiants
| Méthode | URL | Description |
|---|---|---|
| GET/POST | `/api/etudiants` | Liste / Créer |
| GET/PUT/DELETE | `/api/etudiants/{id}` | CRUD |
| GET | `/api/etudiants/{id}/absences` | Absences de l'étudiant |
| GET | `/api/etudiants/{id}/paiements` | Paiements |
| GET | `/api/etudiants/{id}/pointages` | Pointages |

### Professeurs
| Méthode | URL | Description |
|---|---|---|
| GET/POST | `/api/professeurs` | Liste / Créer |
| GET/PUT/DELETE | `/api/professeurs/{id}` | CRUD |

### Pointages
| Méthode | URL | Description |
|---|---|---|
| GET/POST | `/api/pointages` | Liste / Créer manuel |
| GET | `/api/pointages/{id}` | Détail |
| POST | `/api/pointages/biometrique` | Via empreinte biométrique |

### Absences
| Méthode | URL | Description |
|---|---|---|
| GET | `/api/absences` | Liste |
| GET/PUT/DELETE | `/api/absences/{id}` | Détail / Modifier / Supprimer |
| POST | `/api/absences/{id}/justifier` | Soumettre justification |

### Justifications
| Méthode | URL | Description |
|---|---|---|
| GET/POST | `/api/justifications` | Liste / Créer |
| GET/PUT/DELETE | `/api/justifications/{id}` | CRUD |
| POST | `/api/justifications/{id}/valider` | Valider |
| POST | `/api/justifications/{id}/refuser` | Refuser |

### Paiements
| Méthode | URL | Description |
|---|---|---|
| GET/POST | `/api/paiements` | Liste / Créer |
| GET/PUT/DELETE | `/api/paiements/{id}` | CRUD |

### Cahiers de texte
| Méthode | URL | Description |
|---|---|---|
| GET/POST | `/api/cahiers-de-texte` | Liste / Créer |
| GET/PUT/DELETE | `/api/cahiers-de-texte/{id}` | CRUD |
| GET/POST | `/api/cahiers-de-texte/{id}/entrees` | Entrées |

### Lecteurs Biométriques
| Méthode | URL | Description |
|---|---|---|
| GET/POST | `/api/lecteurs-biometriques` | Liste / Créer |
| GET/PUT/DELETE | `/api/lecteurs-biometriques/{id}` | CRUD |

### Notifications
| Méthode | URL | Description |
|---|---|---|
| GET/POST | `/api/notifications` | Liste / Créer |
| POST | `/api/notifications/envoyer-masse` | Envoi groupé |
| PUT | `/api/notifications/{id}/lire` | Marquer lue |

---

## 🏗️ Architecture

```
Client (Frontend / Mobile)
        │  HTTP + Bearer Token
        ▼
   routes/api.php
        │
   RoleMiddleware + auth:sanctum
        │
   Controllers/Api/
        │
   Eloquent Models
        │
   PostgreSQL Database
```

---

## 🔑 Rôles

| Rôle | Accès |
|---|---|
| `administrateur` | Accès complet |
| `professeur` | Séances, Pointages, CahierDeTexte de ses cours |
| `etudiant` | Consultation emploi du temps, absences, paiements |

---

## 🧪 Test rapide avec curl

```bash
# 1. Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@isi.sn","password":"password"}'

# 2. Lister les étudiants
curl http://localhost:8000/api/etudiants \
  -H "Authorization: Bearer VOTRE_TOKEN"

# 3. Démarrer une séance
curl -X POST http://localhost:8000/api/seances/1/demarrer \
  -H "Authorization: Bearer VOTRE_TOKEN"
```

---

## 📦 Commandes utiles

```bash
php artisan migrate:fresh --seed   # Réinitialiser la base
php artisan config:clear           # Vider le cache
php artisan route:list             # Voir toutes les routes
php artisan test                   # Lancer les tests
```

---

*Développé dans le cadre du mémoire de L3 Génie Logiciel — ISI Dakar, 2026-2027*
