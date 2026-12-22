<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('agents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('field_master_id')->constrained('field_masters')->onDelete('cascade');
            $table->string('agent_code')->unique();
            $table->string('name');
            $table->string('phone', 15)->unique();
            $table->string('village')->nullable();
            $table->decimal('commission', 10, 2)->default(0);
            $table->string('photo')->nullable();
            $table->boolean('is_active')->default(true);
            $table->softDeletes();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('agents');
    }
};