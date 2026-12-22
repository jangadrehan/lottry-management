<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\AllowedIp;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AllowedIpController extends Controller
{
    /**
     * GET /admin/allowed-ips
     * List all IPs (active + inactive).
     */
    public function index(Request $request)
    {
        $ips = AllowedIp::orderByDesc('created_at')->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $ips,
        ]);
    }

    /**
     * POST /admin/allowed-ips
     * Manually add a new IP (optionally activated immediately).
     *
     * Body: { ip_address, label?, is_active?, added_by? }
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'ip_address' => ['required', 'ip', Rule::unique('allowed_ips', 'ip_address')],
            'label' => ['nullable', 'string', 'max:255'],
            'is_active' => ['nullable', 'boolean'],
            'added_by' => ['nullable', 'string', 'max:255'],
        ]);

        $validated['is_active'] = $validated['is_active'] ?? false;
        $validated['added_by'] = $validated['added_by'] ?? auth()->user()?->name ?? 'system';

        $ip = AllowedIp::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'IP address added successfully.',
            'data' => $ip,
        ], 201);
    }

    /**
     * PATCH /admin/allowed-ips/{id}/activate
     * Activate a specific IP so it can access the register page.
     */
    public function activate(AllowedIp $allowedIp)
    {
        $allowedIp->update(['is_active' => true]);

        return response()->json([
            'success' => true,
            'message' => "IP {$allowedIp->ip_address} has been activated.",
            'data' => $allowedIp->fresh(),
        ]);
    }

    /**
     * PATCH /admin/allowed-ips/{id}/deactivate
     * Deactivate a specific IP (blocks access without deleting the record).
     */
    public function deactivate(AllowedIp $allowedIp)
    {
        $allowedIp->update(['is_active' => false]);

        return response()->json([
            'success' => true,
            'message' => "IP {$allowedIp->ip_address} has been deactivated.",
            'data' => $allowedIp->fresh(),
        ]);
    }

    /**
     * PATCH /admin/allowed-ips/{id}
     * Update label or any field.
     */
    public function update(Request $request, AllowedIp $allowedIp)
    {
        $validated = $request->validate([
            'label' => ['nullable', 'string', 'max:255'],
            'is_active' => ['nullable', 'boolean'],
            'added_by' => ['nullable', 'string', 'max:255'],
        ]);

        $allowedIp->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'IP record updated.',
            'data' => $allowedIp->fresh(),
        ]);
    }

    /**
     * DELETE /admin/allowed-ips/{id}
     * Remove an IP record entirely.
     */
    public function destroy(AllowedIp $allowedIp)
    {
        $ip = $allowedIp->ip_address;
        $allowedIp->delete();

        return response()->json([
            'success' => true,
            'message' => "IP {$ip} has been removed.",
        ]);
    }

    /**
     * GET /admin/allowed-ips/pending
     * List IPs that tried to access but are not yet approved.
     */
    public function pending()
    {
        $ips = AllowedIp::inactive()->orderByDesc('created_at')->get();

        return response()->json([
            'success' => true,
            'data' => $ips,
        ]);
    }
    public function show($id)
    {
        $allowedIp = AllowedIp::findOrFail($id);

        return response()->json($allowedIp);
    }
    /**
     * GET /admin/allowed-ips/check?ip=x.x.x.x
     * Quick check — useful for debugging from Postman / admin panel.
     */
    public function check(Request $request)
    {
        $request->validate(['ip' => ['required', 'ip']]);
        $ip = $request->query('ip');
        $record = AllowedIp::where('ip_address', $ip)->first();

        return response()->json([
            'success' => true,
            'ip' => $ip,
            'exists' => (bool) $record,
            'is_active' => $record?->is_active ?? false,
            'data' => $record,
        ]);
    }
}