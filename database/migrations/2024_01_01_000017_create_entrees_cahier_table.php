<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('entrees_cahier', function (Blueprint $table) {
            $table->id();
            $table->date('date');
            $table->text('contenu');
            $table->time('heure_debut');
            $table->time('heure_fin');
            $table->foreignId('cahier_de_texte_id')->constrained('cahiers_de_texte')->cascadeOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('entrees_cahier');
    }
};
