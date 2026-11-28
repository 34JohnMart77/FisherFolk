<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $rental_order_id
 * @property numeric-string $latitude
 * @property numeric-string $longitude
 * @property numeric-string|null $accuracy
 * @property CarbonImmutable $recorded_at
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 */
class RentalLocation extends Model
{
    protected $fillable = [
        'rental_order_id',
        'latitude',
        'longitude',
        'accuracy',
        'recorded_at',
    ];

    /**
     * @return BelongsTo<RentalOrder, $this>
     */
    public function rentalOrder(): BelongsTo
    {
        return $this->belongsTo(RentalOrder::class);
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'latitude' => 'decimal:7',
            'longitude' => 'decimal:7',
            'accuracy' => 'decimal:2',
            'recorded_at' => 'datetime',
        ];
    }
}
