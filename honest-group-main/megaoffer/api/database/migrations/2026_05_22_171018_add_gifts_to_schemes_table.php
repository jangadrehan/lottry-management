<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddGiftsToSchemesTable extends Migration
{
    public function up()
    {
        Schema::table('schemes', function (Blueprint $table) {
            $table->json('gifts')->nullable()->after('draw_location');
        });
    }

    public function down()
    {
        Schema::table('schemes', function (Blueprint $table) {
            $table->dropColumn('gifts');
        });
    }
}