<?php
// app/Models/AdminRole.php

namespace App\Models;

use App\Traits\LogsActivity;

use Illuminate\Database\Eloquent\Model;

class AdminRole extends Model
{
    use LogsActivity;

    protected $table = 'admin_roles';

    protected $fillable = [
        'admin_id',
        'role_id',
        'role_record_id',
        'role_record_type',
    ];

    public function admin()
    {
        return $this->belongsTo(Admin::class);
    }

    // Polymorphic-style: returns the actual record (Management/FieldMaster/Agent/SubAgent)
    // public function roleRecord()
    // {
    //     $map = [
    //         'Management' => Management::class,
    //         'FieldMaster' => FieldMaster::class,
    //         'Agent' => Agent::class,
    //         'SubAgent' => SubAgent::class,
    //     ];

    //     $modelClass = $map[$this->role_record_type] ?? null;

    //     if (!$modelClass || !$this->role_record_id)
    //         return null;

    //     return $modelClass::find($this->role_record_id);
    // }
    public function roleRecord()
    {
        $map = [
            'Management' => Management::class,
            'FieldMaster' => FieldMaster::class,
            'Agent' => Agent::class,
            'SubAgent' => SubAgent::class,
        ];

        $modelClass = $map[$this->role_record_type] ?? null;

        if (!$modelClass || !$this->role_record_id)
            return null;

        return $modelClass::withTrashed()->find($this->role_record_id); // ✅ withTrashed added
    }

    public function getActivityLabel(): ?string
    {
        return 'Role Assignment #' . $this->id;
    }
}
