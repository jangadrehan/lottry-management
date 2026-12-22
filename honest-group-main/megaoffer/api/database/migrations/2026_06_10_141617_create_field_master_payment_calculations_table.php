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
        Schema::create('field_master_payment_calculations', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('field_master_id');
            $table->unsignedBigInteger('scheme_id');
            $table->integer('draw_number');
            $table->decimal('deposit', 10, 2)->default(0.00);
            $table->decimal('rent', 10, 2)->default(0.00);
            $table->decimal('advance_balance', 10, 2)->default(0.00);
            $table->text('notes')->nullable();
            $table->text('nondh')->nullable();
            $table->date('payment_date')->nullable();
            $table->string('user')->nullable();
            $table->timestamps();

            // Indexes for faster querying
            $table->index(['field_master_id', 'scheme_id', 'draw_number'], 'fm_calc_index');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('field_master_payment_calculations');
    }
};