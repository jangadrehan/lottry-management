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
        if (!Schema::hasColumn('winners', 'sub_index')) {
            Schema::table('winners', function (Blueprint $table) {
                // Add the sub_index column right after prize_id
                $table->integer('sub_index')->default(1)->after('prize_id');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('winners', function (Blueprint $table) {
            $table->dropColumn('sub_index');
        });
    }
};