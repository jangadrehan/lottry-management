<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('impersonate_tokens', function (Blueprint $table) {
            $table->id();

            // ✅ admin table se (NOT admins)
            $table->unsignedBigInteger('admin_id');
            $table->foreign('admin_id')
                ->references('id')
                ->on('admin')             // ✅ 'admin' table
                ->onDelete('cascade');

            // ✅ registrations table se
            $table->unsignedBigInteger('target_user_id');
            $table->foreign('target_user_id')
                ->references('id')
                ->on('registrations')     // ✅ 'registrations' table
                ->onDelete('cascade');

            $table->string('token', 64)->unique();
            $table->boolean('used')->default(false);
            $table->timestamp('expires_at');
            $table->timestamp('used_at')->nullable();
            $table->timestamps();

            $table->index('token');
            $table->index('expires_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('impersonate_tokens');
    }
};
