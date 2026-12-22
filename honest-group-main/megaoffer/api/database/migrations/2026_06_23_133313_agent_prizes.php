<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('agent_prizes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('scheme_id')->constrained()->cascadeOnDelete();
            // Links to the specific installment chosen in the second dropdown
            $table->foreignId('installment_id')->constrained()->cascadeOnDelete(); 
            
            $table->string('prize_name');
            $table->decimal('prize_amount', 10, 2)->default(0);
            $table->string('prize_number')->nullable(); // e.g., "1st Prize", "Consolation"
            $table->date('draw_date')->nullable();
            $table->string('how_often')->nullable();
            
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('agent_prizes');
    }
};