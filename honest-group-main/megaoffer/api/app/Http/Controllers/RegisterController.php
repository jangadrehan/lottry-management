<?php

namespace App\Http\Controllers;

use App\Mail\UserApprovedMail;
use App\Models\Registration;
use App\Models\Payment;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Mail;

class RegisterController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'name'          => 'required|string|max:255',
            'surname'       => 'required|string|max:255',
            'email'         => 'required|email|unique:registrations,email',
            'mobile'        => 'required|string|max:20',
            'dob'           => 'required|date',
            'gender'        => 'required|string',
            'password'      => 'required|min:6',
            'address'       => 'required|string',
            'state'         => 'required|string',
            'city'          => 'required|string',
            'pincode'       => 'required|string|max:10',
            'ciap'          => 'nullable|string',
            'aadhaar_image' => 'nullable|file|mimes:jpg,jpeg,png,webp|max:10048',
            'pan_image'     => 'nullable|file|mimes:jpg,jpeg,png,webp|max:10048',
        ]);

        try {
            $aadhaarPath = null;
            $panPath     = null;

            if ($request->hasFile('aadhaar_image')) {
                $aadhaarPath = $request->file('aadhaar_image')->store('documents/aadhaar', 'public');
            }

            if ($request->hasFile('pan_image')) {
                $panPath = $request->file('pan_image')->store('documents/pan', 'public');
            }

            $registration = Registration::create([
                'name'             => $request->name,
                'surname'          => $request->surname,
                'email'            => $request->email,
                'mobile'           => $request->mobile,
                'dob'              => $request->dob,
                'gender'           => $request->gender,
                'password'         => $request->password,
                'address'          => $request->address,
                'state'            => $request->state,
                'city'             => $request->city,
                'pincode'          => $request->pincode,
                'ciap'             => $request->ciap,
                'status'           => 'pending',
                'aadhaar_image'    => $aadhaarPath,
                'pan_image'        => $panPath,
                'otp_code'         => null,
                'otp_expires_at'   => null,
                'login_expires_at' => null,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Registration successful. Please wait for admin approval.',
                'data'    => [
                    'id'      => $registration->id,
                    'name'    => $registration->name,
                    'surname' => $registration->surname,
                    'email'   => $registration->email,
                    'status'  => $registration->status,
                ]
            ], 201);
        } catch (\Exception $e) {
            Log::error("Store Error: " . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Registration failed. Please try again.'
            ], 500);
        }
    }

    // ✅ NEW: public member directory from registrations table
    public function publicDirectory()
    {
        try {
            $registrations = Registration::query()
                // agar sirf approved/paid members dikhane hain to ye line rakho
                ->where('status', 'paid')
                ->latest()
                ->get()
                ->map(function ($item) {
                    return [
                        'id'       => $item->id,
                        'gpicc_no' => $item->membership_id ?? null,
                        'mobile'   => $item->mobile,
                        'surname'  => $item->surname,
                        'name'     => $item->name,
                        'email'    => $item->email,
                        'gender'   => $item->gender,
                        'city'     => $item->city,
                        'pincode'  => $item->pincode,
                        'ciap_no'  => $item->ciap ?? null,
                        'address'  => $item->address,
                        'status'   => $item->status,
                        'created_at' => $item->created_at,
                    ];
                })
                ->values();

            return response()->json([
                'success' => true,
                'data'    => $registrations,
            ]);
        } catch (\Exception $e) {
            Log::error("Public Directory Error: " . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch registration directory.',
                'data'    => [],
            ], 500);
        }
    }

    public function index()
    {
        try {
            $query = Registration::query();

            if (method_exists(Registration::class, 'payments')) {
                $query->with('payments');
            }

            return response()->json([
                'success' => true,
                'data'    => $query->latest()->get()
            ]);
        } catch (\Exception $e) {
            Log::error("Index Error: " . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch registrations.'
            ], 500);
        }
    }

    public function show($id)
    {
        try {
            $registration = Registration::findOrFail($id);

            return response()->json([
                'success' => true,
                'data'    => $registration
            ]);
        } catch (\Exception $e) {
            Log::error("Show Error: " . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Record not found.'
            ], 404);
        }
    }

    public function approve($id)
    {
        try {
            $registration = Registration::findOrFail($id);

            if ($registration->status !== 'paid') {
                if (empty($registration->membership_id)) {
                    $newGpicc = $this->generateGpiccNumber();

                    $attempt = 0;
                    while (
                        Registration::where('membership_id', $newGpicc)
                        ->where('id', '!=', $id)
                        ->exists()
                    ) {
                        $attempt++;
                        $newGpicc = $this->generateGpiccNumberWithOffset($attempt);
                        if ($attempt > 100) {
                            break;
                        }
                    }

                    $registration->membership_id = $newGpicc;
                }

                if (empty($registration->invoice_number)) {
                    $registration->invoice_number = $this->generateInvoiceNumber();
                }
            }

            $registration->status = 'paid';

            if (Schema::hasColumn('registrations', 'start_date') && empty($registration->start_date)) {
                $registration->start_date = $registration->created_at ?? Carbon::now();
            }

            if (Schema::hasColumn('registrations', 'approved_at') && empty($registration->approved_at)) {
                $registration->approved_at = Carbon::now();
            }

            $registration->save();

            Log::info("Approved | ID:{$id} | GPICC:{$registration->membership_id} | Invoice:{$registration->invoice_number}");

            try {
                Mail::to($registration->email)->send(new UserApprovedMail($registration));
                Log::info("Mail sent to {$registration->email}");
            } catch (\Exception $mailEx) {
                Log::error("Mail Error (ID {$id}): " . $mailEx->getMessage());
            }

            return response()->json([
                'success'               => true,
                'message'               => "Approved! GPICC: {$registration->membership_id} | Invoice: {$registration->invoice_number}",
                'data'                  => $registration,
                'certificate_disabled'  => true,
                'invoice_mail_disabled' => true,
            ]);
        } catch (\Exception $e) {
            Log::error("Approve Error: " . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Approval failed. Please try again.'
            ], 500);
        }
    }

    public function resendCertificate($id)
    {
        return response()->json([
            'success' => false,
            'message' => 'Certificate feature is disabled.'
        ], 410);
    }

    public function update(Request $request, $id)
    {
        $registration = Registration::findOrFail($id);

        $request->validate([
            'name'    => 'required|string|max:255',
            'surname' => 'required|string|max:255',
            'email'   => 'required|email|unique:registrations,email,' . $id,
            'mobile'  => 'required|string|max:20',
            'city'    => 'required|string|max:255',
            'status'  => 'required|in:pending,paid',
        ]);

        try {
            $registration->update($request->only([
                'name',
                'surname',
                'email',
                'mobile',
                'dob',
                'gender',
                'address',
                'state',
                'city',
                'pincode',
                'ciap',
                'status',
            ]));

            return response()->json([
                'success' => true,
                'message' => 'User updated successfully',
                'data'    => $registration
            ]);
        } catch (\Exception $e) {
            Log::error("Update Error: " . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Update failed. Please try again.'
            ], 500);
        }
    }

    public function destroy($id)
    {
        try {
            $registration = Registration::findOrFail($id);

            if (method_exists($registration, 'payments')) {
                $registration->payments()->delete();
            }

            if (method_exists($registration, 'tokens')) {
                $registration->tokens()->delete();
            }

            $registration->delete();

            return response()->json([
                'success' => true,
                'message' => 'Record removed'
            ]);
        } catch (\Exception $e) {
            Log::error("Destroy Error: " . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Delete failed. Please try again.'
            ], 500);
        }
    }

    private function generateGpiccNumber(): string
    {
        $max = $this->getMaxGpiccNumber();
        return 'GPICC-' . str_pad($max + 1, 2, '0', STR_PAD_LEFT);
    }

    private function generateGpiccNumberWithOffset(int $offset): string
    {
        $max = $this->getMaxGpiccNumber();
        return 'GPICC-' . str_pad($max + 1 + $offset, 2, '0', STR_PAD_LEFT);
    }

    private function getMaxGpiccNumber(): int
    {
        $max = Registration::whereNotNull('membership_id')
            ->where('membership_id', 'LIKE', 'GPICC-%')
            ->get()
            ->map(function ($r) {
                $parts = explode('-', $r->membership_id);
                if (isset($parts[1])) {
                    $num = ltrim($parts[1], '0');
                    return (is_numeric($num) && $num !== '') ? (int) $num : 0;
                }
                return 0;
            })
            ->max();

        return $max ?? 0;
    }

    private function generateInvoiceNumber(): string
    {
        $last = Registration::whereNotNull('invoice_number')
            ->where('invoice_number', 'LIKE', 'INV-%')
            ->get()
            ->map(function ($r) {
                $parts = explode('-', $r->invoice_number);
                if (isset($parts[1])) {
                    $num = ltrim($parts[1], '0');
                    return (is_numeric($num) && $num !== '') ? (int) $num : 0;
                }
                return 0;
            })
            ->max();

        return 'INV-' . str_pad(($last ?? 0) + 1, 4, '0', STR_PAD_LEFT);
    }
}