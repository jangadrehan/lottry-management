<?php

namespace App\Models;

use App\Traits\LogsActivity;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class ExpenseCategory extends Model
{
    use HasFactory, LogsActivity;

    protected $fillable = ['name', 'slug', 'description'];

    // Auto-generate slug when creating or updating
    protected static function boot()
    {
        parent::boot();

        static::saving(function ($category) {
            if (empty($category->slug) || $category->isDirty('name')) {
                $category->slug = Str::slug($category->name);
            }
        });
    }

    public function expenses()
    {
        return $this->hasMany(Expense::class, 'category_id');
    }

    public function getActivityLabel(): ?string
    {
        return $this->name;
    }
}
