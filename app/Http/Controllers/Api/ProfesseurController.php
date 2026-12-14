<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProfesseurRequest;
use App\Models\Professeur;
use App\Models\Utilisateur;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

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
            $professeur = DB::transaction(function () use ($request) {
                // 1. Créer l'utilisateur parent
                $utilisateur = Utilisateur::create([
                    'nom'       => $request->nom,
                    'prenom'    => $request->prenom,
                    'email'     => $request->email,
                    'password'  => Hash::make($request->mot_de_passe ?? $request->password),
                    'telephone' => $request->telephone,
                    'type'      => 'professeur',
                ]);

                // 2. Créer le professeur lié
                return Professeur::create([
                    'utilisateur_id' => $utilisateur->id,
                    'specialite'     => $request->specialite,
                ]);
            });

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
            $professeur = Professeur::with('utilisateur')->findOrFail($id);

            DB::transaction(function () use ($request, $professeur) {
                // Champs portés par l'utilisateur
                $infos = $request->only(['nom', 'prenom', 'email', 'telephone']);
                $mdp   = $request->mot_de_passe ?? $request->password;
                if ($mdp) {
                    $infos['password'] = Hash::make($mdp);
                }
                $professeur->utilisateur->update($infos);

                // Champs propres au professeur
                if ($request->has('specialite')) {
                    $professeur->update(['specialite' => $request->specialite]);
                }
            });

            return response()->json($professeur->fresh('utilisateur'), 200);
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
            // Supprimer l'utilisateur supprime aussi le professeur (cascade) : pas de compte orphelin
            $professeur->utilisateur ? $professeur->utilisateur->delete() : $professeur->delete();
            return response()->json(['message' => 'Professeur supprimé.'], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Professeur introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }
}
