<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('complaints', function (Blueprint $table) {
            $table->id();
            // 👇 Manually match the type of 'id' in 'admins' table
            $table->unsignedBigInteger('user_id'); // ✅ Changed from foreignId()
            $table->foreign('user_id')->references('id')->on('admin')->cascadeOnDelete();

            $table->foreignId('scheme_id')->nullable()->constrained('schemes')->nullOnDelete();
            $table->string('phone')->nullable();
            $table->text('message');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('complaints');
    }
};