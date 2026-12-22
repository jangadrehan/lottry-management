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
        Schema::table('winners', function (Blueprint $table) {
            $table->string('dispatch_bill_no')->nullable()->after('ticket_number');
            $table->integer('dispatch_modify_total')->default(1)->after('dispatch_bill_no');
            $table->integer('dispatch_sent')->default(0)->after('dispatch_modify_total');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('winners', function (Blueprint $table) {
            $table->dropColumn(['dispatch_bill_no', 'dispatch_modify_total', 'dispatch_sent']);
        });
    }
};
