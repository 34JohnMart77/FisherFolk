<?php

namespace Database\Seeders;

use App\Models\MarketplaceListing;
use Illuminate\Database\Seeder;
use Illuminate\Http\File;
use Illuminate\Support\Facades\Storage;

class MarketplaceInventorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $products = [
            ['folder' => 'ImageBoatAcccesories', 'file' => 'BoatSeatCushion.jpg', 'name' => 'Boat Seat Cushion', 'description' => 'Comfortable marine cushion for long fishing trips.', 'sale_price' => 1200, 'daily_rate' => 150, 'stock' => 8, 'rating' => 4],
            ['folder' => 'ImageBoatAcccesories', 'file' => 'MarineRopeSet.jpg', 'name' => 'Marine Rope Set', 'description' => 'Durable rope set for tying, docking, and boat work.', 'sale_price' => 950, 'daily_rate' => 100, 'stock' => 14, 'rating' => 5],
            ['folder' => 'ImageBoatAcccesories', 'file' => 'WaterProof Tarpaulin.jpg', 'name' => 'Waterproof Tarpaulin', 'description' => 'Heavy-duty waterproof cover for boats and fishing equipment.', 'sale_price' => 1800, 'daily_rate' => 180, 'stock' => 10, 'rating' => 4],
            ['folder' => 'ImageBoatEquipment', 'file' => 'BoatRepairKit.jpg', 'name' => 'Boat Repair Kit', 'description' => 'Practical repair tools and materials for small boat maintenance.', 'sale_price' => 2400, 'daily_rate' => 250, 'stock' => 6, 'rating' => 5],
            ['folder' => 'ImageBoatEquipment', 'file' => 'MarineBoatBattery.jpg', 'name' => 'Marine Boat Battery', 'description' => 'Reliable battery for small fishing boats and marine equipment.', 'sale_price' => 6800, 'daily_rate' => 500, 'stock' => 5, 'rating' => 4],
            ['folder' => 'ImageBoatEquipment', 'file' => 'PortableBoatAnchor.jpg', 'name' => 'Portable Boat Anchor', 'description' => 'Compact anchor designed for small boats and coastal waters.', 'sale_price' => 2100, 'daily_rate' => 220, 'stock' => 7, 'rating' => 4],
            ['folder' => 'ImageCatchhandling', 'file' => 'FishingSortingTray.jpg', 'name' => 'Fishing Sorting Tray', 'description' => 'Easy-clean tray for sorting and handling the daily catch.', 'sale_price' => 650, 'daily_rate' => 80, 'stock' => 12, 'rating' => 4],
            ['folder' => 'ImageCatchhandling', 'file' => 'PortableFishCleaningTable.jpg', 'name' => 'Portable Fish Cleaning Table', 'description' => 'Foldable table for safe and convenient catch preparation.', 'sale_price' => 3200, 'daily_rate' => 300, 'stock' => 4, 'rating' => 5],
            ['folder' => 'ImageCatchhandling', 'file' => 'StainlessFishScale.jpg', 'name' => 'Stainless Fish Scale', 'description' => 'Easy-to-read stainless scale for weighing fresh catch.', 'sale_price' => 1450, 'daily_rate' => 120, 'stock' => 9, 'rating' => 4],
            ['folder' => 'ImageFishingEquipment', 'file' => 'Fisherglass.jpg', 'name' => 'Fiberglass Fishing Rod', 'description' => 'Strong fiberglass rod suitable for everyday coastal fishing.', 'sale_price' => 1750, 'daily_rate' => 180, 'stock' => 10, 'rating' => 4],
            ['folder' => 'ImageFishingEquipment', 'file' => 'Handline Fishing Kit.jpg', 'name' => 'Handline Fishing Kit', 'description' => 'Ready-to-use handline kit for practical fishing trips.', 'sale_price' => 780, 'daily_rate' => 90, 'stock' => 18, 'rating' => 5],
            ['folder' => 'ImageFishingEquipment', 'file' => 'HeavyDutyReal.jpg', 'name' => 'Heavy-Duty Fishing Reel', 'description' => 'Smooth and durable reel for demanding fishing conditions.', 'sale_price' => 2800, 'daily_rate' => 260, 'stock' => 7, 'rating' => 4],
            ['folder' => 'ImageFishingGear', 'file' => 'Coastal Cast Net.jpg', 'name' => 'Coastal Cast Net', 'description' => 'Durable cast net designed for coastal fishing activities.', 'sale_price' => 2500, 'daily_rate' => 250, 'stock' => 8, 'rating' => 5],
            ['folder' => 'ImageFishingGear', 'file' => 'Deep Reel.jpg', 'name' => 'Deep-Water Reel', 'description' => 'Heavy-duty reel for deeper water fishing and larger catch.', 'sale_price' => 3600, 'daily_rate' => 350, 'stock' => 5, 'rating' => 4],
            ['folder' => 'ImageFishingGear', 'file' => 'StronglineFishingNet.jpg', 'name' => 'Strongline Fishing Net', 'description' => 'Reliable netting for regular fishing and catch collection.', 'sale_price' => 2900, 'daily_rate' => 280, 'stock' => 7, 'rating' => 5],
            ['folder' => 'ImageNavigation', 'file' => 'HandleGPS Unit.jpg', 'name' => 'Handheld GPS Unit', 'description' => 'Portable navigation support for fishing trips and boat travel.', 'sale_price' => 5200, 'daily_rate' => 450, 'stock' => 4, 'rating' => 5],
            ['folder' => 'ImageNavigation', 'file' => 'SolarMarineLigth.jpg', 'name' => 'Solar Marine Light', 'description' => 'Rechargeable solar light for safer low-light boat activity.', 'sale_price' => 1350, 'daily_rate' => 140, 'stock' => 11, 'rating' => 4],
            ['folder' => 'ImageNavigation', 'file' => 'WaterProof Compass.jpg', 'name' => 'Waterproof Compass', 'description' => 'Water-resistant compass for dependable basic navigation.', 'sale_price' => 950, 'daily_rate' => 100, 'stock' => 15, 'rating' => 4],
            ['folder' => 'ImageSafetyEquipment', 'file' => 'CoastGuardLifeVest.jpg', 'name' => 'CoastGuard Life Vest', 'description' => 'Bright safety vest for fishing trips and boat transport.', 'sale_price' => 850, 'daily_rate' => 100, 'stock' => 25, 'rating' => 5],
            ['folder' => 'ImageSafetyEquipment', 'file' => 'EmergencyFlareKit.jpg', 'name' => 'Emergency Flare Kit', 'description' => 'Emergency signaling kit for important onboard safety preparation.', 'sale_price' => 1600, 'daily_rate' => 180, 'stock' => 9, 'rating' => 5],
            ['folder' => 'ImageSafetyEquipment', 'file' => 'WaterProofFirst-Aid Kit.jpg', 'name' => 'Waterproof First-Aid Kit', 'description' => 'Compact first-aid supplies protected in a waterproof case.', 'sale_price' => 1100, 'daily_rate' => 120, 'stock' => 13, 'rating' => 4],
            ['folder' => 'ImageStorage', 'file' => 'FreshCatchFisherBox.jpg', 'name' => 'FreshCatch Fish Box', 'description' => 'Insulated box for keeping the daily catch fresh during transport.', 'sale_price' => 2200, 'daily_rate' => 220, 'stock' => 8, 'rating' => 5],
            ['folder' => 'ImageStorage', 'file' => 'InsulatedIceChest.jpg', 'name' => 'Insulated Ice Chest', 'description' => 'Durable insulated chest for ice, food, and fresh catch storage.', 'sale_price' => 2600, 'daily_rate' => 250, 'stock' => 6, 'rating' => 4],
            ['folder' => 'ImageStorage', 'file' => 'WaterProofStorageContainer.jpg', 'name' => 'Waterproof Storage Container', 'description' => 'Secure container for protecting gear and supplies from water.', 'sale_price' => 1350, 'daily_rate' => 140, 'stock' => 12, 'rating' => 4],
        ];

        foreach ($products as $product) {
            $source = resource_path($product['folder'].'/'.$product['file']);

            if (! is_file($source)) {
                continue;
            }

            $imagePath = Storage::disk('public')->putFileAs(
                'marketplace',
                new File($source),
                $product['file'],
            );

            MarketplaceListing::query()->updateOrCreate(
                ['name' => $product['name']],
                [
                    'kind' => MarketplaceListing::KIND_PRODUCT,
                    'description' => $product['description'],
                    'image_path' => $imagePath,
                    'sale_price' => $product['sale_price'],
                    'daily_rate' => $product['daily_rate'],
                    'stock' => $product['stock'],
                    'rating' => $product['rating'],
                    'is_active' => true,
                ],
            );
        }
    }
}
