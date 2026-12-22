<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // Add address to managements table
        if (!Schema::hasColumn('managements', 'address')) {
            Schema::table('managements', function (Blueprint $table) {
                $table->text('address')->nullable()->after('city');
            });
        }

        // Add address to field_masters table
        if (!Schema::hasColumn('field_masters', 'address')) {
            Schema::table('field_masters', function (Blueprint $table) {
                $table->text('address')->nullable()->after('village');
            });
        }

        // Add address to agents table
        if (!Schema::hasColumn('agents', 'address')) {
            Schema::table('agents', function (Blueprint $table) {
                $table->text('address')->nullable()->after('village');
            });
        }

        // Add address to sub_agents table
        if (!Schema::hasColumn('sub_agents', 'address')) {
            Schema::table('sub_agents', function (Blueprint $table) {
                $table->text('address')->nullable()->after('village');
            });
        }

        // Add address to customers table
        if (!Schema::hasColumn('customers', 'address')) {
            Schema::table('customers', function (Blueprint $table) {
                $table->text('address')->nullable()->after('village');
            });
        }
    }

    public function down(): void
    {
        Schema::table('managements', function (Blueprint $table) {
            $table->dropColumn('address');
        });

        Schema::table('field_masters', function (Blueprint $table) {
            $table->dropColumn('address');
        });

        Schema::table('agents', function (Blueprint $table) {
            $table->dropColumn('address');
        });

        Schema::table('sub_agents', function (Blueprint $table) {
            $table->dropColumn('address');
        });

        Schema::table('customers', function (Blueprint $table) {
            $table->dropColumn('address');
        });
    }
};