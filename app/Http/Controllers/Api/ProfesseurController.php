<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProfesseurRequest;
use App\Models\Professeur;
use Illuminate\Http\JsonResponse;

class ProfesseurController extends Controller
{
    public function index(): JsonResponse
    {
        try {
            $professeurs = Professeur::with('utilisateur')->get();
            return response()->json($professeurs, 200);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function store(StoreProfesseurRequest $request): JsonResponse
    {
        try {
            // 1. Créer l'utilisateur parent
            $utilisateur = \App\Models\Utilisateur::create([
                'nom'       => $request->nom,
                'prenom'    => $request->prenom,
                'email'     => $request->email,
                'password'  => \Illuminate\Support\Facades\Hash::make($request->mot_de_passe),
                'telephone' => $request->telephone,
                'type'      => 'professeur',
            ]);

            // 2. Créer le professeur lié
            $professeur = Professeur::create([
                'utilisateur_id' => $utilisateur->id,
                'specialite'     => $request->specialite,
            ]);

            return response()->json($professeur->load('utilisateur'), 201);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function show(int $id): JsonResponse
    {
        try {
            $professeur = Professeur::with(['utilisateur', 'seances', 'cahiersDeTexte'])->findOrFail($id);
            return response()->json($professeur, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Professeur introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function update(StoreProfesseurRequest $request, int $id): JsonResponse
    {
        try {
            $professeur = Professeur::findOrFail($id);
            $professeur->update($request->validated());
            return response()->json($professeur, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Professeur introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function destroy(int $id): JsonResponse
    {
        try {
            $professeur = Professeur::findOrFail($id);
            $professeur->delete();
            return response()->json(['message' => 'Professeur supprimé.'], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Professeur introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }
}
