<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreNotificationRequest;
use App\Models\Notification;
use App\Models\Utilisateur;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class NotificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        try {
            $notifications = Notification::where('utilisateur_id', $request->user()->id)
                ->orderByDesc('date_envoi')
                ->get();
            return response()->json($notifications, 200);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    public function store(StoreNotificationRequest $request): JsonResponse
    {
        try {
            $data = array_merge($request->validated(), [
                'date_envoi' => Carbon::now(),
                'lu'         => false,
            ]);

            $notification = Notification::create($data);
            return response()->json($notification, 201);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Marquer une notification comme lue.
     */
    public function lire(int $id): JsonResponse
    {
        try {
            $notification = Notification::findOrFail($id);
            $notification->update(['lu' => true]);
            return response()->json(['message' => 'Notification marquée comme lue.', 'notification' => $notification], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Notification introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Envoyer une notification en masse à plusieurs utilisateurs.
     */
    public function envoyerMasse(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'message'          => 'required|string|max:1000',
                'canal'            => 'required|string|in:email,sms,push,interne',
                'utilisateurs_ids' => 'required|array|min:1',
                'utilisateurs_ids.*' => 'integer|exists:utilisateurs,id',
            ]);

            $dateEnvoi     = Carbon::now();
            $notifications = [];

            foreach ($validated['utilisateurs_ids'] as $userId) {
                $notifications[] = Notification::create([
                    'message'        => $validated['message'],
                    'canal'          => $validated['canal'],
                    'date_envoi'     => $dateEnvoi,
                    'lu'             => false,
                    'utilisateur_id' => $userId,
                ]);
            }

            return response()->json([
                'message'              => 'Notifications envoyées en masse.',
                'nombre_destinataires' => count($notifications),
            ], 201);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }
}
