<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreJustificationRequest;
use App\Models\Justification;
use Illuminate\Http\JsonResponse;

class JustificationController extends Controller
{
    public function index(): JsonResponse
    {
        try {
            $justifications = Justification::with(['absence.etudiant.utilisateur'])->get();
            return response()->json($justifications, 200);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function store(StoreJustificationRequest $request): JsonResponse
    {
        try {
            $justification = Justification::create($request->validated());
            return response()->json($justification, 201);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function show(int $id): JsonResponse
    {
        try {
            $justification = Justification::with(['absence.etudiant.utilisateur', 'absence.seance.cours'])->findOrFail($id);
            return response()->json($justification, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Justification introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function update(StoreJustificationRequest $request, int $id): JsonResponse
    {
        try {
            $justification = Justification::findOrFail($id);
            $justification->update($request->validated());
            return response()->json($justification, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Justification introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function destroy(int $id): JsonResponse
    {
        try {
            $justification = Justification::findOrFail($id);
            $justification->delete();
            return response()->json(['message' => 'Justification supprimée.'], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Justification introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Valider une justification — statut = 'validee'.
     */
    public function valider(int $id): JsonResponse
    {
        try {
            $justification = Justification::with('absence')->findOrFail($id);

            if ($justification->statut === 'validee') {
                return response()->json(['message' => 'Justification déjà validée.'], 409);
            }

            $justification->update(['statut' => 'validee']);

            // Mettre à jour l'absence associée
            if ($justification->absence) {
                $justification->absence->update(['is_justifiee' => true]);
            }

            return response()->json(['message' => 'Justification validée.', 'justification' => $justification], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Justification introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Refuser une justification — statut = 'refusee'.
     */
    public function refuser(int $id): JsonResponse
    {
        try {
            $justification = Justification::findOrFail($id);

            if ($justification->statut === 'refusee') {
                return response()->json(['message' => 'Justification déjà refusée.'], 409);
            }

            $justification->update(['statut' => 'refusee']);

            return response()->json(['message' => 'Justification refusée.', 'justification' => $justification], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Justification introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }
}
