<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */

    public function up()
{
    Schema::table('managements', function (Blueprint $table) {
        // Adds the scheme_id column. 
        // We use nullable() just in case you have existing records so it doesn't crash.
        $table->unsignedBigInteger('scheme_id')->nullable()->after('id');
        
        // Optional: If you want to make it a strict foreign key that links to the schemes table
        // $table->foreign('scheme_id')->references('id')->on('schemes')->onDelete('cascade');
    });
}

public function down()
{
    Schema::table('managements', function (Blueprint $table) {
        // Optional: If you uncommented the foreign key line above, you need to drop it here first
        // $table->dropForeign(['scheme_id']);
        
        $table->dropColumn('scheme_id');
    });
}
};
