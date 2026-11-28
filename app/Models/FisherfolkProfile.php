<?php

namespace App\Models;

use Database\Factories\FisherfolkProfileFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FisherfolkProfile extends Model
{
    /** @use HasFactory<FisherfolkProfileFactory> */
    use HasFactory;

    protected $fillable = [
        'user_id',
        'registration_number',
        'phone',
        'barangay',
        'municipality',
        'fishing_gear',
        'vessel_name',
    ];

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
