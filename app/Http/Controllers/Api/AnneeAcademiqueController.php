<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreAnneeAcademiqueRequest;
use App\Models\AnneeAcademique;
use Illuminate\Http\JsonResponse;

class AnneeAcademiqueController extends Controller
{
    /**
     * Lister toutes les années académiques.
     */
    public function index(): JsonResponse
    {
        try {
            $annees = AnneeAcademique::withCount(['classes', 'emploisDuTemps'])
                                     ->orderByDesc('date_debut')
                                     ->get();
            return response()->json($annees, 200);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Créer une nouvelle année académique.
     */
    public function store(StoreAnneeAcademiqueRequest $request): JsonResponse
    {
        try {
            $annee = AnneeAcademique::create($request->validated());
            return response()->json($annee, 201);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Afficher le détail d'une année académique.
     */
    public function show(int $id): JsonResponse
    {
        try {
            $annee = AnneeAcademique::withCount(['classes', 'emploisDuTemps'])
                                    ->with(['classes', 'emploisDuTemps.classe'])
                                    ->findOrFail($id);
            return response()->json($annee, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException) {
            return response()->json(['message' => 'Année académique introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Modifier une année académique.
     */
    public function update(StoreAnneeAcademiqueRequest $request, int $id): JsonResponse
    {
        try {
            $annee = AnneeAcademique::findOrFail($id);
            $annee->update($request->validated());
            return response()->json($annee, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException) {
            return response()->json(['message' => 'Année académique introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Supprimer une année académique.
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            $annee = AnneeAcademique::findOrFail($id);
            $annee->delete();
            return response()->json(['message' => 'Année académique supprimée.'], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException) {
            return response()->json(['message' => 'Année académique introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Activer une année académique (statut → EN_COURS).
     * Désactive automatiquement toutes les autres.
     */
    public function activer(int $id): JsonResponse
    {
        try {
            $annee = AnneeAcademique::findOrFail($id);

            if ($annee->estEnCours()) {
                return response()->json(['message' => 'Cette année académique est déjà en cours.'], 409);
            }

            $annee->activer();

            return response()->json([
                'message' => 'Année académique activée avec succès.',
                'annee'   => $annee->fresh(),
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException) {
            return response()->json(['message' => 'Année académique introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Clôturer une année académique (statut → TERMINEE).
     */
    public function cloturer(int $id): JsonResponse
    {
        try {
            $annee = AnneeAcademique::findOrFail($id);

            if (!$annee->estEnCours()) {
                return response()->json(['message' => 'Cette année académique est déjà terminée.'], 409);
            }

            $annee->cloturer();

            return response()->json([
                'message' => 'Année académique clôturée.',
                'annee'   => $annee->fresh(),
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException) {
            return response()->json(['message' => 'Année académique introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Retourner l'année académique en cours.
     */
    public function enCours(): JsonResponse
    {
        try {
            $annee = AnneeAcademique::enCours();

            if (!$annee) {
                return response()->json(['message' => 'Aucune année académique en cours.'], 404);
            }

            return response()->json($annee->load(['classes', 'emploisDuTemps.classe']), 200);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }
}
