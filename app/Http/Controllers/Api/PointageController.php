<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePointageRequest;
use App\Models\Pointage;
use App\Models\Etudiant;
use App\Models\Seance;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class PointageController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        try {
            $pointages = Pointage::with(['etudiant.utilisateur', 'seance.cours'])
                ->when($request->filled('seance_id'), fn ($q) => $q->where('seance_id', $request->seance_id))
                ->when($request->filled('etudiant_id'), fn ($q) => $q->where('etudiant_id', $request->etudiant_id))
                ->orderByDesc('date_heure')
                ->get();
            return response()->json($pointages, 200);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function show(int $id): JsonResponse
    {
        try {
            $pointage = Pointage::with(['etudiant.utilisateur', 'seance.cours'])->findOrFail($id);
            return response()->json($pointage, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Pointage introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function store(StorePointageRequest $request): JsonResponse
    {
        try {
            $type = $request->input('type', 'DEBUT_COURS');

            // Un seul pointage par étudiant, séance et type : une nouvelle saisie
            // (ex. le professeur corrige présent -> absent) remplace la précédente.
            $pointage = Pointage::updateOrCreate(
                [
                    'etudiant_id' => $request->etudiant_id,
                    'seance_id'   => $request->seance_id,
                    'type'        => $type,
                ],
                [
                    'date_heure' => $request->input('date_heure', Carbon::now()->toDateTimeString()),
                    'statut'     => $request->input('statut', 'valide'),
                ]
            );

            return response()->json($pointage->load(['etudiant.utilisateur', 'seance.cours']), $pointage->wasRecentlyCreated ? 201 : 200);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Enregistrement de pointage via lecteur biométrique (empreinte).
     */
    public function enregistrementBiometrique(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'empreinte'  => 'required|string',
                'seance_id'  => 'required|integer|exists:seances,id',
                'type'       => 'required|string|in:DEBUT_COURS,FIN_COURS',
            ]);

            // Chercher l'étudiant par empreinte via son utilisateur
            $etudiant = Etudiant::whereHas('utilisateur', function ($q) use ($validated) {
                $q->where('empreinte', $validated['empreinte']);
            })->first();

            if (!$etudiant) {
                return response()->json(['message' => 'Empreinte non reconnue.'], 404);
            }

            $seance = Seance::findOrFail($validated['seance_id']);

            if ($seance->statut !== 'en_cours') {
                return response()->json(['message' => 'La séance n\'est pas en cours.'], 422);
            }

            // Vérifier si déjà pointé pour ce type
            $dejaPointe = Pointage::where('etudiant_id', $etudiant->id)
                ->where('seance_id', $seance->id)
                ->where('type', $validated['type'])
                ->exists();

            if ($dejaPointe) {
                return response()->json(['message' => 'Pointage déjà enregistré pour ce type.'], 409);
            }

            $pointage = Pointage::create([
                'etudiant_id' => $etudiant->id,
                'seance_id'   => $seance->id,
                'type'        => $validated['type'],
                'date_heure'  => Carbon::now()->toDateTimeString(),
                'statut'      => 'valide',
            ]);

            return response()->json([
                'message'  => 'Pointage biométrique enregistré.',
                'pointage' => $pointage,
                'etudiant' => $etudiant->load('utilisateur'),
            ], 201);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Ressource introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }
}
