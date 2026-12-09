<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Remplace la colonne 'annee_academique' (string) dans 'emplois_du_temps'
     * par une clé étrangère vers 'annees_academiques'.
     */
    public function up(): void
    {
        Schema::table('emplois_du_temps', function (Blueprint $table) {
            $table->dropColumn('annee_academique');
            $table->foreignId('annee_academique_id')
                  ->nullable()
                  ->constrained('annees_academiques')
                  ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('emplois_du_temps', function (Blueprint $table) {
            $table->dropForeign(['annee_academique_id']);
            $table->dropColumn('annee_academique_id');
            $table->string('annee_academique')->nullable();
        });
    }
};
