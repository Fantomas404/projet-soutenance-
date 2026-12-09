<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AnneeAcademiqueController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ClasseController;
use App\Http\Controllers\Api\CoursController;
use App\Http\Controllers\Api\EmploiDuTempsController;
use App\Http\Controllers\Api\SeanceController;
use App\Http\Controllers\Api\EtudiantController;
use App\Http\Controllers\Api\ProfesseurController;
use App\Http\Controllers\Api\PointageController;
use App\Http\Controllers\Api\AbsenceController;
use App\Http\Controllers\Api\JustificationController;
use App\Http\Controllers\Api\PaiementController;
use App\Http\Controllers\Api\CahierDeTexteController;
use App\Http\Controllers\Api\LecteurBiometriqueController;
use App\Http\Controllers\Api\NotificationController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Auth routes (publiques)
Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
    });
});

// Routes protégées par Sanctum
Route::middleware('auth:sanctum')->group(function () {

    // Classes
    Route::get('/classes', [ClasseController::class, 'index']);
    Route::post('/classes', [ClasseController::class, 'store']);
    Route::get('/classes/{id}', [ClasseController::class, 'show']);
    Route::put('/classes/{id}', [ClasseController::class, 'update']);
    Route::delete('/classes/{id}', [ClasseController::class, 'destroy']);
    Route::post('/classes/{id}/etudiants', [ClasseController::class, 'affecterEtudiant']);
    Route::delete('/classes/{id}/etudiants/{etudiantId}', [ClasseController::class, 'retirerEtudiant']);

    // Cours
    Route::get('/cours', [CoursController::class, 'index']);
    Route::post('/cours', [CoursController::class, 'store']);
    Route::get('/cours/{id}', [CoursController::class, 'show']);
    Route::put('/cours/{id}', [CoursController::class, 'update']);
    Route::delete('/cours/{id}', [CoursController::class, 'destroy']);

    // Emplois du temps
    Route::get('/emplois-du-temps', [EmploiDuTempsController::class, 'index']);
    Route::post('/emplois-du-temps', [EmploiDuTempsController::class, 'store']);
    Route::get('/emplois-du-temps/{id}', [EmploiDuTempsController::class, 'show']);
    Route::put('/emplois-du-temps/{id}', [EmploiDuTempsController::class, 'update']);
    Route::delete('/emplois-du-temps/{id}', [EmploiDuTempsController::class, 'destroy']);
    Route::post('/emplois-du-temps/{id}/seances', [EmploiDuTempsController::class, 'ajouterSeance']);

    // Séances
    Route::get('/seances', [SeanceController::class, 'index']);
    Route::post('/seances', [SeanceController::class, 'store']);
    Route::get('/seances/{id}', [SeanceController::class, 'show']);
    Route::put('/seances/{id}', [SeanceController::class, 'update']);
    Route::delete('/seances/{id}', [SeanceController::class, 'destroy']);
    Route::post('/seances/{id}/demarrer', [SeanceController::class, 'demarrer']);
    Route::post('/seances/{id}/terminer', [SeanceController::class, 'terminer']);

    // Étudiants
    Route::get('/etudiants', [EtudiantController::class, 'index']);
    Route::post('/etudiants', [EtudiantController::class, 'store']);
    Route::get('/etudiants/{id}', [EtudiantController::class, 'show']);
    Route::put('/etudiants/{id}', [EtudiantController::class, 'update']);
    Route::delete('/etudiants/{id}', [EtudiantController::class, 'destroy']);
    Route::get('/etudiants/{id}/absences', [EtudiantController::class, 'absences']);
    Route::get('/etudiants/{id}/paiements', [EtudiantController::class, 'paiements']);
    Route::get('/etudiants/{id}/pointages', [EtudiantController::class, 'pointages']);

    // Professeurs
    Route::get('/professeurs', [ProfesseurController::class, 'index']);
    Route::post('/professeurs', [ProfesseurController::class, 'store']);
    Route::get('/professeurs/{id}', [ProfesseurController::class, 'show']);
    Route::put('/professeurs/{id}', [ProfesseurController::class, 'update']);
    Route::delete('/professeurs/{id}', [ProfesseurController::class, 'destroy']);

    // Pointages
    Route::get('/pointages', [PointageController::class, 'index']);
    Route::post('/pointages', [PointageController::class, 'store']);
    Route::get('/pointages/{id}', [PointageController::class, 'show']);
    Route::post('/pointages/biometrique', [PointageController::class, 'enregistrementBiometrique']);

    // Absences
    Route::get('/absences', [AbsenceController::class, 'index']);
    Route::get('/absences/{id}', [AbsenceController::class, 'show']);
    Route::put('/absences/{id}', [AbsenceController::class, 'update']);
    Route::delete('/absences/{id}', [AbsenceController::class, 'destroy']);
    Route::post('/absences/{id}/justifier', [AbsenceController::class, 'justifier']);

    // Justifications
    Route::get('/justifications', [JustificationController::class, 'index']);
    Route::post('/justifications', [JustificationController::class, 'store']);
    Route::get('/justifications/{id}', [JustificationController::class, 'show']);
    Route::put('/justifications/{id}', [JustificationController::class, 'update']);
    Route::delete('/justifications/{id}', [JustificationController::class, 'destroy']);
    Route::post('/justifications/{id}/valider', [JustificationController::class, 'valider']);
    Route::post('/justifications/{id}/refuser', [JustificationController::class, 'refuser']);

    // Paiements
    Route::get('/paiements', [PaiementController::class, 'index']);
    Route::post('/paiements', [PaiementController::class, 'store']);
    Route::get('/paiements/{id}', [PaiementController::class, 'show']);
    Route::put('/paiements/{id}', [PaiementController::class, 'update']);
    Route::delete('/paiements/{id}', [PaiementController::class, 'destroy']);

    // Cahiers de texte
    Route::get('/cahiers-de-texte', [CahierDeTexteController::class, 'index']);
    Route::post('/cahiers-de-texte', [CahierDeTexteController::class, 'store']);
    Route::get('/cahiers-de-texte/{id}', [CahierDeTexteController::class, 'show']);
    Route::put('/cahiers-de-texte/{id}', [CahierDeTexteController::class, 'update']);
    Route::delete('/cahiers-de-texte/{id}', [CahierDeTexteController::class, 'destroy']);
    Route::get('/cahiers-de-texte/{id}/entrees', [CahierDeTexteController::class, 'indexEntrees']);
    Route::post('/cahiers-de-texte/{id}/entrees', [CahierDeTexteController::class, 'ajouterEntree']);

    // Lecteurs biométriques
    Route::get('/lecteurs-biometriques', [LecteurBiometriqueController::class, 'index']);
    Route::post('/lecteurs-biometriques', [LecteurBiometriqueController::class, 'store']);
    Route::get('/lecteurs-biometriques/{id}', [LecteurBiometriqueController::class, 'show']);
    Route::put('/lecteurs-biometriques/{id}', [LecteurBiometriqueController::class, 'update']);
    Route::delete('/lecteurs-biometriques/{id}', [LecteurBiometriqueController::class, 'destroy']);

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::post('/notifications', [NotificationController::class, 'store']);
    Route::post('/notifications/envoyer-masse', [NotificationController::class, 'envoyerMasse']);
    Route::put('/notifications/{id}/lire', [NotificationController::class, 'lire']);

    // ── Années académiques ────────────────────────────────────────────────────
    Route::get('/annees-academiques',                   [AnneeAcademiqueController::class, 'index']);
    Route::post('/annees-academiques',                  [AnneeAcademiqueController::class, 'store']);
    Route::get('/annees-academiques/en-cours',          [AnneeAcademiqueController::class, 'enCours']);
    Route::get('/annees-academiques/{id}',              [AnneeAcademiqueController::class, 'show']);
    Route::put('/annees-academiques/{id}',              [AnneeAcademiqueController::class, 'update']);
    Route::delete('/annees-academiques/{id}',           [AnneeAcademiqueController::class, 'destroy']);
    Route::post('/annees-academiques/{id}/activer',     [AnneeAcademiqueController::class, 'activer']);
    Route::post('/annees-academiques/{id}/cloturer',    [AnneeAcademiqueController::class, 'cloturer']);
});
