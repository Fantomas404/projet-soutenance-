<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('annees_academiques', function (Blueprint $table) {
            $table->id();
            $table->string('libelle');                          // ex: "2026-2027"
            $table->date('date_debut');
            $table->date('date_fin');
            $table->enum('statut', ['EN_COURS', 'TERMINEE'])->default('EN_COURS');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('annees_academiques');
    }
};
