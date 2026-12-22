<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('customers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sub_agent_id')->constrained('sub_agents')->onDelete('cascade');
            $table->string('series');
            $table->string('ticket_number');
            $table->string('name');
            $table->string('village')->nullable();
            $table->string('phone', 15);
            $table->string('gift_choice');
            $table->boolean('is_active')->default(true);
            $table->string('added_by')->nullable();
            $table->softDeletes();
            $table->timestamps();

            // Optional: Ensure a ticket number is unique within a specific series
            // $table->unique(['series', 'ticket_number']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('customers');
    }
};