<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
// database/migrations/xxxx_create_schemes_table.php
public function up(): void
{
    Schema::create('schemes', function (Blueprint $table) {
        $table->id();
        $table->string('scheme_name');
        $table->unsignedInteger('total_draws');
        $table->decimal('ticket_price', 10, 2);
        $table->text('draw_location');
        $table->boolean('is_active')->default(true);
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('schemes');
    }
};
