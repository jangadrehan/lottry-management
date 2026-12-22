<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;
use App\Traits\LogsActivity;

class Expense extends Model
{
    use HasFactory, LogsActivity;

    protected $fillable = [
        'category_id',
        'name',
        'amount',
        'expense_date',
        'reference_number',
        'vendor_name',
        'vendor_contact',
        'description',
        'notes',
        'receipt',
        'tags'
    ];

    // Automatically cast the tags JSON back to a PHP array
    protected $casts = [
        'tags' => 'array',
        'expense_date' => 'date:Y-m-d',
    ];

    public function category()
    {
        return $this->belongsTo(ExpenseCategory::class, 'category_id');
    }

    // Accessor to return the full URL of the receipt for the frontend
    public function getReceiptAttribute($value)
    {
        return $value ? url(Storage::url($value)) : null;
    }

    public function getActivityLabel(): ?string
    {
        return $this->name;
    }
}