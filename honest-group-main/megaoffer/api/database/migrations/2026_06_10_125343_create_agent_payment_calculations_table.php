<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
 
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('agent_payment_calculations', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('agent_id');
            $table->unsignedBigInteger('scheme_id');
            $table->unsignedInteger('draw_number');
            $table->decimal('deposit', 12, 2)->default(0);
            $table->decimal('rent', 12, 2)->default(0);
            $table->decimal('advance_balance', 12, 2)->default(0);
            $table->string('notes', 500)->nullable();
            $table->string('nondh', 500)->nullable();
            $table->date('payment_date')->nullable();
            $table->string('user')->nullable();
            $table->timestamps();
 
            $table->unique(['agent_id', 'scheme_id', 'draw_number'], 'agent_calc_unique');
            $table->foreign('agent_id')->references('id')->on('agents')->onDelete('cascade');
            $table->foreign('scheme_id')->references('id')->on('schemes')->onDelete('cascade');
        });
    }
 
    public function down(): void
    {
        Schema::dropIfExists('agent_payment_calculations');
    }
};