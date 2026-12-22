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
       Schema::create('installments', function (Blueprint $table) {
    $table->id();
    $table->foreignId('scheme_id')->constrained()->cascadeOnDelete();
    $table->integer('installment_number');
    $table->decimal('amount', 10, 2);
    $table->date('draw_date');
    $table->timestamps();

    // Ensure combination of scheme and installment number is unique
    $table->unique(['scheme_id', 'installment_number']); 
});
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('installments');
    }
};
