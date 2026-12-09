<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Cours extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'intitule',
        'volume_horaire',
        'coefficient',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'coefficient' => 'double',
    ];

    // -------------------------------------------------------------------------
    // Relations
    // -------------------------------------------------------------------------

    public function classes(): BelongsToMany
    {
        return $this->belongsToMany(Classe::class, 'classe_cours');
    }

    public function seances(): HasMany
    {
        return $this->hasMany(Seance::class);
    }

    public function cahiersDeTexte(): HasMany
    {
        return $this->hasMany(CahierDeTexte::class);
    }
}
