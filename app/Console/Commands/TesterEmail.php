<?php

namespace App\Console\Commands;

use App\Mail\NotificationMail;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;

/**
 * Vérifie la configuration de la messagerie (.env) en envoyant un e-mail de test.
 *
 * Usage : php artisan mail:tester adresse@exemple.com
 */
class TesterEmail extends Command
{
    protected $signature = 'mail:tester {adresse : Adresse qui recevra l\'e-mail de test}';

    protected $description = "Envoie un e-mail de test pour vérifier la configuration de la messagerie";

    public function handle(): int
    {
        $adresse = $this->argument('adresse');

        if (!filter_var($adresse, FILTER_VALIDATE_EMAIL)) {
            $this->error("« $adresse » n'est pas une adresse e-mail valide.");
            return self::FAILURE;
        }

        $mailer = config('mail.default');
        $this->line("Messagerie : $mailer (" . config("mail.mailers.$mailer.host", '-') . ':' . config("mail.mailers.$mailer.port", '-') . ')');
        $this->line('Expéditeur : ' . config('mail.from.address'));

        if ($mailer === 'smtp' && (blank(config('mail.mailers.smtp.username')) || blank(config('mail.mailers.smtp.password')))) {
            $this->error('MAIL_USERNAME ou MAIL_PASSWORD est vide dans le fichier .env.');
            return self::FAILURE;
        }

        try {
            Mail::to($adresse)->send(new NotificationMail(
                'Test de la messagerie',
                "Si vous lisez ce message, l'envoi d'e-mails de l'application fonctionne.",
                'administrateur'
            ));
        } catch (\Throwable $e) {
            $this->error("Échec de l'envoi : " . $e->getMessage());
            $this->line('Vérifiez MAIL_USERNAME et MAIL_PASSWORD (mot de passe d\'application Gmail, pas le mot de passe du compte), puis lancez : php artisan config:clear');
            return self::FAILURE;
        }

        $this->info("E-mail de test envoyé à $adresse. Vérifiez la boîte de réception (et les spams).");
        return self::SUCCESS;
    }
}
