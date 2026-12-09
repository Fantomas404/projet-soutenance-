<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Ajoute la colonne 'mois' dans 'paiements' (nouveau champ du diagramme).
     */
    public function up(): void
    {
        Schema::table('paiements', function (Blueprint $table) {
            $table->string('mois')->nullable()->after('date_paiement'); // ex: "Octobre 2026"
        });
    }

    public function down(): void
    {
        Schema::table('paiements', function (Blueprint $table) {
            $table->dropColumn('mois');
        });
    }
};
