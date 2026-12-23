<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('public_id')->unique();
            $table->string('name');
            $table->string('game')->default('');
            $table->string('badge')->default('');
            $table->unsignedBigInteger('price')->default(0);
            $table->unsignedBigInteger('discount_price')->default(0);
            $table->unsignedTinyInteger('rating')->default(5);
            $table->boolean('sold')->default(false);
            $table->json('specs')->nullable();
            $table->string('image')->default('');
            $table->json('images')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
