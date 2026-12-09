<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCoursRequest;
use App\Models\Cours;
use Illuminate\Http\JsonResponse;

class CoursController extends Controller
{
    public function index(): JsonResponse
    {
        try {
            $cours = Cours::with(['classes'])->get();
            return response()->json($cours, 200);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function store(StoreCoursRequest $request): JsonResponse
    {
        try {
            $cours = Cours::create($request->validated());
            return response()->json($cours, 201);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function show(int $id): JsonResponse
    {
        try {
            $cours = Cours::with(['classes', 'seances'])->findOrFail($id);
            return response()->json($cours, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Cours introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function update(StoreCoursRequest $request, int $id): JsonResponse
    {
        try {
            $cours = Cours::findOrFail($id);
            $cours->update($request->validated());
            return response()->json($cours, 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Cours introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function destroy(int $id): JsonResponse
    {
        try {
            $cours = Cours::findOrFail($id);
            $cours->delete();
            return response()->json(['message' => 'Cours supprimé.'], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Cours introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }
}
