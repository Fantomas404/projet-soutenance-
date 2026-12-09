<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Supprime la colonne 'annee_academique' (string) de 'cahiers_de_texte'
     * — elle n'apparaît plus dans le diagramme mis à jour.
     */
    public function up(): void
    {
        Schema::table('cahiers_de_texte', function (Blueprint $table) {
            $table->dropColumn('annee_academique');
        });
    }

    public function down(): void
    {
        Schema::table('cahiers_de_texte', function (Blueprint $table) {
            $table->string('annee_academique')->nullable();
        });
    }
};
