<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Absence;
use App\Models\Justification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AbsenceController extends Controller
{
    public function index(): JsonResponse
    {
        try {
            $absences = Absence::with(['etudiant.utilisateur', 'seance.cours', 'justification'])->get();
            return response()->json($absences, 200);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function show(int $id): JsonResponse
    {
        try {
            $absence = Absence::with(['etudiant.utilisateur', 'seance.cours', 'justification'])->findOrFail($id);
            return response()->json($absence, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Absence introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function update(Request $request, int $id): JsonResponse
    {
        try {
            $absence   = Absence::findOrFail($id);
            $validated = $request->validate([
                'motif'       => 'sometimes|nullable|string|max:500',
                'is_justifiee' => 'sometimes|boolean',
            ]);

            $absence->update($validated);
            return response()->json($absence, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Absence introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function destroy(int $id): JsonResponse
    {
        try {
            $absence = Absence::findOrFail($id);
            $absence->delete();
            return response()->json(['message' => 'Absence supprimée.'], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Absence introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Soumettre une justification pour une absence.
     */
    public function justifier(Request $request, int $id): JsonResponse
    {
        try {
            $absence = Absence::findOrFail($id);

            if ($absence->justification) {
                return response()->json(['message' => 'Cette absence a déjà une justification soumise.'], 409);
            }

            $validated = $request->validate([
                'motif'        => 'required|string|max:1000',
                'piece_jointe' => 'nullable|string|max:255',
                'date_depot'   => 'nullable|date',
            ]);

            $justification = Justification::create([
                'absence_id'   => $absence->id,
                'motif'        => $validated['motif'],
                'piece_jointe' => $validated['piece_jointe'] ?? null,
                'date_depot'   => $validated['date_depot'] ?? now()->toDateString(),
                'statut'       => 'en_attente',
            ]);

            return response()->json([
                'message'       => 'Justification soumise avec succès.',
                'justification' => $justification,
            ], 201);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Absence introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }
}
