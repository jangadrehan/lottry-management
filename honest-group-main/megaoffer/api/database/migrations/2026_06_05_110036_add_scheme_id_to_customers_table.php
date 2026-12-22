<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up()
    {
        Schema::table('customers', function (Blueprint $table) {
            // sub_agent_id ke baad scheme_id add kar rahe hain. 
            // nullable isliye rakha hai taaki purane records crash na hon.
            $table->unsignedBigInteger('scheme_id')->nullable()->after('sub_agent_id');
        });
    }

    public function down()
    {
        Schema::table('customers', function (Blueprint $table) {
            $table->dropColumn('scheme_id');
        });
    }
};
