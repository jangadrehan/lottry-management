<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Traits\LogsActivity;

class Management extends Model
{
    use HasFactory, SoftDeletes, LogsActivity;

    public static bool $skipAdminSync = false;

    protected $table = 'managements';
    protected $fillable = [
        'scheme_id', // ✅ ADD THIS LINE
        'user_id',
        'management_code',
        'name',
        'address',
        'mobile',
        'city',
        'photo',
        'commission',
        'is_active',
        'promoted_from_type',
        'promoted_from_id',
        'is_promoted',
        'promoted_to_type',
        'promoted_to_id',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'commission' => 'decimal:2',
        'is_promoted' => 'boolean',
    ];

    // ✅ Added: User Relationship so $this->user doesn't return null
    public function scheme()
    {
        return $this->belongsTo(Scheme::class);
    }
    public function user()
    {
        return $this->belongsTo(Admin::class, 'user_id');
    }

    public function fieldMasters()
    {
        return $this->hasMany(FieldMaster::class, 'management_id');
    }

    protected static function booted()
    {
        static::deleting(function ($management) {
            if (!static::$skipAdminSync && $management->user_id) {
                $admin = Admin::withTrashed()->find($management->user_id);
                if ($admin) {
                    $admin->adminRoles()->where('role_id', 3)->delete();
                    if ($admin->adminRoles()->count() === 0) {
                        $admin->tokens()->delete();
                        $management->isForceDeleting() ? $admin->forceDelete() : $admin->delete();
                    }
                }
            }
            if ($management->isForceDeleting()) {
                FieldMaster::withTrashed()->where('management_id', $management->id)->forceDelete();
            } else {
                $management->fieldMasters()->delete();
            }
        });

        static::restoring(function ($management) {
            if (!static::$skipAdminSync && $management->user_id) {
                Admin::withTrashed()->find($management->user_id)?->restore();
            }
            FieldMaster::withTrashed()->where('management_id', $management->id)->restore();
        });
    }

    public function getActivityLabel(): ?string
    {
        return $this->name;
    }
}