<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('field_masters', function (Blueprint $table) {
            $table->boolean('is_promoted')->default(false);
            $table->unsignedBigInteger('promoted_to_management_id')->nullable();
            $table->string('promoted_to_type')->nullable();
        });

        Schema::table('agents', function (Blueprint $table) {
            $table->boolean('is_promoted')->default(false);
            $table->unsignedBigInteger('promoted_to_id')->nullable();
            $table->string('promoted_to_type')->nullable();
        });

        Schema::table('sub_agents', function (Blueprint $table) {
            $table->boolean('is_promoted')->default(false);
            $table->unsignedBigInteger('promoted_to_id')->nullable();
            $table->string('promoted_to_type')->nullable();
        });
    }
    public function down(): void
    {
        Schema::table('field_masters', function (Blueprint $table) {
            $table->dropColumn(['is_promoted', 'promoted_to_management_id', 'promoted_to_type']);
        });

        Schema::table('agents', function (Blueprint $table) {
            $table->dropColumn(['is_promoted', 'promoted_to_id', 'promoted_to_type']);
        });

        Schema::table('sub_agents', function (Blueprint $table) {
            $table->dropColumn(['is_promoted', 'promoted_to_id', 'promoted_to_type']);
        });
    }
};
