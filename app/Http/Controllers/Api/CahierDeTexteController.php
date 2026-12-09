<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreEntreeCahierRequest;
use App\Models\CahierDeTexte;
use App\Models\EntreeCahier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CahierDeTexteController extends Controller
{
    public function index(): JsonResponse
    {
        try {
            $cahiers = CahierDeTexte::with(['cours', 'professeur.utilisateur'])->get();
            return response()->json($cahiers, 200);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function store(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'annee_academique' => 'required|string|max:20',
                'cours_id'         => 'required|integer|exists:cours,id',
                'professeur_id'    => 'required|integer|exists:professeurs,id',
            ]);

            $cahier = CahierDeTexte::create($validated);
            return response()->json($cahier, 201);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function show(int $id): JsonResponse
    {
        try {
            $cahier = CahierDeTexte::with(['cours', 'professeur.utilisateur', 'entrees'])->findOrFail($id);
            return response()->json($cahier, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Cahier de texte introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function update(Request $request, int $id): JsonResponse
    {
        try {
            $cahier    = CahierDeTexte::findOrFail($id);
            $validated = $request->validate([
                'annee_academique' => 'sometimes|string|max:20',
                'cours_id'         => 'sometimes|integer|exists:cours,id',
                'professeur_id'    => 'sometimes|integer|exists:professeurs,id',
            ]);
            $cahier->update($validated);
            return response()->json($cahier, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Cahier de texte introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function destroy(int $id): JsonResponse
    {
        try {
            $cahier = CahierDeTexte::findOrFail($id);
            $cahier->delete();
            return response()->json(['message' => 'Cahier de texte supprimé.'], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Cahier de texte introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Lister les entrées d'un cahier de texte.
     */
    public function indexEntrees(int $id): JsonResponse
    {
        try {
            $cahier  = CahierDeTexte::findOrFail($id);
            $entrees = $cahier->entrees()->orderByDesc('date')->get();
            return response()->json($entrees, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Cahier de texte introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Ajouter une entrée au cahier de texte.
     */
    public function ajouterEntree(StoreEntreeCahierRequest $request, int $id): JsonResponse
    {
        try {
            $cahier = CahierDeTexte::findOrFail($id);
            $data   = array_merge($request->validated(), ['cahier_de_texte_id' => $cahier->id]);
            $entree = EntreeCahier::create($data);
            return response()->json($entree, 201);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Cahier de texte introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }
}
