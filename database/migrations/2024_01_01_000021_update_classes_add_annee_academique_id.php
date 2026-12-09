<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Remplace la colonne 'annee_academique' (string) dans 'classes'
     * par une clé étrangère vers 'annees_academiques'.
     */
    public function up(): void
    {
        Schema::table('classes', function (Blueprint $table) {
            // Supprimer l'ancienne colonne string
            $table->dropColumn('annee_academique');
            // Ajouter la FK vers annees_academiques
            $table->foreignId('annee_academique_id')
                  ->nullable()
                  ->constrained('annees_academiques')
                  ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('classes', function (Blueprint $table) {
            $table->dropForeign(['annee_academique_id']);
            $table->dropColumn('annee_academique_id');
            $table->string('annee_academique')->nullable();
        });
    }
};
