<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSeanceRequest;
use App\Models\Seance;
use App\Models\Absence;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Carbon;

class SeanceController extends Controller
{
    public function index(): JsonResponse
    {
        try {
            $seances = Seance::with(['cours', 'professeur', 'emploiDuTemps'])->get();
            return response()->json($seances, 200);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function store(StoreSeanceRequest $request): JsonResponse
    {
        try {
            $seance = Seance::create($request->validated());
            return response()->json($seance, 201);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function show(int $id): JsonResponse
    {
        try {
            $seance = Seance::with(['cours', 'professeur', 'emploiDuTemps', 'pointages'])->findOrFail($id);
            return response()->json($seance, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Séance introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function update(StoreSeanceRequest $request, int $id): JsonResponse
    {
        try {
            $seance = Seance::findOrFail($id);
            $seance->update($request->validated());
            return response()->json($seance, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Séance introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function destroy(int $id): JsonResponse
    {
        try {
            $seance = Seance::findOrFail($id);
            $seance->delete();
            return response()->json(['message' => 'Séance supprimée.'], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Séance introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Démarrer une séance — passe le statut à 'en_cours'.
     */
    public function demarrer(int $id): JsonResponse
    {
        try {
            $seance = Seance::findOrFail($id);

            if ($seance->statut === 'en_cours') {
                return response()->json(['message' => 'La séance est déjà en cours.'], 409);
            }

            $seance->update(['statut' => 'en_cours']);

            return response()->json(['message' => 'Séance démarrée.', 'seance' => $seance], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Séance introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Terminer une séance — passe le statut à 'terminee'.
     * Crée automatiquement les absences pour les étudiants non pointés.
     */
    public function terminer(int $id): JsonResponse
    {
        try {
            $seance = Seance::with([
                'emploiDuTemps.classe.etudiants',
                'pointages',
            ])->findOrFail($id);

            if ($seance->statut === 'terminee') {
                return response()->json(['message' => 'La séance est déjà terminée.'], 409);
            }

            $seance->update(['statut' => 'terminee']);

            // Récupérer les IDs des étudiants qui ont pointé
            $etudiantsPointesIds = $seance->pointages->pluck('etudiant_id')->unique()->toArray();

            // Récupérer tous les étudiants de la classe associée
            $classe    = $seance->emploiDuTemps->classe ?? null;
            $etudiants = $classe ? $classe->etudiants : collect();

            $absencesCreees = [];
            foreach ($etudiants as $etudiant) {
                if (!in_array($etudiant->id, $etudiantsPointesIds)) {
                    $absence = Absence::create([
                        'etudiant_id' => $etudiant->id,
                        'seance_id'   => $seance->id,
                        'date'        => Carbon::parse($seance->date)->toDateString(),
                        'motif'       => null,
                        'is_justifiee' => false,
                    ]);
                    $absencesCreees[] = $absence;
                }
            }

            return response()->json([
                'message'         => 'Séance terminée.',
                'seance'          => $seance,
                'absences_creees' => count($absencesCreees),
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Séance introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }
}
