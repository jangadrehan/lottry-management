<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\Subscription; 
use App\Models\Installment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Razorpay\Api\Api;

class PaymentController extends Controller
{
    private function razorpay(): Api
    {
        return new Api(
            config('services.razorpay.key'),
            config('services.razorpay.secret')
        );
    }

    // ─── Step 1: Create Razorpay Order ──────────────────────────────
    public function createOrder(Request $request)
    {
        $request->validate([
            'customer_id' => 'required|exists:customers,id',
            'installment_id' => 'required|exists:installments,id',
            'draw_number' => 'required|integer|min:1',
            'amount' => 'required|numeric|min:1',
        ]);

        // Check: already paid?
        $customer = Customer::findOrFail($request->customer_id);
        $drawPayments = $customer->draw_payments ?? [];

        if (($drawPayments[$request->draw_number] ?? 'pending') === 'paid') {
            return response()->json([
                'success' => false,
                'error' => 'This draw is already paid.',
            ], 422);
        }

        try {
            $rp = $this->razorpay();

            $order = $rp->order->create([
                'amount' => (int) round($request->amount * 100), // paise
                'currency' => 'INR',
                'receipt' => 'cust_' . $request->customer_id . '_draw_' . $request->draw_number,
                'payment_capture' => 1,
                'notes' => [
                    'customer_id' => $request->customer_id,
                    'installment_id' => $request->installment_id,
                    'draw_number' => $request->draw_number,
                ],
            ]);

            return response()->json([
                'success' => true,
                'order_id' => $order->id,
                'key_id' => config('services.razorpay.key'),
                'amount' => $request->amount,
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'error' => 'Order creation failed: ' . $e->getMessage(),
            ], 500);
        }
    }

    // ─── Step 2: Verify Payment & Mark Paid ─────────────────────────
    public function verifyPayment(Request $request)
    {
        $request->validate([
            'razorpay_order_id' => 'required|string',
            'razorpay_payment_id' => 'required|string',
            'razorpay_signature' => 'required|string',
            'customer_id' => 'required|exists:customers,id',
            'installment_id' => 'required|exists:installments,id',
            'draw_number' => 'required|integer|min:1',
        ]);

        // ── Verify signature ────────────────────────────────────────
        $expectedSignature = hash_hmac(
            'sha256',
            $request->razorpay_order_id . '|' . $request->razorpay_payment_id,
            config('services.razorpay.secret')
        );

        if ($expectedSignature !== $request->razorpay_signature) {
            return response()->json([
                'success' => false,
                'error' => 'Payment signature verification failed.',
            ], 422);
        }

        // ── Mark installment as paid in customer draw_payments ──────
        try {
            DB::transaction(function () use ($request) {
                $customer = Customer::with(['scheme.installments', 'subAgent'])
                    ->findOrFail($request->customer_id);

                $drawPayments = $customer->draw_payments ?? [];
                $drawMarkedBy = $customer->draw_marked_by ?? [];

                $drawPayments[$request->draw_number] = 'paid';
                $drawMarkedBy[$request->draw_number] = 'Online Payment';

                $customer->draw_payments = $drawPayments;
                $customer->draw_marked_by = $drawMarkedBy;
                $customer->save();

                // ── Auto update Subscription record ────────────────────────
                $scheme       = $customer->scheme;
                $installments = $scheme->installments->sortBy('installment_number')->values();
                $drawIndex    = $request->draw_number - 1;

                $installmentAmount = (float) ($installments->get($drawIndex)?->amount
                    ?? $scheme->ticket_price
                    ?? 0);

                $commissionRate = (float) ($scheme->sub_agent_commission > 0 ? $scheme->sub_agent_commission : ($scheme->commission ?? 0));

                // Count ALL paid tickets for this sub_agent + scheme + draw
                $allCustomers = Customer::where('sub_agent_id', $customer->sub_agent_id)
                    ->where('scheme_id', $customer->scheme_id)
                    ->get();

                $paidCount = $allCustomers->filter(function ($c) use ($request) {
                    $payments = $c->draw_payments ?? [];
                    return ($payments[$request->draw_number] ?? 'pending') === 'paid';
                })->count();

                $totalAmount   = $paidCount * $installmentAmount;
                $commissionAmt = $paidCount * $commissionRate;
                $netTotal      = $totalAmount - $commissionAmt;

                $existingSub = Subscription::where('sub_agent_id', $customer->sub_agent_id)
                    ->where('scheme_id', $customer->scheme_id)
                    ->where('draw_number', $request->draw_number)
                    ->first();

                if ($existingSub) {
                    $newDeposit = (float) $existingSub->deposit + ($installmentAmount - $commissionRate);
                    $existingSub->update([
                        'ticket_count' => $paidCount,
                        'total_amount' => $totalAmount,
                        'commission'   => $commissionAmt,
                        'net_total'    => $netTotal,
                        'deposit'      => min($newDeposit, $netTotal),
                        'remaining'    => max(0, $netTotal - min($newDeposit, $netTotal)),
                        'payment_date' => now()->toDateString(),
                        'user'         => 'Online Payment',
                    ]);
                } else {
                    $depositAmt = $installmentAmount - $commissionRate;
                    Subscription::create([
                        'sub_agent_id'    => $customer->sub_agent_id,
                        'scheme_id'       => $customer->scheme_id,
                        'draw_number'     => $request->draw_number,
                        'ticket_count'    => $paidCount,
                        'ticket_price'    => $installmentAmount,
                        'total_amount'    => $totalAmount,
                        'commission'      => $commissionAmt,
                        'rent'            => 0,
                        'advance_balance' => 0,
                        'net_total'       => $netTotal,
                        'deposit'         => $depositAmt,
                        'remaining'       => max(0, $netTotal - $depositAmt),
                        'payment_date'    => now()->toDateString(),
                        'user'            => 'Online Payment',
                    ]);
                }
                // ── End subscription update ─────────────────────────────────

                // ── Also log into razorpay_payments table ───────────────────
                DB::table('razorpay_payments')->insertOrIgnore([
                    'customer_id'         => $request->customer_id,
                    'installment_id'      => $request->installment_id,
                    'draw_number'         => $request->draw_number,
                    'razorpay_order_id'   => $request->razorpay_order_id,
                    'razorpay_payment_id' => $request->razorpay_payment_id,
                    'razorpay_signature'  => $request->razorpay_signature,
                    'status'              => 'paid',
                    'created_at'          => now(),
                    'updated_at'          => now(),
                ]);
            });

            return response()->json([
                'success' => true,
                'message' => 'Payment verified and draw marked as paid.',
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'error' => 'Payment verified but marking failed: ' . $e->getMessage(),
            ], 500);
        }
    }
}