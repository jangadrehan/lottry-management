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
        Schema::table('schemes', function (Blueprint $table) {
            if (!Schema::hasColumn('schemes', 'start_series')) {
                $table->string('start_series')->nullable();
            }
            if (!Schema::hasColumn('schemes', 'end_series')) {
                $table->string('end_series')->nullable();
            }
            if (!Schema::hasColumn('schemes', 'ticket_limit')) {
                $table->integer('ticket_limit')->nullable();
            }
            if (!Schema::hasColumn('schemes', 'series_config')) {
                $table->json('series_config')->nullable();
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('schemes', function (Blueprint $table) {
            $table->dropColumn(['start_series', 'end_series', 'ticket_limit', 'series_config']);
        });
    }
};
