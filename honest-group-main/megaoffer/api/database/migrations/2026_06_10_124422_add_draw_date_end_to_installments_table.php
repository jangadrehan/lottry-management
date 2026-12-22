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
        Schema::table('installments', function (Blueprint $table) {
            // Adds the nullable draw_date_end column right after draw_date
            $table->date('draw_date_end')->nullable()->after('draw_date');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('installments', function (Blueprint $table) {
            // Drops the column if you ever need to rollback this migration
            $table->dropColumn('draw_date_end');
        });
    }
};