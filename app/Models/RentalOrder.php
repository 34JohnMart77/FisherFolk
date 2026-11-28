<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

/**
 * @property int $id
 * @property int $user_id
 * @property int $marketplace_listing_id
 * @property int $quantity
 * @property CarbonImmutable $start_date
 * @property CarbonImmutable $return_date
 * @property numeric-string $daily_rate
 * @property numeric-string $total_price
 * @property string $status
 * @property string|null $admin_note
 * @property CarbonImmutable|null $approved_at
 * @property CarbonImmutable|null $handed_over_at
 * @property CarbonImmutable|null $returned_at
 * @property bool $location_sharing_enabled
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 */
class RentalOrder extends Model
{
    public const STATUS_PENDING = 'pending';

    public const STATUS_APPROVED = 'approved';

    public const STATUS_REJECTED = 'rejected';

    public const STATUS_ACTIVE = 'active';

    public const STATUS_RETURNED = 'returned';

    protected $fillable = [
        'user_id',
        'marketplace_listing_id',
        'quantity',
        'start_date',
        'return_date',
        'daily_rate',
        'total_price',
        'status',
        'admin_note',
        'approved_at',
        'handed_over_at',
        'returned_at',
        'location_sharing_enabled',
    ];

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsTo<MarketplaceListing, $this>
     */
    public function listing(): BelongsTo
    {
        return $this->belongsTo(MarketplaceListing::class, 'marketplace_listing_id');
    }

    /**
     * @return HasOne<RentalLocation, $this>
     */
    public function location(): HasOne
    {
        return $this->hasOne(RentalLocation::class);
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'return_date' => 'date',
            'daily_rate' => 'decimal:2',
            'total_price' => 'decimal:2',
            'approved_at' => 'datetime',
            'handed_over_at' => 'datetime',
            'returned_at' => 'datetime',
            'location_sharing_enabled' => 'boolean',
        ];
    }
}
