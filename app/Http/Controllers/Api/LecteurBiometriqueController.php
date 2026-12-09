<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LecteurBiometrique;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LecteurBiometriqueController extends Controller
{
    public function index(): JsonResponse
    {
        try {
            $lecteurs = LecteurBiometrique::all();
            return response()->json($lecteurs, 200);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function store(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'emplacement' => 'required|string|max:255',
                'etat'        => 'required|string|in:actif,inactif,maintenance',
                'modele'      => 'required|string|max:255',
            ]);

            $lecteur = LecteurBiometrique::create($validated);
            return response()->json($lecteur, 201);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function show(int $id): JsonResponse
    {
        try {
            $lecteur = LecteurBiometrique::findOrFail($id);
            return response()->json($lecteur, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Lecteur biométrique introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function update(Request $request, int $id): JsonResponse
    {
        try {
            $lecteur   = LecteurBiometrique::findOrFail($id);
            $validated = $request->validate([
                'emplacement' => 'sometimes|string|max:255',
                'etat'        => 'sometimes|string|in:actif,inactif,maintenance',
                'modele'      => 'sometimes|string|max:255',
            ]);
            $lecteur->update($validated);
            return response()->json($lecteur, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Lecteur biométrique introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function destroy(int $id): JsonResponse
    {
        try {
            $lecteur = LecteurBiometrique::findOrFail($id);
            $lecteur->delete();
            return response()->json(['message' => 'Lecteur biométrique supprimé.'], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Lecteur biométrique introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }
}
