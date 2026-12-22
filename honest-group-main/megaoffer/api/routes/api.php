<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Response;

use App\Http\Controllers\Auth\{
    RegistrationController,
    LoginController,
    VerifyOtpController,
    ForgotPasswordController,
    ResetPasswordController,
    AuthController,
    AgentAuthController,
    TwoFactorController
};
use App\Http\Controllers\Api\{
    AdminController,
    FieldMasterController,
    AgentController,
    SubAgentController,
    CustomerController,
    SchemeController,
    ManagementController,
    InstallmentController,
    PrizeController,
    WinnerController,
    SubscriptionController,
    LevelUpController,
    ExpenseCategoryController,
    ExpenseController,
    ReceiptController,
    ComplaintController,
    MessageController,
    SliderController,
    MaintenanceController,
    SubAgentPaymentCalculationController,
    AgentPaymentCalculationController,
    FieldMasterPaymentCalculationController,
    ManagementPaymentCalculationController,
    DashboardController,
    PaymentController,
    AgentRequestController,
    AgentPrizeController,
    SchemeBackupController,
    AgentWinnerController
};
use App\Http\Controllers\{
    LoginController as ClientLoginController,
    RegisterController,
    OTPController,
    ImpersonateController,
    PrizeDeclarationController
};
use App\Http\Controllers\AllowedIpController;
use App\Http\Controllers\Api\ActivityLogController;



/* ================= PUBLIC ROUTES ================= */
Route::get('/login', function () {
    return response()->json(['success' => false, 'message' => 'Unauthenticated. Token missing or expired.'], 401);
})->name('login');
Route::post('/register', [RegistrationController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/login/verify-otp', [VerifyOtpController::class, 'verify']);
Route::post('/login/2fa/setup', [TwoFactorController::class, 'setup']);
Route::post('/login/2fa/verify', [TwoFactorController::class, 'verify']);
Route::post('/forgot-password', [ForgotPasswordController::class, 'sendOtp']);
Route::post('/reset-password', [ResetPasswordController::class, 'reset']);
Route::post('/agent/login', [AgentAuthController::class, 'login']);

Route::get('/public/schemes', [SchemeController::class, 'publicIndex']);
Route::get('/link-storage', function () {
    $target = storage_path('app/public');
    $link = public_path('storage');
    if (file_exists($link)) {
        return "Symlink already exists.";
    }
    if (symlink($target, $link)) {
        return "Symlink created successfully!";
    }
    return "Failed to create symlink.";
});
// Route::get('/public/sliders', [SliderController::class, 'index']);
Route::get('/public/sliders', [SliderController::class, 'publicIndex']);

// ✅ Maintenance status — public, no auth (App.tsx frontend check mate)
Route::get('/public/maintenance-status', function () {
    return response()->json([
        'maintenance' => (bool) \Illuminate\Support\Facades\Cache::get('site_maintenance_mode', false),
    ]);
});

Route::get('/public/clear-cache', function () {
    \Illuminate\Support\Facades\Artisan::call('cache:clear');
    \Illuminate\Support\Facades\Artisan::call('config:clear');
    \Illuminate\Support\Facades\Artisan::call('route:clear');
    \Illuminate\Support\Facades\Artisan::call('view:clear');
    return response()->json(['message' => 'Cache cleared successfully']);
});

// Public — contact form, no auth needed
Route::post('/complaints', [ComplaintController::class, 'store']);

// ✅ Public — Agent Request Form (Frontend Submission)
Route::post('/agent-requests', [AgentRequestController::class, 'store']);

/* ================= ADMIN REGISTER — IP WHITELIST PROTECTED ================= */
Route::middleware(['check.allowed.ip'])->group(function () {
    Route::post('/admin-register', [RegistrationController::class, 'register']);
});

/* ================= CLIENT/USER ROUTES ================= */
Route::post('/user/login', [ClientLoginController::class, 'login']);
Route::post('/user/logout', [ClientLoginController::class, 'logout']);
Route::post('/user/send-otp', [OTPController::class, 'sendOtp']);
Route::post('/user/verify-otp', [OTPController::class, 'verifyOtp']);
Route::post('/user/resend-otp', [OTPController::class, 'resendOtp']);
Route::post('/user/reset-password', [OTPController::class, 'resetPasswordWithOtp']);
Route::post('/registration', [RegisterController::class, 'store']);
Route::post('/auth/impersonate-login', [ImpersonateController::class, 'loginWithToken']);
Route::post('/payment/create-order', [PaymentController::class, 'createOrder']);
Route::post('/payment/verify', [PaymentController::class, 'verifyPayment']);
Route::middleware('auth:client')->prefix('user')->group(function () {
    Route::get('/me', [ClientLoginController::class, 'me']);
    Route::get('/profile', [ClientLoginController::class, 'profile']);
    Route::put('/profile', [ClientLoginController::class, 'updateProfile']);
});

Route::get('/installments/scheme/{scheme_id}', [InstallmentController::class, 'getByScheme']);
Route::get('/winners/scheme/{scheme_id}/installment/{installment_id}', [WinnerController::class, 'getWinnersByDraw']);
Route::get('/member/details', [CustomerController::class, 'getMemberDetails']);
// Add this where your other winner routes are
Route::get('/admin/winners/{id}/detail', [WinnerController::class, 'detail']);

/* ================= ADMIN ROUTES ================= */
Route::middleware('auth:admin')->prefix('admin')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/profile', [RegistrationController::class, 'profile']);
    Route::post('/profile', [RegistrationController::class, 'updateProfile']);

    // ── Maintenance mode ────────────────────────────────────────────────
    Route::get('/maintenance', [MaintenanceController::class, 'status']);
    Route::post('/maintenance/toggle', [MaintenanceController::class, 'toggle']);
    Route::get('/maintenance/fm', [MaintenanceController::class, 'fmStatus']);
    Route::post('/maintenance/fm/toggle', [MaintenanceController::class, 'fmToggle']);
    Route::get('/maintenance/sa', [MaintenanceController::class, 'saStatus']);
    Route::post('/maintenance/sa/toggle', [MaintenanceController::class, 'saToggle']);

    Route::get('schemes/{schemeId}/series', [SchemeController::class, 'series']);
    // ── Settings (useSettings.ts frontend hook mate) ────────────────────
    Route::get('/settings', function () {
        return response()->json([
            'data' => [
                'system_name' => config('app.name'),
                'application_title' => config('app.name'),
                'website_title' => config('app.name'),
                'admin_logo' => null,
                'favicon_url' => null,
            ]
        ]);
    });

    // ── Dashboard stats route ────────────────────────────────
    Route::get('/dashboard/stats', [DashboardController::class, 'stats']);

    // ── Dashboard stub routes (404 fix) ────────────────────────────────
    Route::get('/tickets/active', function () {
        return response()->json(['data' => [], 'total' => 0]);
    });
    Route::get('/reports/collection/total', function () {
        return response()->json(['data' => 0, 'total' => 0]);
    });
    Route::get('/reports/dues/total', function () {
        return response()->json(['data' => 0, 'total' => 0]);
    });
    Route::get('/reports/monthly', function () {
        return response()->json(['data' => [], 'total' => 0]);
    });
    Route::get('/managements/old-count', function () {
        return response()->json(['data' => 0, 'count' => 0]);
    });
    // ───────────────────────────────────────────────────────────────────

    Route::apiResource('schemes', SchemeController::class);

    Route::apiResource('admins', AdminController::class);

    Route::get('/installments', [InstallmentController::class, 'index']);
    Route::post('/installments/bulk', [InstallmentController::class, 'storeBulk']);
    Route::get('/installments/scheme/{scheme_id}', [InstallmentController::class, 'getByScheme']);
    Route::delete('/installments/{installment}', [InstallmentController::class, 'destroy']);

    Route::get('/rewards', [PrizeController::class, 'index']);
    // ✅ FIX: Added prizes route to match frontend React calls
    Route::get('/prizes', [PrizeController::class, 'index']); 
    
    Route::delete('/rewards/{id}', [PrizeController::class, 'destroy']);
    Route::post('/rewards/bulk', [PrizeController::class, 'storeBulk']);
    Route::get('/rewards/scheme/{scheme_id}/installment/{installment_id}', [PrizeController::class, 'getBySchemeAndInstallment']);
    Route::post('/rewards/bulk-update', [PrizeController::class, 'updateBulk']);

    // Agent Rewards
    Route::get('/agent-rewards', [AgentPrizeController::class, 'index']);
    Route::delete('/agent-rewards/{id}', [AgentPrizeController::class, 'destroy']);
    Route::post('/agent-rewards/bulk', [AgentPrizeController::class, 'storeBulk']);
    Route::get('/agent-rewards/scheme/{scheme_id}/installment/{installment_id}', [AgentPrizeController::class, 'getBySchemeAndInstallment']);
    Route::post('/agent-rewards/bulk-update', [AgentPrizeController::class, 'updateBulk']);

    // Agent Winners (Draw)
    Route::get('/agent-winners', [AgentWinnerController::class, 'index']);
    Route::get('/agent-winners/verify-ticket', [AgentWinnerController::class, 'verifyTicket']);
    Route::get('/agent-winners/scheme/{scheme_id}/installment/{installment_id}', [AgentWinnerController::class, 'getWinnersByDraw']);
    Route::get('/agent-winners/{id}/detail', [AgentWinnerController::class, 'detail']);
    
    Route::post('/agent-winners/auto-save', [AgentWinnerController::class, 'autoSaveSingle']);
    Route::post('/agent-winners/declare', [AgentWinnerController::class, 'declareDraw']);
    Route::delete('/agent-winners/{id}', [AgentWinnerController::class, 'destroy']);

    Route::get('/winners/count', [WinnerController::class, 'count']);
    Route::get('/winners', [WinnerController::class, 'index']);
    Route::delete('/winners/{id}', [WinnerController::class, 'destroy']);
    Route::put('/winners/{id}/note', [WinnerController::class, 'updateNote']);
    Route::post('/winners/declare', [WinnerController::class, 'declareDraw']);
    Route::get('/winners/scheme/{scheme_id}/installment/{installment_id}', [WinnerController::class, 'getWinnersByDraw']);
    Route::post('/winners/auto-save', [WinnerController::class, 'autoSaveSingle']);
    Route::get('/winners/verify-ticket', [WinnerController::class, 'verifyTicket']);
    Route::get('/winners/debug-unmatched', [WinnerController::class, 'debugUnmatched']);
    Route::post('/winners/save-dispatch', [WinnerController::class, 'saveDispatch']);
    Route::get('/sub-agent-dispatches', [App\Http\Controllers\Api\SubAgentDispatchController::class, 'index']);
    Route::post('/sub-agent-dispatches/save', [App\Http\Controllers\Api\SubAgentDispatchController::class, 'store']);

    // ✅ FIX: Prize Declarations Post route properly secured
    Route::post('/prize-declarations', [PrizeDeclarationController::class, 'store']);

    Route::get('admins/trash/list', [AdminController::class, 'trash']);
    Route::post('admins/{id}/restore', [AdminController::class, 'restore']);
    Route::delete('admins/{id}/force-delete', [AdminController::class, 'forceDelete']);

    Route::get('/registrations', [RegisterController::class, 'index']);
    Route::get('/registrations/{id}', [RegisterController::class, 'show']);
    Route::put('/registrations/{id}', [RegisterController::class, 'update']);
    Route::delete('/registrations/{id}', [RegisterController::class, 'destroy']);

    Route::get('/sliders', [SliderController::class, 'index']);
    Route::post('/sliders', [SliderController::class, 'store']);
    Route::get('/sliders/{id}', [SliderController::class, 'show']);
    Route::match(['put', 'post'], '/sliders/{id}', [SliderController::class, 'update']);
    Route::patch('/sliders/{id}/toggle', [SliderController::class, 'toggleActive']);
    Route::delete('/sliders/{id}', [SliderController::class, 'destroy']);

    // ── ALLOWED IPs ──────────────────────────────
    Route::get('/allowed-ips', [AllowedIpController::class, 'index']);
    Route::get('/allowed-ips/pending', [AllowedIpController::class, 'pending']);
    Route::get('/allowed-ips/check', [AllowedIpController::class, 'check']);
    Route::get('/allowed-ips/{allowedIp}', [AllowedIpController::class, 'show']);
    Route::post('/allowed-ips', [AllowedIpController::class, 'store']);
    Route::patch('/allowed-ips/{allowedIp}', [AllowedIpController::class, 'update']);
    Route::patch('/allowed-ips/{allowedIp}/activate', [AllowedIpController::class, 'activate']);
    Route::patch('/allowed-ips/{allowedIp}/deactivate', [AllowedIpController::class, 'deactivate']);
    Route::delete('/allowed-ips/{allowedIp}', [AllowedIpController::class, 'destroy']);


    // ── Activity Logs (hidden page, Super Admin only) ──
    Route::get('/activity-logs', [ActivityLogController::class, 'index']);
    Route::get('/activity-logs/admins', [ActivityLogController::class, 'admins']);
    Route::get('/activity-logs/models', [ActivityLogController::class, 'models']);
});

/* ================= SANCTUM PROTECTED ROUTES ================= */
Route::middleware(['auth:sanctum'])->group(function () {
    Route::post('/logout', [AgentAuthController::class, 'logout']);

    Route::get('admin/schemes', [SchemeController::class, 'index']);
    Route::get('admin/schemes/{schemeId}/stats', [CustomerController::class, 'schemeStats']);

    Route::get('/admin/backup/schemes', [SchemeBackupController::class, 'schemesList']);
    Route::get('/admin/backup/scheme/{id}', [SchemeBackupController::class, 'backup']);
    Route::post('/admin/backup/scheme/{id}/start', [SchemeBackupController::class, 'start']);
    Route::get('/admin/backup/status/{jobId}', [SchemeBackupController::class, 'status']);
    Route::get('/admin/backup/download/{jobId}', [SchemeBackupController::class, 'download']);
    
    // ✅ FIX: Allow Sanctum users to fetch prizes and save declarations
    Route::get('admin/prizes', [PrizeController::class, 'index']);
    Route::post('admin/prize-declarations', [PrizeDeclarationController::class, 'store']);

    Route::apiResource('admin/managements', ManagementController::class);
    Route::post('admin/managements/{id}/restore', [ManagementController::class, 'restore']);
    Route::delete('admin/managements/{id}/force-delete', [ManagementController::class, 'forceDelete']);
    // ✅ Management Payment Calculation Routes
    Route::get('admin/managements/payment-calculation/{managementId}', [ManagementPaymentCalculationController::class, 'show']);
    Route::post('admin/managements/record-payment-calc', [ManagementPaymentCalculationController::class, 'recordPayment']);

    Route::apiResource('admin/field-masters', FieldMasterController::class);
    Route::post('admin/field-masters/{id}/restore', [FieldMasterController::class, 'restore']);
    Route::delete('admin/field-masters/{id}/force-delete', [FieldMasterController::class, 'forceDelete']);
    // ✅ Field Master Payment Calculation Routes
    Route::get('admin/field-masters/payment-calculation/{fieldMasterId}', [FieldMasterPaymentCalculationController::class, 'show']);
    Route::post('admin/field-masters/record-payment-calc', [FieldMasterPaymentCalculationController::class, 'recordPayment']);

    Route::get('admin/agents', [AgentController::class, 'index']);
    Route::get('admin/agents/by-field-master/{fieldMasterId}', [AgentController::class, 'getByFieldMaster']);
    Route::get('admin/agents/field-masters/dropdown', [AgentController::class, 'getFieldMasters']);
    Route::apiResource('admin/agents', AgentController::class);
    Route::post('admin/agents/{id}/restore', [AgentController::class, 'restore']);
    Route::delete('admin/agents/{id}/force-delete', [AgentController::class, 'forceDelete']);
    // ✅ Agent Payment Calculation Routes
    Route::get('admin/agents/payment-calculation/{agentId}', [AgentPaymentCalculationController::class, 'show']);
    Route::post('admin/agents/record-payment-calc', [AgentPaymentCalculationController::class, 'recordPayment']);

    Route::get('admin/sub-agents/by-agent/{agentId}', [SubAgentController::class, 'getByAgent']);
    Route::get('admin/sub-agents/agents/dropdown', [SubAgentController::class, 'getAgents']);
    Route::post('admin/sub-agents/{id}/restore', [SubAgentController::class, 'restore']);
    Route::delete('admin/sub-agents/{id}/force-delete', [SubAgentController::class, 'forceDelete']);
    Route::apiResource('admin/sub-agents', SubAgentController::class);

    Route::get('admin/customers/by-sub-agent/{subAgentId}', [CustomerController::class, 'getBySubAgent']);
    Route::get('admin/customers/tracker/search', [CustomerController::class, 'tracker']);
    Route::post('admin/customers/bulk', [CustomerController::class, 'bulkStore']);
    Route::post('admin/customers/bulk-delete', [CustomerController::class, 'bulkDelete']);
    Route::get('admin/customers/sub-agents/dropdown', [CustomerController::class, 'getSubAgents']);
    Route::get('admin/customers/gifts/dropdown', [CustomerController::class, 'getGifts']);
    Route::post('admin/customers/toggle-payment', [SubscriptionController::class, 'togglePayment']);
    Route::patch('admin/customers/{id}/note', [CustomerController::class, 'updateNote']);
    Route::apiResource('admin/customers', CustomerController::class);
    Route::post('admin/customers/{id}/restore', [CustomerController::class, 'restore']);
    Route::delete('admin/customers/{id}/force-delete', [CustomerController::class, 'forceDelete']);

    Route::prefix('admin/level-up')->group(function () {
        Route::post('field-master/{fieldMasterId}/to-management', [LevelUpController::class, 'fieldMasterToManagement']);
        Route::post('agent/{agentId}/to-field-master', [LevelUpController::class, 'agentToFieldMaster']);
        Route::post('sub-agent/{subAgentId}/to-agent', [LevelUpController::class, 'subAgentToAgent']);
    });

    Route::prefix('admin/level-down')->group(function () {
        Route::post('management/{managementId}/to-field-master', [LevelUpController::class, 'managementToFieldMaster']);
        Route::post('field-master/{fieldMasterId}/to-agent', [LevelUpController::class, 'fieldMasterToAgent']);
        Route::post('agent/{agentId}/to-sub-agent', [LevelUpController::class, 'agentToSubAgent']);
        Route::post('admin/{adminId}/to-super-admin', [LevelUpController::class, 'toSuperAdmin']);
        Route::post('admin/{adminId}/to-staff', [LevelUpController::class, 'toStaff']);
        Route::post('admin/{adminId}/to-management', [LevelUpController::class, 'toManagement']);
        Route::post('admin/{adminId}/to-field-master', [LevelUpController::class, 'toFieldMaster']);
        Route::post('admin/{adminId}/to-agent', [LevelUpController::class, 'toAgent']);
        Route::post('admin/{adminId}/to-sub-agent', [LevelUpController::class, 'toSubAgent']);
    });

    Route::get('/admin/fix-promotion-data', [LevelUpController::class, 'fixPromotionData']);

    Route::get('admin/subscriptions/search', [SubscriptionController::class, 'search']);
    Route::get('admin/subscriptions/fm-hierarchy', [SubscriptionController::class, 'fmHierarchy']);
    Route::get('admin/subscriptions/ledger/{id}', [SubscriptionController::class, 'ledger']);
    Route::get('admin/subscriptions/deposit/{id}', [SubscriptionController::class, 'deposit']);
    Route::get('admin/subscriptions/deposit-report-batch', [SubscriptionController::class, 'depositReportBatch']);
    Route::post('admin/subscriptions/deposit-payment', [SubscriptionController::class, 'depositPayment']);
    Route::delete('/admin/subscriptions/deposit-entry/{id}', [SubscriptionController::class, 'destroyDeposit']);
    Route::get('admin/subscriptions/payment-list', [SubscriptionController::class, 'subscriptionPaymentList']);
    Route::post('admin/subscriptions/record-payment', [SubscriptionController::class, 'recordPayment']);
    Route::get('admin/subscriptions/rupee-list', [SubscriptionController::class, 'rupeeList']);
    Route::post('admin/subscriptions/{id}/restore', [SubscriptionController::class, 'restore']);
    Route::get('admin/subscriptions/pending-list', [SubscriptionController::class, 'pendingList']);
    Route::post('admin/subscriptions/toggle-draw-payment', [SubscriptionController::class, 'toggleDrawPayment']);
    Route::post('admin/subscriptions/bulk-toggle-draw-payment', [SubscriptionController::class, 'bulkToggleDrawPayment']);
    Route::get('admin/subscriptions/member-list/{subAgentId}', [SubscriptionController::class, 'memberList']);
    Route::post('admin/subscriptions/{id}/nondh', [SubscriptionController::class, 'saveNondh']);
    
    // ✅ FIX: Excluded 'index' method to resolve the BadMethodCallException
    Route::apiResource('admin/subscriptions', SubscriptionController::class)->except(['index']);
    
    Route::get('/admin/reports/user-collection', [SubscriptionController::class, 'userCollectionReport']);

    // ✅ Sub Agent Payment Calculation Routes
    Route::get('admin/subscriptions/commission-report/{subAgentId}', [SubAgentPaymentCalculationController::class, 'commissionReport']);
    Route::get('admin/subscriptions/payment-calculation/{subAgentId}', [SubAgentPaymentCalculationController::class, 'show']);
    Route::post('admin/subscriptions/record-payment-calc', [SubAgentPaymentCalculationController::class, 'recordPayment']); 

    Route::get('expense-categories', [ExpenseCategoryController::class, 'index']);
    Route::apiResource('admin/expense-categories', ExpenseCategoryController::class);
    Route::apiResource('admin/expenses', ExpenseController::class);

    Route::get('/receipt/{id}/whatsapp', [ReceiptController::class, 'generateWhatsAppReceipt'])->name('receipt.whatsapp');

    Route::get('/complaints', [ComplaintController::class, 'index']);
    Route::delete('/complaints/{id}', [ComplaintController::class, 'destroy']);

    Route::get('/messages', [MessageController::class, 'index']);
    Route::post('/messages', [MessageController::class, 'store']);
    Route::put('/messages/{id}', [MessageController::class, 'update']);
    Route::delete('/messages/{id}', [MessageController::class, 'destroy']);

    // ✅ Admin: Manage Agent Requests
    Route::get('admin/agent-requests', [AgentRequestController::class, 'index']);
    Route::put('admin/agent-requests/{id}/status', [AgentRequestController::class, 'updateStatus']);
    Route::delete('admin/agent-requests/{id}', [AgentRequestController::class, 'destroy']);

    Route::get('/admin/reports/debug-collection', function () {
        $customers = \App\Models\Customer::whereNotNull('draw_marked_by')
            ->where('draw_marked_by', '!=', '{}')
            ->where('draw_marked_by', '!=', '[]')
            ->limit(5)
            ->get(['id', 'name', 'draw_payments', 'draw_marked_by', 'draw_payment_dates', 'draw_payment_amounts', 'sub_agent_id', 'scheme_id']);

        return response()->json([
            'total_customers_with_marked_by' => \App\Models\Customer::whereNotNull('draw_marked_by')
                ->where('draw_marked_by', '!=', '{}')
                ->where('draw_marked_by', '!=', '[]')
                ->count(),
            'sample' => $customers,
        ]);
    });
});

/* ================= IMPERSONATE ROUTES ================= */
Route::post('/impersonate/stop', [ImpersonateController::class, 'stop']);
Route::post('/impersonate/{userId}', [ImpersonateController::class, 'start']);

/* ================= IMAGE PROXY ================= */
Route::get('/image-proxy', function (Illuminate\Http\Request $request) {
    $url = $request->query('url');
    if (!$url)
        return response()->json(['error' => 'URL required'], 400);

    try {
        $parsed = parse_url($url, PHP_URL_PATH) ?? '';
        $storagePath = preg_replace('#^.*?/storage/#', '', $parsed);
        $imageData = null;

        if ($storagePath && Storage::disk('public')->exists($storagePath)) {
            $imageData = Storage::disk('public')->get($storagePath);
        }

        if (!$imageData && filter_var($url, FILTER_VALIDATE_URL)) {
            $imageData = @file_get_contents($url);
        }

        if (!$imageData)
            return response()->json(['error' => 'Not found'], 404);

        $finfo = new \finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->buffer($imageData);

        return response($imageData, 200, [
            'Content-Type' => $mime,
            'Access-Control-Allow-Origin' => '*',
            'Cache-Control' => 'public, max-age=3600',
        ]);
    } catch (\Exception $e) {
        return response()->json(['error' => $e->getMessage()], 500);
    }
})->name('image.proxy');

Route::get('/test-whatsapp', function () {
    $response = \Illuminate\Support\Facades\Http::withOptions(['verify' => false])
        ->withToken(env('WHATSAPP_TOKEN'))
        ->post('https://graph.facebook.com/v23.0/' . env('WHATSAPP_PHONE_NUMBER_ID') . '/messages', [
            'messaging_product' => 'whatsapp',
            'to' => '919510291129',
            'type' => 'text',
            'text' => ['body' => 'Hello megh! WhatsApp API connected successfully 🚀'],
        ]);
    return $response->json();
});

Route::get('/test-pdf-send', function (App\Services\WhatsAppService $whatsapp) {
    return $whatsapp->sendReceipt(
        '9510291129',
        'Megh',
        'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        ['receipt_no' => 'TEST001', 'amount' => 1000, 'scheme' => 'Test Scheme']
    );
});

Route::get('/serve-image', function (Illuminate\Http\Request $request) {
    $path = $request->query('path');
    $fullPath = storage_path('app/public/' . $path);

    if (!\Illuminate\Support\Facades\File::exists($fullPath)) {
        return response()->json(['error' => 'Image not found'], 404);
    }

    $file = \Illuminate\Support\Facades\File::get($fullPath);
    $type = \Illuminate\Support\Facades\File::mimeType($fullPath);

    $response = Response::make($file, 200);
    $response->header("Content-Type", $type);
    return $response;
});

Route::get('/debug-subs', function () {
    return response()->json([
        'subs' => \App\Models\Subscription::where('draw_number', 13)->orderBy('id', 'desc')->take(5)->get(),
        'scheme_36' => \App\Models\Scheme::with('installments')->find(36),
    ]);
});
