<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('field_masters', function (Blueprint $table) {
            $table->id();
            $table->string('fm_code')->unique();
            $table->string('name');
            $table->string('phone', 15)->unique();
            $table->string('village')->nullable();
            $table->decimal('commission', 10, 2)->default(0);
            $table->string('photo')->nullable();
            $table->boolean('is_active')->default(true);
            $table->softDeletes(); // deleted_at
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('field_masters');
    }
};
