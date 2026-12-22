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
        Schema::create('allowed_ips', function (Blueprint $table) {
            $table->id();
            $table->string('ip_address', 45)->unique();   // 45 chars covers IPv6
            $table->string('label')->nullable();           // friendly name e.g. "Office PC - John"
            $table->boolean('is_active')->default(false);  // must be explicitly activated
            $table->string('added_by')->nullable();        // who added this IP
            $table->timestamp('last_accessed_at')->nullable(); // track last successful access
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('allowed_ips');
    }
};