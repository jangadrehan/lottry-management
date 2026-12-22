<?php

namespace App\Models;

use App\Traits\LogsActivity;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class AllowedIp extends Model
{
    use HasFactory, LogsActivity;

    protected $table = 'allowed_ips';

    protected $fillable = [
        'ip_address',
        'label',
        'is_active',
        'added_by',
        'last_accessed_at',
    ];

    protected $casts = [
        'is_active'         => 'boolean',
        'last_accessed_at'  => 'datetime',
    ];

    // ----------------------------------------------------------------
    // Scopes
    // ----------------------------------------------------------------

    /** Only IPs that are active */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /** Only IPs that are inactive / pending approval */
    public function scopeInactive($query)
    {
        return $query->where('is_active', false);
    }

    // ----------------------------------------------------------------
    // Static helpers
    // ----------------------------------------------------------------

    /**
     * Check if a given IP address is in the DB AND active.
     */
    public static function isAllowed(string $ip): bool
    {
        return static::where('ip_address', $ip)
            ->where('is_active', true)
            ->exists();
    }

    /**
     * Check if a given IP exists in the DB (active or not).
     */
    public static function isKnown(string $ip): bool
    {
        return static::where('ip_address', $ip)->exists();
    }

    /**
     * Record the IP if it is new (not yet in the DB) so the admin can
     * review and approve it later. Returns the model instance.
     */
    public static function registerAttempt(string $ip): static
    {
        return static::firstOrCreate(
            ['ip_address' => $ip],
            ['is_active' => false]
        );
    }

    /**
     * Touch the last_accessed_at timestamp for an active IP.
     */
    public static function touchAccess(string $ip): void
    {
        static::where('ip_address', $ip)
            ->update(['last_accessed_at' => now()]);
    }

    public function getActivityLabel(): ?string
    {
        return $this->ip_address;
    }
}
