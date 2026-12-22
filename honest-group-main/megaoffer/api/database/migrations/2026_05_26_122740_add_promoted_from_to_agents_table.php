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
        Schema::table('agents', function (Blueprint $table) {
            $table->string('promoted_from_type')->nullable()->after('promoted_to_type');
            $table->unsignedBigInteger('promoted_from_id')->nullable()->after('promoted_from_type');
        });
    }

    public function down(): void
    {
        Schema::table('agents', function (Blueprint $table) {
            $table->dropColumn(['promoted_from_type', 'promoted_from_id']);
        });
    }
};
