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
            // 1. Créer l'utilisateur parent
            $utilisateur = \App\Models\Utilisateur::create([
                'nom'       => $request->nom,
                'prenom'    => $request->prenom,
                'email'     => $request->email,
                'password'  => \Illuminate\Support\Facades\Hash::make($request->mot_de_passe),
                'telephone' => $request->telephone,
                'type'      => 'etudiant',
            ]);

            // 2. Créer l'étudiant lié
            $etudiant = Etudiant::create([
                'utilisateur_id' => $utilisateur->id,
                'matricule'      => $request->matricule,
                'date_naissance' => $request->date_naissance,
            ]);

            return response()->json($etudiant->load('utilisateur'), 201);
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
            $etudiant = Etudiant::findOrFail($id);
            $etudiant->update($request->validated());
            return response()->json($etudiant, 200);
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
            $etudiant->delete();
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
