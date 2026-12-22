<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
 
return new class extends Migration
{
    public function up()
    {
        Schema::table('field_masters', function (Blueprint $table) {
            // Adds the scheme_id column. Using nullable() prevents errors with existing rows.
            $table->unsignedBigInteger('scheme_id')->nullable()->after('id');
        });
    }
 
    public function down()
    {
        Schema::table('field_masters', function (Blueprint $table) {
            $table->dropColumn('scheme_id');
        });
    }
};
