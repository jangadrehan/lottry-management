<?php

namespace App\Traits;

use App\Models\ActivityLog;
use Illuminate\Database\Eloquent\Model;

/**
 * LogsActivity Trait
 */
trait LogsActivity
{
    public static function bootLogsActivity(): void
    {
        // ── CREATED ──
        static::created(function (Model $model) {
            static::writeLog($model, 'created', [], $model->getAttributes());
        });

        // ── UPDATED ──
        static::updated(function (Model $model) {
            // Inside updated event, getDirty() is empty. We must use getChanges().
            $changed = $model->getChanges();
            
            // Remove 'updated_at' from the changes array
            if (isset($changed['updated_at'])) {
                unset($changed['updated_at']);
            }
            
            $ignored = $model->getActivityIgnoredFields();
            foreach ($ignored as $field) {
                if (isset($changed[$field])) {
                    unset($changed[$field]);
                }
            }

            if (empty($changed)) {
                return; // nothing meaningful changed
            }

            // getOriginal() inside 'updated' still holds the old values
            $old = [];
            foreach ($changed as $key => $newValue) {
                $old[$key] = $model->getOriginal($key);
            }

            static::writeLog($model, 'updated', $old, $changed);
        });

        // ── DELETED ──
        static::deleted(function (Model $model) {
            static::writeLog($model, 'deleted', $model->getOriginal(), []);
        });
    }

    public function getActivityLabel(): ?string
    {
        return $this->name
            ?? $this->scheme_name
            ?? $this->title
            ?? $this->prize_name
            ?? $this->ticket_no
            ?? ('ID: ' . $this->getKey());
    }

    public function getActivityIgnoredFields(): array
    {
        return ['updated_at', 'created_at', 'remember_token', 'password'];
    }

    protected static function writeLog(Model $model, string $action, array $oldValues, array $newValues): void
    {
        try {
            $admin = null;
            if (function_exists('auth')) {
                $admin = auth('admin')->user() ?? auth('sanctum')->user() ?? auth()->user();
            }

            $ip = null;
            $userAgent = null;
            if (function_exists('request')) {
                try {
                    $ip = request()->ip();
                    $userAgent = request()->userAgent();
                } catch (\Throwable $e) {}
            }

            $modelType = class_basename(get_class($model));

            ActivityLog::create([
                'admin_id'     => $admin?->id,
                'admin_name'   => $admin?->name ?? 'System',
                'action'       => $action,
                'model_type'   => $modelType,
                'model_id'     => $model->getKey(),
                'record_label' => $model->getActivityLabel(),
                'old_values'   => !empty($oldValues) ? $oldValues : null,
                'new_values'   => !empty($newValues) ? $newValues : null,
                'ip_address'   => $ip,
                'user_agent'   => $userAgent,
                'created_at'   => now(),
            ]);
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('ActivityLog failed: ' . $e->getMessage());
        }
    }
}
