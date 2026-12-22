<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Traits\LogsActivity;

class Agent extends Model
{
    use HasFactory, SoftDeletes, LogsActivity;

    public static bool $skipAdminSync = false;

    protected $fillable = [
        'scheme_id',
        'user_id',
        'field_master_id',
        'agent_code',
        'name',
        'phone',
        'village',
        'address',
        'commission',
        'photo',
        'is_active',
        'is_promoted',
        'promoted_to_id',
        'promoted_to_type',
        'promoted_from_type',
        'promoted_from_id',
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

    public function fieldMaster()
    {
        return $this->belongsTo(FieldMaster::class, 'field_master_id');
    }

    public function subAgents()
    {
        return $this->hasMany(SubAgent::class, 'agent_id');
    }

    // ✅ ADDED — matches SubAgent's pattern exactly
    public function commissionRates()
    {
        return $this->hasMany(CommissionRate::class, 'owner_id')->where('owner_type', 'Agent');
    }

    public function commissionForScheme(int $schemeId): float
    {
        $rate = $this->commissionRates()->where('scheme_id', $schemeId)->first();
        return $rate ? (float) $rate->commission : (float) $this->commission;
    }

    protected static function booted()
    {

        static::addGlobalScope('not_promoted', function ($query) {
            $query->where('is_promoted', false);
        });
        static::deleting(function ($agent) {
            if (!static::$skipAdminSync && $agent->user_id) {
                $admin = Admin::withTrashed()->find($agent->user_id);
                if ($admin) {
                    $admin->adminRoles()->where('role_id', 5)->delete();
                    if ($admin->adminRoles()->count() === 0) {
                        $admin->tokens()->delete();
                        $agent->isForceDeleting() ? $admin->forceDelete() : $admin->delete();
                    }
                }
            }
            if ($agent->isForceDeleting()) {
                SubAgent::withTrashed()->where('agent_id', $agent->id)->forceDelete();
            } else {
                $agent->subAgents()->delete();
            }
        });

        static::restoring(function ($agent) {
            if (!static::$skipAdminSync && $agent->user_id) {
                Admin::withTrashed()->find($agent->user_id)?->restore();
            }
            SubAgent::withTrashed()->where('agent_id', $agent->id)->restore();
        });
    }

    public function getActivityLabel(): ?string
    {
        return $this->name;
    }
}