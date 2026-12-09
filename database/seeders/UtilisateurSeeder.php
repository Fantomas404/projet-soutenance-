<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UtilisateurSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Administrateur
        $adminUserId = DB::table('utilisateurs')->insertGetId([
            'nom'          => 'Diallo',
            'prenom'       => 'Mamadou',
            'email'        => 'admin@isi.sn',
            'mot_de_passe' => Hash::make('password'),
            'telephone'    => '+221771234567',
            'empreinte'    => null,
            'type'         => 'administrateur',
            'created_at'   => now(),
            'updated_at'   => now(),
        ]);

        DB::table('administrateurs')->insert([
            'utilisateur_id' => $adminUserId,
            'created_at'     => now(),
            'updated_at'     => now(),
        ]);

        // Professeurs
        $professeurs = [
            [
                'nom'       => 'Ndiaye',
                'prenom'    => 'Ibrahima',
                'email'     => 'i.ndiaye@isi.sn',
                'telephone' => '+221772345678',
                'specialite'=> 'Génie Logiciel',
            ],
            [
                'nom'       => 'Fall',
                'prenom'    => 'Fatou',
                'email'     => 'f.fall@isi.sn',
                'telephone' => '+221773456789',
                'specialite'=> 'Base de données',
            ],
            [
                'nom'       => 'Sarr',
                'prenom'    => 'Oumar',
                'email'     => 'o.sarr@isi.sn',
                'telephone' => '+221774567890',
                'specialite'=> 'Réseaux et Télécommunications',
            ],
        ];

        foreach ($professeurs as $prof) {
            $userId = DB::table('utilisateurs')->insertGetId([
                'nom'          => $prof['nom'],
                'prenom'       => $prof['prenom'],
                'email'        => $prof['email'],
                'mot_de_passe' => Hash::make('password'),
                'telephone'    => $prof['telephone'],
                'empreinte'    => null,
                'type'         => 'professeur',
                'created_at'   => now(),
                'updated_at'   => now(),
            ]);

            DB::table('professeurs')->insert([
                'utilisateur_id' => $userId,
                'specialite'     => $prof['specialite'],
                'created_at'     => now(),
                'updated_at'     => now(),
            ]);
        }

        // Étudiants — 10 pour L3GL, 10 pour L3INFO
        $etudiants = [];
        for ($i = 1; $i <= 20; $i++) {
            $classe = $i <= 10 ? 'GL' : 'INFO';
            $num    = $i <= 10 ? $i : $i - 10;

            $userId = DB::table('utilisateurs')->insertGetId([
                'nom'          => 'Etudiant' . $i,
                'prenom'       => 'Prenom' . $i,
                'email'        => 'etudiant' . $i . '@isi.sn',
                'mot_de_passe' => Hash::make('password'),
                'telephone'    => '+22170' . str_pad($i, 7, '0', STR_PAD_LEFT),
                'empreinte'    => 'EMPREINTE_' . strtoupper($classe) . '_' . $num,
                'type'         => 'etudiant',
                'created_at'   => now(),
                'updated_at'   => now(),
            ]);

            $etudiants[] = DB::table('etudiants')->insertGetId([
                'utilisateur_id' => $userId,
                'matricule'      => 'L3' . $classe . str_pad($num, 3, '0', STR_PAD_LEFT) . '2024',
                'date_naissance' => now()->subYears(rand(20, 25))->format('Y-m-d'),
                'created_at'     => now(),
                'updated_at'     => now(),
            ]);
        }

        // Stocke les IDs pour le DatabaseSeeder
        $this->command->info('UtilisateurSeeder: ' . count($etudiants) . ' étudiants créés.');
    }
}
