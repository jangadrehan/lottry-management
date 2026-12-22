<?php

namespace App\Models;

use App\Traits\LogsActivity;

use Illuminate\Database\Eloquent\Model;

class Complaint extends Model
{
    use LogsActivity;

    protected $fillable = ['user_id', 'scheme_id', 'subject', 'phone', 'message'];

    public function user()
    {
        return $this->belongsTo(Admin::class);
    }

    public function scheme()
    {
        return $this->belongsTo(Scheme::class);
    }

    public function getActivityLabel(): ?string
    {
        return $this->subject;
    }
}
