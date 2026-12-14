<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Models\Utilisateur;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    /**
     * Données de l'utilisateur renvoyées au front, avec l'identifiant de son profil
     * (étudiant ou professeur) et la classe de l'étudiant.
     */
    private function payload(Utilisateur $user): array
    {
        $user->loadMissing(['etudiant.classes', 'professeur']);

        return [
            'id'            => $user->id,
            'nom'           => $user->nom,
            'prenom'        => $user->prenom,
            'email'         => $user->email,
            'type'          => $user->type,
            'telephone'     => $user->telephone,
            'etudiant_id'   => $user->etudiant?->id,
            'professeur_id' => $user->professeur?->id,
            'classe_id'     => $user->etudiant?->classes->first()?->id,
            'matricule'     => $user->etudiant?->matricule,
        ];
    }

    /**
     * Authentifier un utilisateur et retourner un token Sanctum.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        try {
            $user = Utilisateur::where('email', $request->email)->first();

            if (!$user || !Hash::check($request->password, $user->password)) {
                return response()->json([
                    'message' => 'Identifiants invalides.',
                ], 401);
            }

            $token = $user->createToken('api-token')->plainTextToken;

            return response()->json([
                'message' => 'Connexion réussie.',
                'token'   => $token,
                'user'    => $this->payload($user),
            ], 200);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Révoquer le token courant (déconnexion).
     */
    public function logout(Request $request): JsonResponse
    {
        try {
            $request->user()->currentAccessToken()->delete();

            return response()->json(['message' => 'Déconnexion réussie.'], 200);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Retourner l'utilisateur authentifié.
     */
    public function me(Request $request): JsonResponse
    {
        try {
            $user = $request->user();

            return response()->json($this->payload($user), 200);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }
}
