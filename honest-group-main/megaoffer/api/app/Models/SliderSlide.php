<?php
namespace App\Models;
 
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;
 
class SliderSlide extends Model
{
    protected $fillable = [
        'slider_id', 'title_en', 'title_gu',
        'subtitle_en', 'subtitle_gu',
        'image_path', 'link_url',
        'sort_order', 'is_active',
    ];
 
    protected $casts = ['is_active' => 'boolean'];
 
    protected $appends = ['image_url'];
 
    public function getImageUrlAttribute(): ?string
    {
        return $this->image_path
            ? Storage::url($this->image_path)
            : null;
    }
}