
<?php


use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

use App\Models\AnneeAcademique;
use App\Models\Utilisateur;
use App\Models\Etudiant;
use App\Models\Professeur;
use App\Models\Administrateur;
use App\Models\Classe;
use App\Models\Cours;
use App\Models\EmploiDuTemps;
use App\Models\Seance;
use App\Models\LecteurBiometrique;
use App\Models\Paiement;
use App\Models\Notification;
use App\Models\CahierDeTexte;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        /*
        |--------------------------------------------------------------------------
        | 0. ANNÉE ACADÉMIQUE
        |--------------------------------------------------------------------------
        */

        $anneeAcademique = AnneeAcademique::updateOrCreate(
            ['libelle' => '2026-2027'],
            [
                'date_debut' => '2026-10-01',
                'date_fin'   => '2027-07-31',
                'statut'     => 'EN_COURS',
            ]
        );

        /*
        |--------------------------------------------------------------------------
        | 1. ADMINISTRATEUR
        |--------------------------------------------------------------------------
        */

        $adminUser = Utilisateur::updateOrCreate(
            ['email' => 'admin1@isi.sn'],
            [
                'nom'       => 'Seydi',
                'prenom'    => 'Charles Malang',
                'password'  => Hash::make('password'),
                'telephone' => '771000001',
                'type'      => 'administrateur',
            ]
        );

        Administrateur::firstOrCreate([
            'utilisateur_id' => $adminUser->id,
        ]);

        



        // Compte étudiant de test
$etudiantUser = Utilisateur::updateOrCreate(
    ['email' => 'etudiant@isi.sn'],
    [
        'nom'       => 'Ba',
        'prenom'    => 'Cheikh Tidiane',
        'password'  => Hash::make('password'),
        'telephone' => '784061514',
        'type'      => 'etudiant',
    ]
);

// Profil étudiant
$etudiantTest = Etudiant::updateOrCreate(
    ['utilisateur_id' => $etudiantUser->id],
    [
        'matricule'      => 'ISI20260000',
        'date_naissance' => '2002-05-15',
    ]
);

        /*
        |--------------------------------------------------------------------------
        | 2. PROFESSEURS
        |--------------------------------------------------------------------------
        */

        $profsData = [
            [
                'nom'        => 'Ndiaye',
                'prenom'     => 'Moussa',
                'email'      => 'mndiaye@isi.sn',
                'specialite' => 'Génie Logiciel',
            ],
            [
                'nom'        => 'Fall',
                'prenom'     => 'Fatou',
                'email'      => 'ffall@isi.sn',
                'specialite' => 'Base de Données',
            ],
            [
                'nom'        => 'Sarr',
                'prenom'     => 'Ousmane',
                'email'      => 'osarr@isi.sn',
                'specialite' => 'Réseaux & Sécurité',
            ],
        ];

        $professeurs = [];

        foreach ($profsData as $i => $p) {

            $user = Utilisateur::updateOrCreate(
                ['email' => $p['email']],
                [
                    'nom'       => $p['nom'],
                    'prenom'    => $p['prenom'],
                    'password'  => Hash::make('password'),
                    'telephone' => '7720000' . ($i + 2),
                    'type'      => 'professeur',
                ]
            );

            $professeur = Professeur::updateOrCreate(
                ['utilisateur_id' => $user->id],
                [
                    'specialite' => $p['specialite'],
                ]
            );

            $professeurs[] = $professeur;
        }

        /*
        |--------------------------------------------------------------------------
        | 3. COURS
        |--------------------------------------------------------------------------
        */

        $coursData = [
            [
                'intitule'       => 'Génie Logiciel',
                'volume_horaire' => 45,
                'coefficient'    => 3,
            ],
            [
                'intitule'       => 'Base de Données Avancées',
                'volume_horaire' => 40,
                'coefficient'    => 3,
            ],
            [
                'intitule'       => 'Réseaux Informatiques',
                'volume_horaire' => 35,
                'coefficient'    => 2,
            ],
            [
                'intitule'       => 'Programmation Web',
                'volume_horaire' => 40,
                'coefficient'    => 2,
            ],
            [
                'intitule'       => 'Systèmes d\'Exploitation',
                'volume_horaire' => 30,
                'coefficient'    => 2,
            ],
        ];

        $cours = [];

        foreach ($coursData as $c) {

            $cours[] = Cours::updateOrCreate(
                ['intitule' => $c['intitule']],
                [
                    'volume_horaire' => $c['volume_horaire'],
                    'coefficient'    => $c['coefficient'],
                ]
            );
        }

        /*
        |--------------------------------------------------------------------------
        | 4. CLASSES
        |--------------------------------------------------------------------------
        */

        $classesData = [
            [
                'nom'    => 'L3GL',
                'niveau' => 'Licence 3',
            ],
            [
                'nom'    => 'L3INFO',
                'niveau' => 'Licence 3',
            ],
        ];

        $classes = [];

        foreach ($classesData as $cl) {

            $classe = Classe::updateOrCreate(
                [
                    'nom' => $cl['nom'],
                    'annee_academique_id' => $anneeAcademique->id,
                ],
                [
                    'niveau' => $cl['niveau'],
                ]
            );

            // Associer les trois premiers cours à chaque classe.
            $classe->cours()->sync([
                $cours[0]->id,
                $cours[1]->id,
                $cours[2]->id,
            ]);

            $classes[] = $classe;
        }

        /*
        |--------------------------------------------------------------------------
        | 5. ÉTUDIANTS ET PAIEMENTS
        |--------------------------------------------------------------------------
        */

        $prenomsM = [
            'Cheikh', 'Ibrahima', 'Modou', 'Aliou', 'Pape',
            'Lamine', 'Saliou', 'Boubacar', 'Mamadou', 'Abdoulaye',
        ];

        $prenomsF = [
            'Fatou', 'Aminata', 'Rokhaya', 'Mame', 'Ndeye',
            'Aissatou', 'Mariama', 'Khady', 'Sokhna', 'Yacine',
        ];

        $noms = [
            'Diallo', 'Ndiaye', 'Fall', 'Sarr', 'Sow',
            'Diouf', 'Kane', 'Ba', 'Mbaye', 'Gueye',
        ];

        $etudiants = [];

        for ($i = 0; $i < 20; $i++) {

            $classeIdx = $i < 10 ? 0 : 1;

            $genre = ($i % 3 === 0) ? 'F' : 'M';

            $prenom = $genre === 'F'
                ? $prenomsF[$i % 10]
                : $prenomsM[$i % 10];

            $nom = $noms[$i % 10];

            // Année de naissance : variable distincte de l'année académique.
            $anneeNaissance = 2000 + ($i % 5);

            $email = strtolower(
                $prenom . '.' . $nom . $i . '@isi.sn'
            );

            $user = Utilisateur::updateOrCreate(
                ['email' => $email],
                [
                    'nom'       => $nom,
                    'prenom'    => $prenom,
                    'password'  => Hash::make('password'),
                    'telephone' => '7760000' . str_pad($i, 2, '0', STR_PAD_LEFT),
                    'type'      => 'etudiant',
                ]
            );

            $etudiant = Etudiant::updateOrCreate(
                ['utilisateur_id' => $user->id],
                [
                    'matricule' => 'ISI' . date('Y') . str_pad($i + 1, 4, '0', STR_PAD_LEFT),
                    'date_naissance' => sprintf(
                        '%04d-%02d-%02d',
                        $anneeNaissance,
                        ($i % 12) + 1,
                        ($i % 28) + 1
                    ),
                ]
            );

            // Affecter l'étudiant à sa classe.
            $etudiant->classes()->sync([
                $classes[$classeIdx]->id,
            ]);

            $etudiants[] = $etudiant;

            // Paiement de scolarité.
            $numeroRecu = 'REC-' . str_pad($i + 1, 5, '0', STR_PAD_LEFT);

            Paiement::updateOrCreate(
                ['recu' => $numeroRecu],
                [
                    'etudiant_id'   => $etudiant->id,
                    'montant'       => 450000.00,
                    'date_paiement' => '2026-10-01',
                    'mois'          => 'Octobre 2026',
                    'statut'        => $i % 5 === 0 ? 'en_attente' : 'valide',
                ]
            );
        }

        /*
        |--------------------------------------------------------------------------
        | 6. EMPLOIS DU TEMPS ET SÉANCES
        |--------------------------------------------------------------------------
        */

        $jours = [
            '2026-11-18',
            '2026-11-19',
            '2026-11-20',
            '2026-11-21',
            '2026-11-22',
        ];

        foreach ($classes as $idx => $classe) {

            $edt = EmploiDuTemps::updateOrCreate(
                [
                    'semaine' => 47,
                    'annee_academique_id' => $anneeAcademique->id,
                    'classe_id' => $classe->id,
                ],
                []
            );

            foreach ($jours as $j => $date) {

                Seance::updateOrCreate(
                    [
                        'emploi_du_temps_id' => $edt->id,
                        'date' => $date,
                        'heure_debut' => '08:00',
                    ],
                    [
                        'heure_fin'  => '10:00',
                        'salle'      => 'Salle ' . ($idx + 1) . chr(65 + $j),
                        'statut'     => 'planifiee',
                        'cours_id'   => $cours[$j % count($cours)]->id,
                        'professeur_id' => $professeurs[$j % count($professeurs)]->id,
                    ]
                );
            }

            // Cahier de texte associé au cours et au professeur.
            CahierDeTexte::firstOrCreate(
                [
                    'cours_id'      => $cours[$idx]->id,
                    'professeur_id' => $professeurs[$idx]->id,
                ]
            );
        }

        /*
        |--------------------------------------------------------------------------
        | 7. LECTEURS BIOMÉTRIQUES
        |--------------------------------------------------------------------------
        */

        $lecteurs = [
            [
                'emplacement' => 'Entrée Principale',
                'etat'        => 'actif',
                'modele'      => 'ZKTeco F22',
            ],
            [
                'emplacement' => 'Salle Informatique 1',
                'etat'        => 'actif',
                'modele'      => 'Suprema BioStation 2',
            ],
            [
                'emplacement' => 'Salle Informatique 2',
                'etat'        => 'inactif',
                'modele'      => 'ZKTeco F22',
            ],
        ];

        foreach ($lecteurs as $lecteur) {

            LecteurBiometrique::updateOrCreate(
                ['emplacement' => $lecteur['emplacement']],
                [
                    'etat'   => $lecteur['etat'],
                    'modele' => $lecteur['modele'],
                ]
            );
        }

        /*
        |--------------------------------------------------------------------------
        | 8. NOTIFICATIONS
        |--------------------------------------------------------------------------
        */

        foreach (array_slice($etudiants, 0, 5) as $etudiant) {

            $utilisateur = $etudiant->utilisateur;

            Notification::firstOrCreate(
                [
                    'utilisateur_id' => $utilisateur->id,
                    'message' => 'Bienvenue à l\'ISI ! Votre inscription pour l\'année 2026-2027 est confirmée.',
                ],
                [
                    'date_envoi' => now(),
                    'canal'      => 'interne',
                    'lu'         => false,
                ]
            );
        }

        /*
        |--------------------------------------------------------------------------
        | 9. RÉSUMÉ
        |--------------------------------------------------------------------------
        */

        $this->command->info('============================================');
        $this->command->info('   BASE DE DONNÉES PEUPLÉE AVEC SUCCÈS');
        $this->command->info('============================================');

        $this->command->info('1 Administrateur : admin1@isi.sn / password');

        $this->command->info(
            '3 Professeurs : mndiaye@isi.sn, ffall@isi.sn, osarr@isi.sn / password'
        );

        $this->command->info('20 Étudiants : / password');
        $this->command->info('2 Classes');
        $this->command->info('5 Cours');
        $this->command->info('10 Séances planifiées');
        $this->command->info('3 Lecteurs biométriques');
        $this->command->info('20 Paiements');
        $this->command->info('5 Notifications');
    }
}
