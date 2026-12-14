<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreNotificationRequest;
use App\Mail\NotificationMail;
use App\Models\Notification;
use App\Models\Utilisateur;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class NotificationController extends Controller
{
    /** Canaux disponibles : application (interne) et e-mail. */
    private const CANAUX = ['interne', 'email'];

    /** Destinataires possibles d'un envoi groupé. */
    private const CIBLES = ['tous', 'etudiants', 'professeurs'];

    /**
     * Envoie l'e-mail à chaque destinataire. Un échec (adresse invalide, serveur
     * injoignable...) n'empêche pas les autres envois : il est compté et journalisé.
     *
     * @return array{envoyes: int, echecs: int}
     */
    private function envoyerEmails(array $ids, ?string $titre, string $message): array
    {
        $resultat = ['envoyes' => 0, 'echecs' => 0];
        $sujet    = $titre ?: 'Nouvelle notification';

        Utilisateur::whereIn('id', $ids)->whereNotNull('email')->each(function (Utilisateur $u) use ($sujet, $message, &$resultat) {
            try {
                Mail::to($u->email)->send(new NotificationMail($sujet, $message, trim("{$u->prenom} {$u->nom}")));
                $resultat['envoyes']++;
            } catch (\Throwable $e) {
                $resultat['echecs']++;
                Log::warning("Échec de l'envoi de l'e-mail à {$u->email} : {$e->getMessage()}");
            }
        });

        return $resultat;
    }

    public function index(Request $request): JsonResponse
    {
        try {
            $user = $request->user();

            // L'administrateur voit les messages envoyés : un envoi groupé crée une
            // notification par destinataire, on les regroupe donc en un seul message.
            if ($user->type === 'administrateur') {
                $envoyes = Notification::select(
                        'titre', 'message', 'canal', 'date_envoi',
                        DB::raw('MIN(id) as id'),
                        DB::raw('COUNT(*) as nombre_destinataires'),
                        DB::raw('SUM(CASE WHEN lu THEN 1 ELSE 0 END) as nombre_lus')
                    )
                    ->groupBy('titre', 'message', 'canal', 'date_envoi')
                    ->orderByDesc('date_envoi')
                    ->get();

                return response()->json($envoyes, 200);
            }

            $notifications = Notification::where('utilisateur_id', $user->id)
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
     * Marquer une notification comme lue (uniquement par son destinataire).
     */
    public function lire(Request $request, int $id): JsonResponse
    {
        try {
            $notification = Notification::where('utilisateur_id', $request->user()->id)->findOrFail($id);
            $notification->update(['lu' => true]);
            return response()->json(['message' => 'Notification marquée comme lue.', 'notification' => $notification], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Notification introuvable.'], 404);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Envoyer une notification à plusieurs utilisateurs.
     * Destinataires : soit `cible` (tous | etudiants | professeurs), soit `utilisateurs_ids`.
     */
    public function envoyerMasse(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'titre'              => 'nullable|string|max:150',
                'message'            => 'required|string|max:1000',
                'canal'              => ['required', 'string', Rule::in(self::CANAUX)],
                'cible'              => ['required_without:utilisateurs_ids', 'nullable', Rule::in(self::CIBLES)],
                'utilisateurs_ids'   => 'required_without:cible|nullable|array|min:1',
                'utilisateurs_ids.*' => 'integer|exists:utilisateurs,id',
            ], [
                'canal.in'                   => 'Le canal doit être « Application » ou « E-mail ».',
                'cible.required_without'     => 'Choisissez les destinataires.',
                'utilisateurs_ids.required_without' => 'Choisissez les destinataires.',
            ]);
        } catch (ValidationException $e) {
            // Erreur de saisie : 422 avec les messages en français (et non une erreur serveur)
            return response()->json(['message' => 'Erreur de validation.', 'errors' => $e->errors()], 422);
        }

        try {
            $ids = !empty($validated['utilisateurs_ids'])
                ? $validated['utilisateurs_ids']
                : Utilisateur::query()
                    ->when($validated['cible'] === 'etudiants', fn ($q) => $q->where('type', 'etudiant'))
                    ->when($validated['cible'] === 'professeurs', fn ($q) => $q->where('type', 'professeur'))
                    ->when($validated['cible'] === 'tous', fn ($q) => $q->whereIn('type', ['etudiant', 'professeur']))
                    ->pluck('id')
                    ->all();

            if (empty($ids)) {
                return response()->json(['message' => 'Aucun destinataire trouvé pour ce choix.'], 422);
            }

            $dateEnvoi = Carbon::now();

            DB::transaction(function () use ($ids, $validated, $dateEnvoi) {
                foreach ($ids as $userId) {
                    Notification::create([
                        'titre'          => $validated['titre'] ?? null,
                        'message'        => $validated['message'],
                        'canal'          => $validated['canal'],
                        'date_envoi'     => $dateEnvoi,
                        'lu'             => false,
                        'utilisateur_id' => $userId,
                    ]);
                }
            });

            // Canal « E-mail » : la notification est enregistrée dans l'application
            // ET envoyée par e-mail à chaque destinataire.
            $emails = ['envoyes' => 0, 'echecs' => 0];
            if ($validated['canal'] === 'email') {
                $emails = $this->envoyerEmails($ids, $validated['titre'] ?? null, $validated['message']);
            }

            $message = 'Notification envoyée.';
            if ($validated['canal'] === 'email' && $emails['echecs'] > 0) {
                $message = "Notification enregistrée, mais {$emails['echecs']} e-mail(s) n'ont pas pu être envoyés. Vérifiez la configuration de la messagerie.";
            }

            return response()->json([
                'message'              => $message,
                'nombre_destinataires' => count($ids),
                'emails_envoyes'       => $emails['envoyes'],
                'emails_echecs'        => $emails['echecs'],
            ], 201);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }
    }
}
