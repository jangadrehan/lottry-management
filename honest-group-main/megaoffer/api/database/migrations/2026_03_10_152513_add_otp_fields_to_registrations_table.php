<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('registrations', function (Blueprint $table) {
            if (!Schema::hasColumn('registrations', 'otp_code')) {
                $table->text('otp_code')->nullable()->after('password');
            }

            if (!Schema::hasColumn('registrations', 'otp_expires_at')) {
                $table->timestamp('otp_expires_at')->nullable()->after('otp_code');
            }

            if (!Schema::hasColumn('registrations', 'login_expires_at')) {
                $table->timestamp('login_expires_at')->nullable()->after('approved_at');
            }
        });
    }

    public function down(): void
    {
        Schema::table('registrations', function (Blueprint $table) {
            $columns = [];

            if (Schema::hasColumn('registrations', 'otp_code')) {
                $columns[] = 'otp_code';
            }

            if (Schema::hasColumn('registrations', 'otp_expires_at')) {
                $columns[] = 'otp_expires_at';
            }

            if (Schema::hasColumn('registrations', 'login_expires_at')) {
                $columns[] = 'login_expires_at';
            }

            if (!empty($columns)) {
                $table->dropColumn($columns);
            }
        });
    }
};