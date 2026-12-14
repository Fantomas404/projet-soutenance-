<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSeanceRequest;
use App\Models\EmploiDuTemps;
use App\Models\Seance;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EmploiDuTempsController extends Controller
{
    public function index(): JsonResponse
    {
        try {
            $emplois = EmploiDuTemps::with(['classe', 'anneeAcademique'])->withCount('seances')->get();
            return response()->json($emplois, 200);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function store(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'semaine'          => 'required|integer|min:1|max:53',
                'annee_academique_id' => 'nullable|integer|exists:annees_academiques,id',
                'classe_id'        => 'required|integer|exists:classes,id',
            ]);

            $emploi = EmploiDuTemps::create($validated);
            return response()->json($emploi, 201);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function show(int $id): JsonResponse
    {
        try {
            $emploi = EmploiDuTemps::with(['classe', 'seances.cours', 'seances.professeur.utilisateur', 'anneeAcademique'])->findOrFail($id);
            return response()->json($emploi, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Emploi du temps introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function update(Request $request, int $id): JsonResponse
    {
        try {
            $emploi    = EmploiDuTemps::findOrFail($id);
            $validated = $request->validate([
                'semaine'          => 'sometimes|integer|min:1|max:53',
                'annee_academique_id' => 'sometimes|nullable|integer|exists:annees_academiques,id',
                'classe_id'        => 'sometimes|integer|exists:classes,id',
            ]);
            $emploi->update($validated);
            return response()->json($emploi, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Emploi du temps introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function destroy(int $id): JsonResponse
    {
        try {
            $emploi = EmploiDuTemps::findOrFail($id);
            $emploi->delete();
            return response()->json(['message' => 'Emploi du temps supprimé.'], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Emploi du temps introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Ajouter une séance à l'emploi du temps.
     */
    public function ajouterSeance(StoreSeanceRequest $request, int $id): JsonResponse
    {
        try {
            $emploi = EmploiDuTemps::findOrFail($id);

            $data = array_merge($request->validated(), ['emploi_du_temps_id' => $emploi->id]);
            $seance = Seance::create($data);

            return response()->json($seance, 201);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Emploi du temps introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }
}
