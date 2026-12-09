<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePaiementRequest;
use App\Models\Paiement;
use Illuminate\Http\JsonResponse;

class PaiementController extends Controller
{
    public function index(): JsonResponse
    {
        try {
            $paiements = Paiement::with('etudiant.utilisateur')->orderByDesc('date_paiement')->get();
            return response()->json($paiements, 200);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function store(StorePaiementRequest $request): JsonResponse
    {
        try {
            $paiement = Paiement::create($request->validated());
            return response()->json($paiement->load('etudiant.utilisateur'), 201);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function show(int $id): JsonResponse
    {
        try {
            $paiement = Paiement::with('etudiant.utilisateur')->findOrFail($id);
            return response()->json($paiement, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Paiement introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function update(StorePaiementRequest $request, int $id): JsonResponse
    {
        try {
            $paiement = Paiement::findOrFail($id);
            $paiement->update($request->validated());
            return response()->json($paiement, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Paiement introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function destroy(int $id): JsonResponse
    {
        try {
            $paiement = Paiement::findOrFail($id);
            $paiement->delete();
            return response()->json(['message' => 'Paiement supprimé.'], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Paiement introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }
}
