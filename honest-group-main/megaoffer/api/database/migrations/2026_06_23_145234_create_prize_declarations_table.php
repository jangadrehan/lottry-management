<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
{
    Schema::create('prize_declarations', function (Blueprint $table) {
        $table->id();
        $table->unsignedBigInteger('scheme_id');
        $table->date('declaration_date');
        
        // Hierarchy filters (nullable because they might be set to "All")
        $table->unsignedBigInteger('management_id')->nullable();
        $table->unsignedBigInteger('field_master_id')->nullable();
        $table->unsignedBigInteger('agent_id')->nullable();
        $table->unsignedBigInteger('sub_agent_id')->nullable();
        
        // Store the entire gift array (manual totals, given, remaining) as JSON
        $table->json('gifts_data'); 
        
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('prize_declarations');
    }
};
