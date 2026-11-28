<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string|null $office_name
 * @property string|null $phone
 * @property string|null $email
 * @property string|null $address
 * @property numeric-string|null $latitude
 * @property numeric-string|null $longitude
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 */
class OfficeSetting extends Model
{
    protected $fillable = [
        'office_name',
        'phone',
        'email',
        'address',
        'latitude',
        'longitude',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'latitude' => 'decimal:7',
            'longitude' => 'decimal:7',
        ];
    }
}
