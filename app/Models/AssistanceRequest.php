<?php

namespace App\Models;

use Database\Factories\AssistanceRequestFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AssistanceRequest extends Model
{
    public const STATUSES = ['pending', 'under_review', 'approved', 'rejected', 'completed'];

    public const TYPES = ['gear', 'fuel', 'livelihood', 'emergency', 'other'];

    /** @use HasFactory<AssistanceRequestFactory> */
    use HasFactory;

    protected $fillable = [
        'user_id',
        'type',
        'details',
        'status',
        'admin_note',
        'reviewed_at',
    ];

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'reviewed_at' => 'datetime',
        ];
    }
}
