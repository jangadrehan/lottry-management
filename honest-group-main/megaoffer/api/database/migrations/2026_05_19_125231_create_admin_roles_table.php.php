<?php
// database/migrations/xxxx_create_admin_roles_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('admin_roles', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('admin_id');
            $table->unsignedTinyInteger('role_id'); // 1=SuperAdmin,2=Staff,3=Mgmt,4=FM,5=Agent,6=SubAgent
            $table->unsignedBigInteger('role_record_id')->nullable(); // managements.id / field_masters.id etc
            $table->string('role_record_type')->nullable();           // 'Management','FieldMaster','Agent','SubAgent'
            $table->timestamps();

            $table->foreign('admin_id')->references('id')->on('admin')->cascadeOnDelete();
            $table->unique(['admin_id', 'role_id']); // ek admin ko ek role ek baar
        });

        // admin table mein role_id ko optional karo (backward compat ke liye rakho)
        Schema::table('admin', function (Blueprint $table) {
            $table->unsignedTinyInteger('role_id')->default(1)->change();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('admin_roles');
    }
};