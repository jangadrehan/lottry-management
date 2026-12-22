<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('commission_rates', function (Blueprint $table) {
            // 1. id (bigint 20, unsigned, auto_increment)
            $table->id(); 
            
            // 2 & 3. owner_type (varchar 191) and owner_id (bigint 20 unsigned)
            // Laravel's morphs() helper creates both of these automatically for you!
            $table->morphs('owner'); 
            
            // 4. scheme_id (bigint 20 unsigned)
            $table->unsignedBigInteger('scheme_id');
            
            // 5. commission (decimal 10,2, default 0.00)
            $table->decimal('commission', 10, 2)->default(0.00);
            
            // 6 & 7. created_at and updated_at (timestamp, nullable)
            $table->timestamps(); 
        });
    }

    public function down()
    {
        Schema::dropIfExists('commission_rates');
    }
};