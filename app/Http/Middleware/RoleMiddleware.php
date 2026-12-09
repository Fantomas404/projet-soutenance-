<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    /**
     * Handle an incoming request.
     *
     * Vérifie que l'utilisateur authentifié possède l'un des rôles autorisés.
     * Retourne une erreur 403 si le rôle ne correspond pas.
     *
     * Usage dans les routes :
     *   ->middleware('role:administrateur')
     *   ->middleware('role:professeur,administrateur')
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @param  string  ...$roles  Un ou plusieurs rôles autorisés (etudiant|professeur|administrateur)
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        // L'utilisateur doit être authentifié
        if (! $request->user()) {
            return response()->json([
                'success' => false,
                'message' => 'Non authentifié. Veuillez vous connecter.',
            ], Response::HTTP_UNAUTHORIZED);
        }

        $utilisateur = $request->user();

        // Vérifie si le type de l'utilisateur est dans la liste des rôles autorisés
        if (! in_array($utilisateur->type, $roles, true)) {
            return response()->json([
                'success' => false,
                'message' => 'Accès refusé. Vous n\'avez pas les droits nécessaires pour accéder à cette ressource.',
                'required_roles' => $roles,
                'your_role'      => $utilisateur->type,
            ], Response::HTTP_FORBIDDEN);
        }

        return $next($request);
    }
}
