<?php

namespace App\Http\Controllers;

use App\Models\Banner;
use App\Models\Category;
use App\Models\Group;
use App\Models\Japost;
use App\Models\Product;
use App\Models\Rental;
use Illuminate\View\View;

class AdminController extends Controller
{
    public function dashboard(): View
    {
        $products = Product::query()->with('category')->orderBy('sort_order')->orderBy('id')->get();
        $available = $products->where('sold', false);

        $finalPrice = fn (Product $p) => $p->discount_price > 0 && $p->discount_price < $p->price
            ? $p->discount_price
            : $p->price;

        $availableValue = (int) $available->sum($finalPrice);
        $discounted = $available->filter(fn (Product $p) => $finalPrice($p) < $p->price);

        $calc = [
            'potentialRevenue' => $availableValue,
            'totalDiscount' => (int) $available->sum(fn (Product $p) => max(0, $p->price - $finalPrice($p))),
            'avgPrice' => $available->isNotEmpty() ? (int) round($available->avg($finalPrice)) : 0,
            'avgDiscountPct' => $discounted->isNotEmpty()
                ? (int) round($discounted->avg(fn (Product $p) => $p->price > 0 ? (1 - $finalPrice($p) / $p->price) * 100 : 0))
                : 0,
            'discountedCount' => $discounted->count(),
        ];

        $byGame = $available
            ->groupBy(fn (Product $p) => $p->category?->label ?? ($p->game !== '' ? $p->game : 'Tanpa game'))
            ->map(fn ($items, $game) => [
                'game' => $game,
                'count' => $items->count(),
                'value' => (int) $items->sum($finalPrice),
            ])
            ->sortByDesc('value')
            ->take(5)
            ->values();

        $topProducts = $available
            ->sortByDesc(fn (Product $p) => $finalPrice($p))
            ->take(5)
            ->values()
            ->map(fn (Product $p) => [
                'name' => $p->name,
                'value' => $finalPrice($p),
            ]);

        // Penghasilan 30 hari terakhir berdasarkan tanggal terjual.
        $since = now()->subDays(29)->startOfDay();
        $sales = Product::query()
            ->where('sold', true)
            ->whereNotNull('sold_at')
            ->where('sold_at', '>=', $since)
            ->get();

        $daily = collect(range(0, 29))->map(function (int $i) use ($since, $sales, $finalPrice) {
            $day = $since->copy()->addDays($i);

            return [
                'label' => $day->locale('id')->translatedFormat('d M'),
                'value' => (int) $sales->filter(fn (Product $p) => $p->sold_at && $p->sold_at->isSameDay($day))->sum($finalPrice),
            ];
        });

        $revenue = [
            'total' => (int) $sales->sum($finalPrice),
            'count' => $sales->count(),
            'labels' => $daily->pluck('label')->all(),
            'values' => $daily->pluck('value')->all(),
        ];

        $stats = [
            'products' => $products->count(),
            'available' => $available->count(),
            'sold' => $products->count() - $available->count(),
            'stockValue' => $availableValue,
            'categories' => Category::query()->count(),
            'banners' => Banner::query()->count(),
            'groups' => Group::query()->count(),
            'rentals' => Rental::query()->count(),
            'japosts' => Japost::query()->count(),
        ];

        return view('admin.dashboard', [
            'stats' => $stats,
            'calc' => $calc,
            'byGame' => $byGame,
            'topProducts' => $topProducts,
            'revenue' => $revenue,
            'recent' => $products->sortByDesc('updated_at')->take(5),
        ]);
    }

    public function manage(): View
    {
        return view('admin.index');
    }
}
