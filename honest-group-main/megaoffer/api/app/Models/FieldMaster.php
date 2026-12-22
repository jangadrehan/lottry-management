<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Traits\LogsActivity;

class FieldMaster extends Model
{
    use HasFactory, SoftDeletes, LogsActivity;

    public static bool $skipAdminSync = false;

    // 👇 CHANGE HERE: Add promoted_from fields
    protected $fillable = [
        'scheme_id',            // ✅ ADD THIS LINE
        'user_id',
        'management_id',
        'fm_code',
        'name',
        'phone',
        'village',
        'address',
        'commission',
        'photo',
        'is_active',
        'is_promoted',
        'promoted_to_management_id',
        'promoted_to_type',
        'promoted_from_type',   // ✅ ADD THIS
        'promoted_from_id',     // ✅ ADD THIS
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'commission' => 'decimal:2',
        'is_promoted' => 'boolean',
    ];

    public function scheme()
    {
        return $this->belongsTo(Scheme::class, 'scheme_id');
    } 

    public function user()
    {
        return $this->belongsTo(Admin::class, 'user_id');
    }

    public function admin()
    {
        return $this->belongsTo(Admin::class, 'user_id');
    }

    public function management()
    {
        return $this->belongsTo(Management::class, 'management_id');
    }

    public function agents()
    {
        return $this->hasMany(Agent::class, 'field_master_id');
    }

    // 👇 CHANGE HERE: You must keep the scope, but we fix the controller to bypass it
    protected static function booted()
    {
        static::addGlobalScope('not_promoted', function ($query) {
            $query->where('is_promoted', false);
        });

        static::deleting(function ($fieldMaster) {
            if (!static::$skipAdminSync && $fieldMaster->user_id) {
                $admin = Admin::withTrashed()->find($fieldMaster->user_id);
                if ($admin) {
                    $admin->adminRoles()->where('role_id', 4)->delete();
                    if ($admin->adminRoles()->count() === 0) {
                        $admin->tokens()->delete();
                        $fieldMaster->isForceDeleting() ? $admin->forceDelete() : $admin->delete();
                    }
                }
            }
            if ($fieldMaster->isForceDeleting()) {
                Agent::withTrashed()->where('field_master_id', $fieldMaster->id)->forceDelete();
            } else {
                $fieldMaster->agents()->delete();
            }
        });

        static::restoring(function ($fieldMaster) {
            if (!static::$skipAdminSync && $fieldMaster->user_id) {
                Admin::withTrashed()->find($fieldMaster->user_id)?->restore();
            }
            Agent::withTrashed()->where('field_master_id', $fieldMaster->id)->restore();
        });
    }
    public function commissionRates()
{
    return $this->hasMany(\App\Models\CommissionRate::class, 'owner_id')->where('owner_type', 'FieldMaster');
}

public function commissionForScheme(int $schemeId): float
{
    $rate = $this->commissionRates()->where('scheme_id', $schemeId)->first();
    return $rate ? (float) $rate->commission : (float) $this->commission;
}

    public function getActivityLabel(): ?string
    {
        return $this->name;
    }
}