<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('field_masters', function (Blueprint $table) {
            // user_id already exists — sirf management_id add karo
            $table->foreignId('management_id')
                ->nullable()
                ->after('user_id')
                ->constrained('managements')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('field_masters', function (Blueprint $table) {
            $table->dropForeign(['management_id']);
            $table->dropColumn('management_id');
        });
    }
};