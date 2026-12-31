<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('products', 'category_id')) {
            Schema::table('products', function (Blueprint $table) {
                $table->foreignId('category_id')
                    ->nullable()
                    ->after('public_id')
                    ->constrained('categories')
                    ->nullOnDelete();
            });
        }

        // Backfill existing products by matching game label/slug to master categories.
        $categories = DB::table('categories')->get(['id', 'label', 'slug', 'public_id']);
        $byKey = [];
        foreach ($categories as $c) {
            $byKey[strtolower(trim($c->label))] = $c->id;
            $byKey[strtolower(trim($c->slug))] = $c->id;
            $byKey[strtolower(trim($c->public_id))] = $c->id;
        }

        $products = DB::table('products')->whereNull('category_id')->get(['id', 'game']);
        foreach ($products as $p) {
            $key = strtolower(trim((string) $p->game));
            if ($key !== '' && isset($byKey[$key])) {
                DB::table('products')->where('id', $p->id)->update(['category_id' => $byKey[$key]]);
            }
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('products', 'category_id')) {
            Schema::table('products', function (Blueprint $table) {
                $table->dropConstrainedForeignId('category_id');
            });
        }
    }
};
