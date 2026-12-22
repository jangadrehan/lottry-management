<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Slider;
use App\Models\SliderSlide;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class SliderController extends Controller
{
    // GET /api/public/sliders — no auth, frontend use
    public function publicIndex()
    {
        $sliders = Slider::with([
            'slides' => function ($q) {
                $q->where('is_active', true)->orderBy('sort_order');
            }
        ])->where('is_active', true)->get();

        return response()->json(['data' => $sliders]);
    }

    // GET /api/admin/sliders
    public function index()
    {
        $sliders = Slider::with('slides')->latest()->get();
        return response()->json(['data' => $sliders]);
    }

    // GET /api/admin/sliders/{id}
    public function show($id)
    {
        $slider = Slider::with('slides')->findOrFail($id);
        return response()->json(['data' => $slider]);
    }

    // POST /api/admin/sliders
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'slides' => 'required|array|min:1',
            'slides.*.title_en' => 'nullable|string|max:255',
            'slides.*.title_gu' => 'nullable|string|max:255',
            'slides.*.subtitle_en' => 'nullable|string|max:255',
            'slides.*.subtitle_gu' => 'nullable|string|max:255',
            'slides.*.image' => 'required|image|mimes:jpeg,png,jpg,webp|max:4096',
            'slides.*.link_url' => 'nullable|string|max:500',
            'slides.*.sort_order' => 'nullable|integer|min:1',
            'slides.*.is_active' => 'nullable|in:0,1',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        DB::beginTransaction();
        try {
            $slider = Slider::create([
                'name' => $request->name,
                'is_active' => true,
            ]);

            $slidesData = $request->input('slides', []);

            foreach ($slidesData as $index => $slideData) {
                $imagePath = null;

                // ✅ Per-index file fetch — wildcard index misalignment fix
                if ($request->hasFile("slides.{$index}.image")) {
                    $imagePath = $request->file("slides.{$index}.image")
                        ->store('sliders', 'public');
                }

                $slider->slides()->create([
                    'title_en' => $slideData['title_en'] ?? null,
                    'title_gu' => $slideData['title_gu'] ?? null,
                    'subtitle_en' => $slideData['subtitle_en'] ?? null,
                    'subtitle_gu' => $slideData['subtitle_gu'] ?? null,
                    'link_url' => $slideData['link_url'] ?? null,
                    'sort_order' => $slideData['sort_order'] ?? ($index + 1),
                    'is_active' => isset($slideData['is_active']) ? (bool) $slideData['is_active'] : true,
                    'image_path' => $imagePath,
                ]);
            }

            DB::commit();
            return response()->json([
                'data' => $slider->load('slides'),
                'message' => 'Slider created successfully'
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Failed to create slider',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // POST /api/admin/sliders/{id}  (with _method=PUT)
    public function update(Request $request, $id)
    {
        $slider = Slider::findOrFail($id);

        // ✅ Complete validation (store ke jaisa)
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'slides' => 'nullable|array',
            'slides.*.id' => 'nullable|integer',
            'slides.*.title_en' => 'nullable|string|max:255',
            'slides.*.title_gu' => 'nullable|string|max:255',
            'slides.*.subtitle_en' => 'nullable|string|max:255',
            'slides.*.subtitle_gu' => 'nullable|string|max:255',
            'slides.*.image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:4096',
            'slides.*.link_url' => 'nullable|string|max:500',
            'slides.*.sort_order' => 'nullable|integer|min:1',
            'slides.*.is_active' => 'nullable|in:0,1',
            'delete_slide_ids' => 'nullable|array',
            'delete_slide_ids.*' => 'integer',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        DB::beginTransaction();
        try {
            $slider->update(['name' => $request->name]);

            if ($request->filled('delete_slide_ids')) {
                $toDelete = SliderSlide::whereIn('id', $request->delete_slide_ids)
                    ->where('slider_id', $slider->id)->get();
                foreach ($toDelete as $slide) {
                    if ($slide->image_path) {
                        Storage::disk('public')->delete($slide->image_path);
                    }
                    $slide->delete();
                }
            }

            $slidesData = $request->input('slides', []);

            foreach ($slidesData as $index => $slideData) {
                $imagePath = null;
                $slideId = $slideData['id'] ?? null;

                // ✅ Per-index file fetch
                if ($request->hasFile("slides.{$index}.image")) {
                    $imagePath = $request->file("slides.{$index}.image")
                        ->store('sliders', 'public');
                }

                $payload = [
                    'title_en' => $slideData['title_en'] ?? null,
                    'title_gu' => $slideData['title_gu'] ?? null,
                    'subtitle_en' => $slideData['subtitle_en'] ?? null,
                    'subtitle_gu' => $slideData['subtitle_gu'] ?? null,
                    'link_url' => $slideData['link_url'] ?? null,
                    'sort_order' => $slideData['sort_order'] ?? ($index + 1),
                    'is_active' => isset($slideData['is_active']) ? (bool) $slideData['is_active'] : true,
                ];

                if ($imagePath) {
                    $payload['image_path'] = $imagePath;
                }

                if ($slideId) {
                    $existing = SliderSlide::where('id', $slideId)
                        ->where('slider_id', $slider->id)->first();
                    if ($existing) {
                        if ($imagePath && $existing->image_path) {
                            Storage::disk('public')->delete($existing->image_path);
                        }
                        $existing->update($payload);
                    }
                } else {
                    // Naya slide — image required
                    $payload['image_path'] = $imagePath;
                    $slider->slides()->create($payload);
                }
            }

            DB::commit();
            return response()->json([
                'data' => $slider->load('slides'),
                'message' => 'Slider updated successfully'
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Failed to update slider',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // PATCH /api/admin/sliders/{id} — toggle active
    public function toggleActive(Request $request, $id)
    {
        $slider = Slider::findOrFail($id);
        $slider->update(['is_active' => $request->boolean('is_active')]);
        return response()->json(['data' => $slider, 'message' => 'Status updated']);
    }

    // DELETE /api/admin/sliders/{id}
    public function destroy($id)
    {
        $slider = Slider::with('slides')->findOrFail($id);

        foreach ($slider->slides as $slide) {
            if ($slide->image_path) {
                Storage::disk('public')->delete($slide->image_path);
            }
        }

        $slider->delete();

        return response()->json(['message' => 'Slider deleted successfully']);
    }
}

// namespace App\Http\Controllers\Api;

// use App\Http\Controllers\Controller;
// use App\Models\Slider;
// use App\Models\SliderSlide;
// use Illuminate\Http\Request;
// use Illuminate\Support\Facades\DB;
// use Illuminate\Support\Facades\Storage;
// use Illuminate\Support\Facades\Validator;

// class SliderController extends Controller
// {
//     // GET /api/public/sliders — no auth, frontend use
//     public function publicIndex()
//     {
//         $sliders = Slider::with([
//             'slides' => function ($q) {
//                 $q->where('is_active', true)->orderBy('sort_order');
//             }
//         ])->where('is_active', true)->get();

//         return response()->json(['data' => $sliders]);
//     }

//     // GET /api/admin/sliders
//     public function index()
//     {
//         $sliders = Slider::with('slides')->latest()->get();
//         return response()->json(['data' => $sliders]);
//     }

//     // GET /api/admin/sliders/{id}
//     public function show($id)
//     {
//         $slider = Slider::with('slides')->findOrFail($id);
//         return response()->json(['data' => $slider]);
//     }

//     // POST /api/admin/sliders
//     public function store(Request $request)
//     {
//         $validator = Validator::make($request->all(), [
//             'name' => 'required|string|max:255',
//             'slides' => 'required|array|min:1',
//             'slides.*.title_en' => 'nullable|string|max:255',
//             'slides.*.title_gu' => 'nullable|string|max:255',
//             'slides.*.subtitle_en' => 'nullable|string|max:255',
//             'slides.*.subtitle_gu' => 'nullable|string|max:255',
//             'slides.*.image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:4096',
//             'slides.*.link_url' => 'nullable|string|max:500',
//             'slides.*.sort_order' => 'nullable|integer|min:1',
//             'slides.*.is_active' => 'nullable|in:0,1',
//         ]);

//         if ($validator->fails()) {
//             return response()->json(['errors' => $validator->errors()], 422);
//         }

//         DB::beginTransaction();
//         try {
//             $slider = Slider::create([
//                 'name' => $request->name,
//                 'is_active' => true,
//             ]);

//             $uploadedImages = $request->file('slides.*.image');
//             $slidesData = $request->input('slides', []);

//             foreach ($slidesData as $index => $slideData) {
//                 $imagePath = null;

//                 if (isset($uploadedImages[$index])) {
//                     $imagePath = $uploadedImages[$index]->store('sliders', 'public');
//                 }

//                 $slider->slides()->create([
//                     'title_en' => $slideData['title_en'] ?? null,
//                     'title_gu' => $slideData['title_gu'] ?? null,
//                     'subtitle_en' => $slideData['subtitle_en'] ?? null,
//                     'subtitle_gu' => $slideData['subtitle_gu'] ?? null,
//                     'link_url' => $slideData['link_url'] ?? null,
//                     'sort_order' => $slideData['sort_order'] ?? ($index + 1),
//                     'is_active' => isset($slideData['is_active']) ? (bool) $slideData['is_active'] : true,
//                     'image_path' => $imagePath,
//                 ]);
//             }

//             DB::commit();
//             return response()->json(['data' => $slider->load('slides'), 'message' => 'Slider created successfully'], 201);
//         } catch (\Exception $e) {
//             DB::rollBack();
//             return response()->json(['message' => 'Failed to create slider', 'error' => $e->getMessage()], 500);
//         }
//     }

//     // POST /api/admin/sliders/{id}  (with _method=PUT)
//     public function update(Request $request, $id)
//     {
//         $slider = Slider::findOrFail($id);

//         $validator = Validator::make($request->all(), [
//             'name' => 'required|string|max:255',
//             'slides' => 'nullable|array',
//             'slides.*.title_en' => 'nullable|string|max:255',
//             'slides.*.image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:4096',
//             'delete_slide_ids' => 'nullable|array',
//             'delete_slide_ids.*' => 'integer',
//         ]);

//         if ($validator->fails()) {
//             return response()->json(['errors' => $validator->errors()], 422);
//         }

//         DB::beginTransaction();
//         try {
//             $slider->update(['name' => $request->name]);

//             if ($request->filled('delete_slide_ids')) {
//                 $toDelete = SliderSlide::whereIn('id', $request->delete_slide_ids)
//                     ->where('slider_id', $slider->id)->get();
//                 foreach ($toDelete as $slide) {
//                     if ($slide->image_path)
//                         Storage::disk('public')->delete($slide->image_path);
//                     $slide->delete();
//                 }
//             }

//             $uploadedImages = $request->file('slides.*.image');
//             $slidesData = $request->input('slides', []);

//             foreach ($slidesData as $index => $slideData) {
//                 $imagePath = null;
//                 $slideId = $slideData['id'] ?? null;

//                 if (isset($uploadedImages[$index])) {
//                     $imagePath = $uploadedImages[$index]->store('sliders', 'public');
//                 }

//                 $payload = [
//                     'title_en' => $slideData['title_en'] ?? null,
//                     'title_gu' => $slideData['title_gu'] ?? null,
//                     'subtitle_en' => $slideData['subtitle_en'] ?? null,
//                     'subtitle_gu' => $slideData['subtitle_gu'] ?? null,
//                     'link_url' => $slideData['link_url'] ?? null,
//                     'sort_order' => $slideData['sort_order'] ?? ($index + 1),
//                     'is_active' => isset($slideData['is_active']) ? (bool) $slideData['is_active'] : true,
//                 ];

//                 if ($imagePath) {
//                     $payload['image_path'] = $imagePath;
//                 }

//                 if ($slideId) {
//                     $existing = SliderSlide::where('id', $slideId)->where('slider_id', $slider->id)->first();
//                     if ($existing) {
//                         if ($imagePath && $existing->image_path) {
//                             Storage::disk('public')->delete($existing->image_path);
//                         }
//                         $existing->update($payload);
//                     }
//                 } else {
//                     $slider->slides()->create($payload);
//                 }
//             }

//             DB::commit();
//             return response()->json(['data' => $slider->load('slides'), 'message' => 'Slider updated successfully']);
//         } catch (\Exception $e) {
//             DB::rollBack();
//             return response()->json(['message' => 'Failed to update slider', 'error' => $e->getMessage()], 500);
//         }
//     }

//     // PATCH /api/admin/sliders/{id}  — toggle active
//     public function toggleActive(Request $request, $id)
//     {
//         $slider = Slider::findOrFail($id);
//         $slider->update(['is_active' => $request->boolean('is_active')]);
//         return response()->json(['data' => $slider, 'message' => 'Status updated']);
//     }

//     // DELETE /api/admin/sliders/{id}
//     public function destroy($id)
//     {
//         $slider = Slider::with('slides')->findOrFail($id);

//         foreach ($slider->slides as $slide) {
//             if ($slide->image_path)
//                 Storage::disk('public')->delete($slide->image_path);
//         }

//         $slider->delete();

//         return response()->json(['message' => 'Slider deleted successfully']);
//     }
// }