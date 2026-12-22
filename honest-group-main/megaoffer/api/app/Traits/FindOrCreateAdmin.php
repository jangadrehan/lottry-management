<?php
// app/Traits/FindOrCreateAdmin.php

namespace App\Traits;

use App\Models\Admin;
use App\Models\AdminRole;
use Illuminate\Support\Facades\Hash;

trait FindOrCreateAdmin
{
    /**
     * Email ya phone se existing admin dhundo, nahi mila to naya banao.
     * Fir role pivot add/update karo.
     */
    protected function findOrCreateAdminWithRole(
        string $name,
        ?string $email,
        ?string $password,
        int $roleId,
        int $roleRecordId,
        string $roleRecordType,
        ?string $phone = null
    ): Admin {
        $email = $email ?: (($phone ?? uniqid('user_')) . '@megaoffer.local');
        $digits = $phone ? preg_replace('/\D/', '', $phone) : null;
        if (!$digits && str_contains($email, '@')) {
            $prefix = explode('@', $email)[0];
            $extracted = preg_replace('/\D/', '', $prefix);
            if (!empty($extracted)) {
                $digits = $extracted;
            }
        }

        // 1. Admin find or create (check trashed admins too to avoid duplicate key violations)
        $admin = Admin::withTrashed()
            ->where('email', $email)
            ->when($digits, function ($q) use ($digits) {
                $q->orWhere(function ($sub) use ($digits) {
                    $sub->where('phone', $digits)
                        ->orWhere('phone', '+91' . $digits)
                        ->orWhere('phone', '91' . $digits)
                        ->orWhere('phone', 'LIKE', '%' . $digits);
                });
            })
            ->first();

        if (!$admin) {
            $admin = Admin::create([
                'name' => $name,
                'email' => $email,
                'phone' => $digits ?: $phone,
                'password' => Hash::make($password ?: '123456'),
                'role_id' => $roleId, // primary role (first one)
            ]);
        } else {
            if ($admin->trashed()) {
                $admin->restore();
            }
            $updateData = [];
            if (!empty($password)) {
                $updateData['password'] = Hash::make($password);
            }
            if (!empty($digits)) {
                $updateData['phone'] = $digits;
            }
            if (!empty($updateData)) {
                $admin->update($updateData);
            }
        }

        // 2. Role pivot add / update
        AdminRole::updateOrCreate(
            [
                'admin_id' => $admin->id,
                'role_id' => $roleId,
            ],
            [
                'role_record_id' => $roleRecordId,
                'role_record_type' => $roleRecordType,
            ]
        );

        // Ensure admin.role_id in DB is the maximum role (lowest role_id integer)
        $highestRoleId = (int) ($admin->adminRoles()->min('role_id') ?: $roleId);
        if ((int) $admin->role_id !== $highestRoleId) {
            $admin->update(['role_id' => $highestRoleId]);
        }

        return $admin;
    }
}

//         return $admin;
//     }
// }