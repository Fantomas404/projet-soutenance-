<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreClasseRequest;
use App\Models\Classe;
use App\Models\Etudiant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ClasseController extends Controller
{
    public function index(): JsonResponse
    {
        try {
            $classes = Classe::with(['etudiants.utilisateur', 'cours', 'anneeAcademique'])->get();
            return response()->json($classes, 200);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function store(StoreClasseRequest $request): JsonResponse
    {
        try {
            $classe = Classe::create($request->validated());
            return response()->json($classe, 201);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function show(int $id): JsonResponse
    {
        try {
            $classe = Classe::with(['etudiants.utilisateur', 'cours', 'emploisDuTemps', 'anneeAcademique'])->findOrFail($id);
            return response()->json($classe, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Classe introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function update(StoreClasseRequest $request, int $id): JsonResponse
    {
        try {
            $classe = Classe::findOrFail($id);
            $classe->update($request->validated());
            return response()->json($classe, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Classe introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function destroy(int $id): JsonResponse
    {
        try {
            $classe = Classe::findOrFail($id);
            $classe->delete();
            return response()->json(['message' => 'Classe supprimée.'], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Classe introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Affecter un étudiant à une classe.
     */
    public function affecterEtudiant(Request $request, int $id): JsonResponse
    {
        try {
            $classe   = Classe::findOrFail($id);
            $validated = $request->validate(['etudiant_id' => 'required|integer|exists:etudiants,id']);
            $etudiant = Etudiant::findOrFail($validated['etudiant_id']);

            if ($classe->etudiants()->where('etudiant_id', $etudiant->id)->exists()) {
                return response()->json(['message' => 'Étudiant déjà affecté à cette classe.'], 409);
            }

            $classe->etudiants()->attach($etudiant->id);

            return response()->json(['message' => 'Étudiant affecté avec succès.'], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Ressource introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Retirer un étudiant d'une classe.
     */
    public function retirerEtudiant(int $id, int $etudiantId): JsonResponse
    {
        try {
            $classe   = Classe::findOrFail($id);
            $etudiant = Etudiant::findOrFail($etudiantId);

            $classe->etudiants()->detach($etudiant->id);

            return response()->json(['message' => 'Étudiant retiré avec succès.'], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Ressource introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }
}
