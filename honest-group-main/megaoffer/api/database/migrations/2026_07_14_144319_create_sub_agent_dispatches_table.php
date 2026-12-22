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
        Schema::create('sub_agent_dispatches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('scheme_id')->constrained('schemes')->onDelete('cascade');
            $table->foreignId('installment_id')->nullable()->constrained('installments')->onDelete('cascade');
            $table->foreignId('sub_agent_id')->constrained('sub_agents')->onDelete('cascade');
            $table->string('bill_no')->nullable();
            $table->json('gifts_data')->nullable(); // To store the {"LCD": 5, "Fridge": 2} mappings
            $table->timestamps();

            // Ensure unique record per scheme + draw + sub agent
            $table->unique(['scheme_id', 'installment_id', 'sub_agent_id'], 'sa_dispatch_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sub_agent_dispatches');
    }
};
