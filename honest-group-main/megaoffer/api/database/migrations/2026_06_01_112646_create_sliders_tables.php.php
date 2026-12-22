<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
 
return new class extends Migration {
    public function up(): void
    {
        // Parent slider (a "named" slider, e.g. "Home Hero")
        Schema::create('sliders', function (Blueprint $table) {
            $table->id();
            $table->string('name');                // internal name for admin
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
 
        // Individual slides inside a slider
        Schema::create('slider_slides', function (Blueprint $table) {
            $table->id();
            $table->foreignId('slider_id')->constrained('sliders')->cascadeOnDelete();
            $table->string('title_en')->nullable();
            $table->string('title_gu')->nullable();
            $table->string('subtitle_en')->nullable();
            $table->string('subtitle_gu')->nullable();
            $table->string('image_path')->nullable();    // stored path
            $table->string('link_url')->nullable();
            $table->unsignedSmallInteger('sort_order')->default(1);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }
 
    public function down(): void
    {
        Schema::dropIfExists('slider_slides');
        Schema::dropIfExists('sliders');
    }
};
 