<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Un professeur peut démarrer un cours sans connaître l'heure de fin ni la salle :
 * l'heure de fin est enregistrée à la clôture de la séance.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('seances', function (Blueprint $table) {
            $table->time('heure_fin')->nullable()->change();
            $table->string('salle')->nullable()->change();
            $table->string('statut')->default('planifiee')->change();
        });
    }

    public function down(): void
    {
        Schema::table('seances', function (Blueprint $table) {
            $table->time('heure_fin')->nullable(false)->change();
            $table->string('salle')->nullable(false)->change();
            $table->string('statut')->default(null)->change();
        });
    }
};
