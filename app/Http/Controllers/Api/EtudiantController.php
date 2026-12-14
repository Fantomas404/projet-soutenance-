<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreEtudiantRequest;
use App\Models\Etudiant;
use Illuminate\Http\JsonResponse;

class EtudiantController extends Controller
{
    public function index(): JsonResponse
    {
        try {
            $etudiants = Etudiant::with(['utilisateur', 'classes'])->get();
            return response()->json($etudiants, 200);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function store(StoreEtudiantRequest $request): JsonResponse
    {
        try {
            $etudiant = \Illuminate\Support\Facades\DB::transaction(function () use ($request) {
                // 1. Créer l'utilisateur parent
                $utilisateur = \App\Models\Utilisateur::create([
                    'nom'       => $request->nom,
                    'prenom'    => $request->prenom,
                    'email'     => $request->email,
                    'password'  => \Illuminate\Support\Facades\Hash::make($request->mot_de_passe ?? $request->password),
                    'telephone' => $request->telephone,
                    'type'      => 'etudiant',
                ]);

                // 2. Créer l'étudiant lié (matricule généré automatiquement par le modèle)
                $etudiant = Etudiant::create([
                    'utilisateur_id' => $utilisateur->id,
                    'date_naissance' => $request->date_naissance,
                ]);

                // 3. Inscrire l'étudiant dans sa classe si elle est fournie
                if ($request->filled('classe_id')) {
                    $etudiant->classes()->attach($request->classe_id);
                }

                return $etudiant;
            });

            return response()->json($etudiant->load(['utilisateur', 'classes']), 201);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function show(int $id): JsonResponse
    {
        try {
            $etudiant = Etudiant::with(['utilisateur', 'classes', 'pointages', 'absences', 'paiements'])->findOrFail($id);
            return response()->json($etudiant, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Étudiant introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function update(StoreEtudiantRequest $request, int $id): JsonResponse
    {
        try {
            $etudiant = Etudiant::with('utilisateur')->findOrFail($id);

            \Illuminate\Support\Facades\DB::transaction(function () use ($request, $etudiant) {
                // Champs portés par l'utilisateur
                $infos = $request->only(['nom', 'prenom', 'email', 'telephone']);
                $mdp   = $request->mot_de_passe ?? $request->password;
                if ($mdp) {
                    $infos['password'] = \Illuminate\Support\Facades\Hash::make($mdp);
                }
                $etudiant->utilisateur->update($infos);

                // Champs propres à l'étudiant (le matricule ne se modifie pas)
                if ($request->has('date_naissance')) {
                    $etudiant->update(['date_naissance' => $request->date_naissance]);
                }

                // Classe : l'étudiant appartient à une seule classe à la fois
                if ($request->has('classe_id')) {
                    $etudiant->classes()->sync($request->filled('classe_id') ? [$request->classe_id] : []);
                }
            });

            return response()->json($etudiant->fresh(['utilisateur', 'classes']), 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Étudiant introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function destroy(int $id): JsonResponse
    {
        try {
            $etudiant = Etudiant::findOrFail($id);
            // Supprimer l'utilisateur supprime aussi l'étudiant (cascade) : pas de compte orphelin
            $etudiant->utilisateur ? $etudiant->utilisateur->delete() : $etudiant->delete();
            return response()->json(['message' => 'Étudiant supprimé.'], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Étudiant introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function absences(int $id): JsonResponse
    {
        try {
            $etudiant = Etudiant::findOrFail($id);
            $absences = $etudiant->absences()->with(['seance.cours', 'justification'])->get();
            return response()->json($absences, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Étudiant introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function paiements(int $id): JsonResponse
    {
        try {
            $etudiant = Etudiant::findOrFail($id);
            $paiements = $etudiant->paiements()->orderByDesc('date_paiement')->get();
            return response()->json($paiements, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Étudiant introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function pointages(int $id): JsonResponse
    {
        try {
            $etudiant  = Etudiant::findOrFail($id);
            $pointages = $etudiant->pointages()->with('seance.cours')->orderByDesc('date_heure')->get();
            return response()->json($pointages, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Étudiant introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }
}
