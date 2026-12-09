<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lecteurs_biometriques', function (Blueprint $table) {
            $table->id();
            $table->string('emplacement');
            $table->string('etat');
            $table->string('modele');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lecteurs_biometriques');
    }
};
