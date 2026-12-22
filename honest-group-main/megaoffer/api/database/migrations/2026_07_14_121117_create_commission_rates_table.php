<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
public function up(): void
{
    Schema::create('commission_rates', function (Blueprint $table) {
        $table->id();
        $table->string('owner_type');
        $table->unsignedBigInteger('owner_id');
        $table->unsignedBigInteger('scheme_id');
        $table->decimal('commission', 10, 2)->default(0);
        $table->timestamps();

        $table->index(['owner_type', 'owner_id']);
        $table->index('scheme_id');

        $table->foreign('scheme_id')
              ->references('id')
              ->on('schemes')
              ->cascadeOnDelete();
    });
}
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('commission_rates');
    }
};
