<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\LogsActivity;

class Message extends Model
{
    use LogsActivity;

    protected $fillable = ['target_group', 'message', 'sent_by'];

    public function sender()
    {
        return $this->belongsTo(Admin::class, 'sent_by');
    }

    public function getActivityLabel(): ?string
    {
        return 'Message #' . $this->id;
    }
}