<?php
namespace App\Models;
 
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Traits\LogsActivity;
 
class Slider extends Model
{
    use LogsActivity;

    protected $fillable = ['name', 'is_active'];
    protected $casts = ['is_active' => 'boolean'];
 
    public function slides(): HasMany
    {
        return $this->hasMany(SliderSlide::class)->orderBy('sort_order');
    }

    public function getActivityLabel(): ?string
    {
        return $this->name;
    }
}