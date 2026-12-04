<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property string $kind
 * @property string $name
 * @property string $description
 * @property string|null $image_path
 * @property numeric-string|null $sale_price
 * @property numeric-string|null $daily_rate
 * @property int $stock
 * @property int $rating
 * @property bool $is_active
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 */
class MarketplaceListing extends Model
{
    public const KIND_PRODUCT = 'product';

    public const KIND_SERVICE = 'service';

    protected $fillable = [
        'kind',
        'name',
        'description',
        'image_path',
        'sale_price',
        'daily_rate',
        'stock',
        'rating',
        'is_active',
    ];

    /**
     * @return HasMany<PurchaseOrder, $this>
     */
    public function purchaseOrders(): HasMany
    {
        return $this->hasMany(PurchaseOrder::class);
    }

    /**
     * @return HasMany<RentalOrder, $this>
     */
    public function rentalOrders(): HasMany
    {
        return $this->hasMany(RentalOrder::class);
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'sale_price' => 'decimal:2',
            'daily_rate' => 'decimal:2',
            'is_active' => 'boolean',
            'rating' => 'integer',
        ];
    }
}
