<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('messages', function (Blueprint $table) {
            $table->id();
            $table->string('target_group'); // e.g., "All Main Agents", "All Customers", etc.
            $table->text('message');
            $table->foreignId('sent_by')->constrained('admin')->cascadeOnDelete(); // Who sent the message
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('messages');
    }
};