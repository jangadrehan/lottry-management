<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Traits\LogsActivity;

class SubAgent extends Model
{
    use HasFactory, SoftDeletes, LogsActivity;

    public static bool $skipAdminSync = false; // ✅ Flag

    protected $fillable = [
        'user_id',
        'agent_id',
        'sub_agent_code',
        'name',
        'phone',
        'village',
        'address',
        'commission',
        'photo',
        'is_active',
        'is_promoted',       // ← add karo
        'promoted_to_id',    // ← add karo
        'promoted_to_type',  // ← add karo
        'promoted_from_type',  // ✅ add karo
        'promoted_from_id',    // ✅ add karo
    ];
    protected $casts = ['is_active' => 'boolean', 'commission' => 'decimal:2', 'is_promoted' => 'boolean',];

    public function agent()
    {
        return $this->belongsTo(Agent::class);
    }

    public function fieldMaster()
    {
        return $this->hasOneThrough(
            FieldMaster::class,
            Agent::class,
            'id',
            'id',
            'agent_id',
            'field_master_id'
        );
    }

    public function customers()
    {
        return $this->hasMany(Customer::class);
    }

    public function subscriptions()
    {
        return $this->hasMany(Subscription::class);
    }

    protected static function booted()
    {
        static::addGlobalScope('not_promoted', function ($query) {
            $query->where('is_promoted', false);
        });
        static::deleting(function ($subAgent) {
            if (!static::$skipAdminSync && $subAgent->user_id) {
                $admin = Admin::withTrashed()->find($subAgent->user_id);
                if ($admin) {
                    $admin->adminRoles()->where('role_id', 6)->delete();
                    if ($admin->adminRoles()->count() === 0) {
                        $admin->tokens()->delete();
                        $subAgent->isForceDeleting() ? $admin->forceDelete() : $admin->delete();
                    }
                }
            }
            if ($subAgent->isForceDeleting()) {
                Customer::withTrashed()->where('sub_agent_id', $subAgent->id)->forceDelete();
            } else {
                $subAgent->customers()->delete();
            }
        });

        static::restoring(function ($subAgent) {
            if (!static::$skipAdminSync && $subAgent->user_id) {
                Admin::withTrashed()->find($subAgent->user_id)?->restore();
            }
            Customer::withTrashed()->where('sub_agent_id', $subAgent->id)->restore();
        });
    }
    public function commissionRates()
    {
    return $this->hasMany(CommissionRate::class, 'owner_id')->where('owner_type', 'SubAgent');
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