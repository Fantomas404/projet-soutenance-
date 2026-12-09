<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('justifications', function (Blueprint $table) {
            $table->id();
            $table->string('motif');
            $table->string('piece_jointe')->nullable();
            $table->date('date_depot');
            $table->string('statut')->default('en_attente');
            $table->foreignId('absence_id')->unique()->constrained('absences')->cascadeOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('justifications');
    }
};
