<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('subscriptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sub_agent_id')->constrained('sub_agents')->onDelete('cascade');
            $table->foreignId('scheme_id')->nullable()->constrained('schemes')->onDelete('set null');
            $table->integer('draw_number');           // Draw 1, Draw 2 ...
            $table->integer('ticket_count')->default(0);
            $table->decimal('ticket_price', 10, 2)->default(0);   // price per ticket
            $table->decimal('total_amount', 10, 2)->default(0);   // ticket_count * ticket_price
            $table->decimal('commission', 10, 2)->default(0);     // deducted
            $table->decimal('rent', 10, 2)->default(0);           // deducted
            $table->decimal('advance_balance', 10, 2)->default(0);// added (carry forward)
            $table->decimal('net_total', 10, 2)->default(0);      // total_amount - commission - rent + advance
            $table->decimal('deposit', 10, 2)->default(0);        // amount paid
            $table->decimal('remaining', 10, 2)->default(0);      // net_total - deposit
            $table->date('payment_date')->nullable();
            $table->text('notes')->nullable();
            $table->softDeletes();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('subscriptions');
    }
};