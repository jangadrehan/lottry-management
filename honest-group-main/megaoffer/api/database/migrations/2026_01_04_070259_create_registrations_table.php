<?php


use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {

    public function up(): void
    {
        Schema::create('registrations', function (Blueprint $table) {

            $table->id();

            $table->string('mobile', 10);
            $table->string('surname');
            $table->string('name');
            $table->date('dob');
            $table->enum('gender', ['Male', 'Female']);

            $table->string('email')->unique();
            $table->string('password');

            $table->text('address');
            $table->string('state');
            $table->string('city');
            $table->string('pincode', 10);

            $table->string('ciap')->nullable();

            // Document images
            $table->string('aadhaar_image')->nullable();
            $table->string('pan_image')->nullable();
            $table->string('profile_image')->nullable();

            $table->enum('status', ['pending', 'paid'])->default('pending');

            // GPICC Membership Number
            $table->string('membership_id')->nullable()->unique();

            // Invoice Number
            $table->string('invoice_number')->nullable()->unique();

            // ✅ NEW: Certificate & Invoice file paths
            $table->string('certificate_url')->nullable();
            $table->string('invoice_url')->nullable();

            // ✅ NEW: Membership start date
            $table->timestamp('start_date')->nullable();

            // Approval timestamp
            $table->timestamp('approved_at')->nullable();

            // ✅ NEW: Remember token (Authenticatable ke liye)
            $table->rememberToken();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('registrations');
    }
};




// use Illuminate\Database\Migrations\Migration;
// use Illuminate\Database\Schema\Blueprint;
// use Illuminate\Support\Facades\Schema;

// return new class extends Migration {

//     public function up(): void
//     {
//         Schema::create('registrations', function (Blueprint $table) {

//             $table->id();

//             $table->string('mobile', 10);
//             $table->string('surname');
//             $table->string('name');
//             $table->date('dob');
//             $table->enum('gender', ['Male', 'Female']);

//             $table->string('email')->unique();
//             $table->string('password');

//             $table->text('address');
//             $table->string('state');
//             $table->string('city');
//             $table->string('pincode', 10);

//             $table->string('ciap')->nullable();

//             // Document images
//             $table->string('aadhaar_image')->nullable();
//             $table->string('pan_image')->nullable();
//             $table->string('profile_image')->nullable();

//             $table->enum('status', ['pending', 'paid'])->default('pending');

//             // ✅ GPICC Membership Number — auto-assigned on approval (GPICC-1, GPICC-2...)
//             $table->string('membership_id')->nullable()->unique();

//             // ✅ Invoice Number — auto-assigned on approval (INV-0001, INV-0002...)
//             $table->string('invoice_number')->nullable()->unique();

//             // ✅ Approval timestamp
//             $table->timestamp('approved_at')->nullable();

//             $table->timestamps();
//         });
//     }

//     public function down(): void
//     {
//         Schema::dropIfExists('registrations');
//     }
// };
