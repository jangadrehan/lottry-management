<?php


namespace App\Models;

use App\Traits\LogsActivity;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class Registration extends Authenticatable
{
    use LogsActivity;

    use HasApiTokens, Notifiable;

    protected $table = 'registrations';

    protected $fillable = [
        'name',
        'surname',
        'email',
        'mobile',
        'dob',
        'gender',
        'password',
        'address',
        'state',
        'city',
        'pincode',
        'ciap',
        'status',
        'aadhaar_image',
        'pan_image',
        'profile_image',
        'otp_code',
        'otp_expires_at',
        'login_expires_at',
        'membership_id',
        'invoice_number',
        // ✅ NEW
        'certificate_url',
        'invoice_url',
        'start_date',
        'approved_at',
    ];

    protected $hidden = [
        'password',
        'otp_code',
        'remember_token',
    ];

    protected $casts = [
        'dob'              => 'date',
        'otp_expires_at'   => 'datetime',
        'login_expires_at' => 'datetime',
        'approved_at'      => 'datetime',
        'start_date'       => 'datetime',
        'created_at'       => 'datetime',
        'updated_at'       => 'datetime',
    ];

    // ✅ Auto bcrypt password
    public function setPasswordAttribute($value): void
    {
        if (empty($value)) return;

        if (is_string($value) && preg_match('/^\$2y\$/', $value)) {
            $this->attributes['password'] = $value;
            return;
        }

        $this->attributes['password'] = bcrypt($value);
    }

    // ✅ Relations
    public function payments()
    {
        return $this->hasMany(Payment::class, 'user_id');
    }

    // ✅ NEW: Impersonate tokens relation
    public function impersonateTokens()
    {
        return $this->hasMany(ImpersonateToken::class, 'target_user_id');
    }

    // ✅ Accessors
    public function getProfileImageUrlAttribute(): ?string
    {
        if (!$this->profile_image) return null;
        return asset('storage/' . $this->profile_image);
    }

    // ✅ NEW: Certificate URL accessor
    public function getCertificateUrlFullAttribute(): ?string
    {
        if (!$this->certificate_url) return null;
        return asset('storage/' . $this->certificate_url);
    }

    // ✅ NEW: Invoice URL accessor
    public function getInvoiceUrlFullAttribute(): ?string
    {
        if (!$this->invoice_url) return null;
        return asset('storage/' . $this->invoice_url);
    }

    // ✅ NEW: Check membership active hai ya nahi
    public function isApproved(): bool
    {
        return $this->status === 'paid' && !is_null($this->approved_at);
    }

    // ✅ NEW: Check OTP valid hai
    public function isOtpValid(string $otp): bool
    {
        return $this->otp_code === $otp
            && $this->otp_expires_at
            && $this->otp_expires_at->isFuture();
    }
    public function getActivityLabel(): string
    {
        return $this->name;
    }
}
