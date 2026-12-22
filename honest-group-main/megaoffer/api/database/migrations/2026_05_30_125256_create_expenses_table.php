<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('expenses', function (Blueprint $table) {
            $table->id();
            // Cascade delete will delete expenses if the parent category is deleted
            $table->foreignId('category_id')->constrained('expense_categories')->onDelete('cascade');
            $table->string('name');
            $table->decimal('amount', 12, 2);
            $table->date('expense_date');
            $table->string('reference_number')->nullable();
            $table->string('vendor_name')->nullable();
            $table->string('vendor_contact')->nullable();
            $table->text('description')->nullable();
            $table->text('notes')->nullable();
            $table->string('receipt')->nullable(); // File path
            $table->json('tags')->nullable(); // Stores the JSON array of tag IDs
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('expenses');
    }
};