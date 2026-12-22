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
        Schema::table('managements', function (Blueprint $table) {
            if (!Schema::hasColumn('managements', 'scheme_id')) {
                $table->foreignId('scheme_id')->nullable()->after('id')->constrained('schemes')->onDelete('cascade');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('managements', function (Blueprint $table) {
            if (Schema::hasColumn('managements', 'scheme_id')) {
                // Drop foreign key first, then the column
                $table->dropForeign(['scheme_id']);
                $table->dropColumn('scheme_id');
            }
        });
    }
};
