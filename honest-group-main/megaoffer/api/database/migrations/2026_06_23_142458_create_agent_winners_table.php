<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('agent_winners', function (Blueprint $table) {
            $table->id();
            $table->foreignId('scheme_id')->constrained()->cascadeOnDelete();
            $table->foreignId('installment_id')->constrained('installments')->cascadeOnDelete();
            // ✅ NOTE: This references the agent_prizes table we created earlier
            $table->foreignId('prize_id')->constrained('agent_prizes')->cascadeOnDelete();
            
            $table->integer('sub_index')->default(1);
            $table->string('ticket_number');

            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('agent_winners');
    }
};
