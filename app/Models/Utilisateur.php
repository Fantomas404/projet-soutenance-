<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Utilisateur extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The guard that this model uses.
     *
     * @var string
     */
    protected string $guard = 'api';

    /**
     * The table associated with the model.
     *
     * @var string
     */
    protected $table = 'utilisateurs';

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'nom',
        'prenom',
        'email',
        'password',
        'telephone',
        'empreinte',
        'type',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
    ];

    /**
     * Map 'mot_de_passe' attribute to the underlying 'password' column.
     */
    public function setMotDePasseAttribute(string $value): void
    {
        $this->attributes['password'] = bcrypt($value);
    }

    // -------------------------------------------------------------------------
    // Relations
    // -------------------------------------------------------------------------

    public function etudiant(): HasOne
    {
        return $this->hasOne(Etudiant::class);
    }

    public function professeur(): HasOne
    {
        return $this->hasOne(Professeur::class);
    }

    public function administrateur(): HasOne
    {
        return $this->hasOne(Administrateur::class);
    }

    public function notifications(): HasMany
    {
        return $this->hasMany(Notification::class);
    }

    // -------------------------------------------------------------------------
    // Méthodes métier
    // -------------------------------------------------------------------------

    /**
     * Authentifier l'utilisateur avec ses identifiants.
     */
    public function sAuthentifier(array $credentials): bool|string
    {
        if (!$token = auth('api')->attempt($credentials)) {
            return false;
        }

        return $token;
    }

    /**
     * Déconnecter l'utilisateur (invalide tous les tokens Sanctum).
     */
    public function seDeconnecter(): void
    {
        $this->tokens()->delete();
    }
}
