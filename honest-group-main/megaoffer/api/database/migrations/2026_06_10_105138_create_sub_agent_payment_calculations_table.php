<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
 
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sub_agent_payment_calculations', function (Blueprint $table) {
            $table->id();
 
            $table->unsignedBigInteger('sub_agent_id');
            $table->unsignedBigInteger('scheme_id');
            $table->unsignedTinyInteger('draw_number');   // 1–255
 
            // Financial fields
            $table->decimal('deposit',          12, 2)->default(0);
            $table->decimal('rent',             12, 2)->default(0);
            $table->decimal('advance_balance',  12, 2)->default(0);
 
            // Notes
            $table->text('notes')->nullable();
            $table->text('nondh')->nullable();
 
            // Meta
            $table->date('payment_date')->nullable();
            $table->string('user', 100)->nullable();
 
            $table->timestamps();
 
            // One record per sub-agent / scheme / draw
            $table->unique(['sub_agent_id', 'scheme_id', 'draw_number'], 'sapc_unique');
 
            $table->foreign('sub_agent_id')->references('id')->on('sub_agents')->onDelete('cascade');
            $table->foreign('scheme_id')->references('id')->on('schemes')->onDelete('cascade');
 
            $table->index(['sub_agent_id', 'scheme_id']);
        });
    }
 
    public function down(): void
    {
        Schema::dropIfExists('sub_agent_payment_calculations');
    }
};
 