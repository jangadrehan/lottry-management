import React, { JSX } from "react";
import { Navigate } from "react-router-dom";
import RoleProtectedRoute from "./RoleProtectedRoute";

/* ================= PAGES ================= */
import ExpenseList from "pages/Expense/ExpenseList";
import AddExpense from "pages/Expense/Addexpense";
import ExpenseCategories from "pages/Expense/Expensecategories";
import DashboardEcommerce from "../pages/DashboardEcommerce";

import Login from "../pages/Authentication/Login";
import Logout from "../pages/Authentication/Logout";
import Register from "../pages/Authentication/Register";
// import ForgetPasswordPage from "../pages/Authentication/ForgetPassword";
import UserProfile from "../pages/Authentication/user-profile";

import User from "../pages/User/User";
import EditRegistration from "../pages/User/EditRegistration";
import AddRegistration from "../pages/User/AddRegistration";

import FieldMasterList from "../pages/Fieldmaster/Fieldmasterlist";
import AddFieldMaster from "../pages/Fieldmaster/Addfieldmaster";
import EditFieldMaster from "../pages/Fieldmaster/Editfieldmaster";
import FieldMasterReport from "../pages/Fieldmaster/FieldMasterReport";
import FieldMasterPaymentCalculation from "pages/Fieldmaster/FieldMasterPaymentCalculation";
import FieldMasterBlankPrint from "../pages/Fieldmaster/FieldMasterBlankPrint";

import SchemeList from "../pages/Schemes/SchemeList";
import SchemeCreate from "../pages/Schemes/SchemeCreate";
import SchemeEdit from "../pages/Schemes/SchemeEdit";

import AddAdmin from "../pages/Admin/AddAdmin";
import AdminList from "../pages/Admin/AdminList";
import EditAdmin from "../pages/Admin/EditAdmin";

// Agent Imports
import AgentList from "../pages/Agent/Agentlist";
import AddAgent from "../pages/Agent/Addagent";
import EditAgent from "../pages/Agent/Editagent";
import MainAgentReport from "../pages/Agent/MainAgentReport";
import AgentPaymentCalculation from "../pages/Agent/Agentpaymentcalculation";

// Sub Agent Imports
import SubAgentList from "../pages/Subagent/Subagentlist";
import AddSubAgent from "../pages/Subagent/Addsubagent";
import EditSubAgent from "../pages/Subagent/Editsubagent";
import SubAgentReport from "../pages/Subagent/SubAgentReport";
import SubAgentCommissionCalculation from "../pages/Subagent/SubAgentCommissionCalculation";
import SubAgentCustomerPaymentReport from "../pages/Subagent/SubAgentCustomerPaymentReport";
import SubAgentGiftReport from "pages/Subagent/SubAgentGiftReport";

// Customer Imports
import CustomerList from "../pages/Customer/Customerlist";
import AddCustomer from "../pages/Customer/Addcustomer";
import EditCustomer from "../pages/Customer/Editcustomer";
import BulkAddCustomer from "pages/Customer/Bulkaddcustomer";
import SubAgentCustomerReport from "../pages/Customer/SubAgentCustomerReport";

// Management Imports
import ManagementList from "../pages/Management/ManagementList";
import AddManagement from "../pages/Management/AddManagement";
import EditManagement from "../pages/Management/EditManagement";
import ManagementReport from "pages/Management/ManagementReport";
import ManagementPaymentCalculation from "pages/Management/ManagementPaymentCalculation";

// Existing Installment Imports
import InstallmentList from "pages/installment/InstallmentList";
import BulkInstallmentCreate from "pages/installment/BulkInstallmentCreate";
import InstallmentBulkEdit from "pages/installment/InstallmentBulkEdit";
import AgentLogin from "pages/AgentAuth/AgentLogin";
import AgentRegister from "pages/AgentAuth/AgentRegister";
import AgentLogout from "pages/AgentAuth/AgentLogout";
import VerifyOtp from "pages/Authentication/VerifyOtp";

import BulkRewardCreate from "pages/Rewards/BulkRewardCreate";
import RewardBulkEdit from "pages/Rewards/RewardBulkEdit";
import RewardList from "pages/Rewards/RewardList";

import AgentRewardList from "pages/AgentRewards/AgentRewardList";
import AgentRewardBulkEdit from "pages/AgentRewards/AgentRewardBulkEdit";
import BulkAgentRewardCreate from "pages/AgentRewards/BulkAgentRewardCreate";

import AgentWinnerList from "pages/AgentWinner/AgentWinnerList";
import DeclareAgentDraw from "pages/AgentWinner/DeclareAgentDraw";
import AgentWinnerDeclarationForm from "pages/AgentWinner/AgentWinnerDeclarationForm";

// Winner Imports
import DeclareDraw from "pages/Winner/DeclareDraw";
import WinnerList from "pages/Winner/WinnerList";
import WinnerDeclarationForm from "pages/Winner/WinnerDeclarationForm";
import WinnerRegister from "pages/Winner/WinnerRegister";
import GiftDispatchReport from "../pages/Subagent/GiftDispatchReport";

// Subscription Imports
import SubscriptionList from "pages/Subscription/Subscriptionlist";
import SubscriptionLedger from "pages/Subscription/Subscriptionledger";
import CustomSubscriptionLedger from "pages/Subscription/CustomSubscriptionLedger";
import DepositSubscription from "pages/Subscription/Depositsubscription";
import PendingSubscriptionList from "pages/Subscription/PendingSubscriptionList";
import SubscriptionPaymentList from "pages/Subscription/SubscriptionPaymentlist";
import PrintTickets from "../pages/Subscription/PrintTickets";
import UserCollectionReport from "pages/Subscription/UserCollectionReport";
import DrawLedgerReport from "pages/Subscription/DrawLedgerReport";
import DrawDepositReport from "pages/Subscription/DrawDepositReport";
// Complaints
import Complaint from "../pages/Complaint/Complaint";
import CustomerTracker from "pages/Complaint/CustomerTracker";

// Message Imports
import ManageMessages from "../pages/Message/ManageMessages";
import ManageAgentRequest from "../pages/Message/ManageAgentRequests";

import SliderList from "../pages/Slider/Sliderlist";
import SliderCreate from "../pages/Slider/Slidercreate";
import SliderEdit from "../pages/Slider/Slideredit";
import AllowedIpList from "pages/AllowedIp/Allowediplist";
import AddAllowedIp from "pages/AllowedIp/Addallowedip";
import ManagementCustomerReport from "pages/Management/ManagementCustomerReport";

// Activity Log (hidden page — Super Admin only)
import ActivityLogPage from "pages/ActivityLog/ActivityLogPage";

/* ================= PUBLIC ROUTES ================= */

const publicRoutes = [
  { path: "/", component: <Navigate to="/login" replace /> },

  /* ── Admin Auth (existing) ── */
  { path: "/login", component: <Login /> },
  { path: "/register/:key", component: <Register /> },
  // { path: "/forgot-password", component: <ForgetPasswordPage /> },
  { path: "/logout", component: <Logout /> },

  /* ── Agent Auth (Firebase) ── */
  { path: "/agent/login", component: <AgentLogin /> },
  { path: "/agent/register/:key", component: <AgentRegister /> },
  // { path: "/agent/forgot-password", component: <AgentForgetPassword /> },
  { path: "/agent/logout", component: <AgentLogout /> },
  { path: "/agent/verify-email", component: <VerifyOtp /> },
];

/* ================= PROTECTED ROUTES ================= */

/* Admin wrap — cookie-based RoleProtectedRoute */
const wrap = (Component: JSX.Element) => (
  <RoleProtectedRoute>{Component}</RoleProtectedRoute>
);

const authProtectedRoutes = [
  /* ── Admin Protected ── */
  { path: "/dashboard", component: wrap(<DashboardEcommerce />) },
  { path: "/index", component: wrap(<DashboardEcommerce />) },
  { path: "/profile", component: wrap(<UserProfile />) },

  { path: "/admins", component: wrap(<AdminList />) },
  { path: "/admins/create", component: wrap(<AddAdmin />) },
  { path: "/admins/edit/:id", component: wrap(<EditAdmin />) },

  { path: "/ip", component: wrap(<AllowedIpList />) },
  { path: "/ip/create", component: wrap(<AddAllowedIp />) },
  { path: "/ip/edit/:id", component: wrap(<AddAllowedIp />) },

  { path: "/schemes", component: wrap(<SchemeList />) },
  { path: "/schemes/create", component: wrap(<SchemeCreate />) },
  { path: "/schemes/edit/:id", component: wrap(<SchemeEdit />) },

  // --- Existing Installment Routes ---
  { path: "/installments", component: wrap(<InstallmentList />) },
  { path: "/installments/create", component: wrap(<BulkInstallmentCreate />) },
  { path: "/installments/edit-bulk/:schemeId", component: wrap(<InstallmentBulkEdit />) },

  // --- Subscription & Deposit Routes ---
  { path: "/subscriptions", component: wrap(<SubscriptionList />) },
  { path: "/subscriptions/ledger/:subAgentId", component: wrap(<SubscriptionLedger />) },
  { path: "/subscriptions/custom-ledger/:subAgentId", component: wrap(<CustomSubscriptionLedger />) },
  { path: "/subscriptions/deposit/:subAgentId", component: wrap(<DepositSubscription />) },
  { path: "/subscriptions/pending", component: wrap(<PendingSubscriptionList />) },
  { path: "/subscriptions/payment-list", component: wrap(<SubscriptionPaymentList />) },
  { path: "/subscriptions/print-tickets/:subAgentId", component: wrap(<PrintTickets />) },
  { path: "/reports/user-collection", component: wrap(<UserCollectionReport />) },
  { path: "/subscriptions/draw-ledger", component: wrap(<DrawLedgerReport />) },
  { path: "/subscriptions/draw-deposit", component: wrap(<DrawDepositReport />) },
  // Sub Agent Commission Calculation
  { path: "/subscriptions/commission-calculation/:subAgentId?", component: wrap(<SubAgentCommissionCalculation />) },

  { path: "/users", component: wrap(<User />) },
  { path: "/users/create", component: wrap(<AddRegistration />) },
  { path: "/users/edit/:id", component: wrap(<EditRegistration />) },

  // --- Field Master Routes ---
  { path: "/field-masters", component: wrap(<FieldMasterList />) },
  { path: "/field-masters/create", component: wrap(<AddFieldMaster />) },
  { path: "/field-masters/edit/:id", component: wrap(<EditFieldMaster />) },
  { path: "/field-masters/report", component: wrap(<FieldMasterReport />) },
  { path: "/field-masters/payment-calculation/:fieldMasterId?", component: wrap(<FieldMasterPaymentCalculation />) },
  { path: "/field-masters/blank-print", component: wrap(<FieldMasterBlankPrint />) },

  // Agent Routes
  { path: "/agents", component: wrap(<AgentList />) },
  { path: "/agents/create", component: wrap(<AddAgent />) },
  { path: "/agents/edit/:id", component: wrap(<EditAgent />) },
  { path: "/agents/report", component: wrap(<MainAgentReport />) },
  { path: "/agents/payment-calculation/:agentId?", component: wrap(<AgentPaymentCalculation />) },

  // Sub Agent Routes
  { path: "/sub-agents", component: wrap(<SubAgentList />) },
  { path: "/sub-agents/create", component: wrap(<AddSubAgent />) },
  { path: "/sub-agents/edit/:id", component: wrap(<EditSubAgent />) },
  { path: "/sub-agents/report", component: wrap(<SubAgentReport />) },
  { path: "/sub-agents/customer-report", component: wrap(<SubAgentCustomerReport />) },
  { path: "/sub-agents/customer-payments", component: wrap(<SubAgentCustomerPaymentReport />) },
  { path: "/sub-agents/gift-report", component: wrap(<SubAgentGiftReport />) },

  // Customer Routes
  { path: "/customers", component: wrap(<CustomerList />) },
  { path: "/customers/pending-winners", component: wrap(<CustomerList defaultFilter="loser" customTitle="Pending Winner Customer List" />) },
  { path: "/customers/create", component: wrap(<AddCustomer />) },
  { path: "/customers/edit/:id", component: wrap(<EditCustomer />) },
  { path: "/customers/bulk-add", component: wrap(<BulkAddCustomer />) },

  { path: "/rewards", component: wrap(<RewardList />) },
  { path: "/rewards/create", component: wrap(<BulkRewardCreate />) },
  { path: "/rewards/edit/:scheme_id/:installment_id", component: wrap(<RewardBulkEdit />) },

  // Agent Rewards
  { path: "/agent-rewards", component: wrap(<AgentRewardList />) },
  { path: "/agent-rewards/create", component: wrap(<BulkAgentRewardCreate />) },
  { path: "/agent-rewards/edit/:scheme_id/:installment_id", component: wrap(<AgentRewardBulkEdit />) },

  // Agent Winners / Draw
  { path: "/agent-winners", component: wrap(<AgentWinnerList />) },
  { path: "/agent-winners/declare", component: wrap(<DeclareAgentDraw />) },
  { path: "/agent-winners/declaration-form", component: wrap(<AgentWinnerDeclarationForm />) },

  // Winner Routes
  { path: "/winners/declare", component: wrap(<DeclareDraw />) },
  { path: "/winners", component: wrap(<WinnerList />) },
  { path: "/winners/declare/:schemeId/:installmentId", component: wrap(<DeclareDraw />) },
  { path: "/winners/declaration-form", component: wrap(<WinnerDeclarationForm />) },
  { path: "/winners/register", component: wrap(<WinnerRegister />) },

  // ✅ REPLACED THE COMPONENT HERE TO LOAD THE NEW GUJARATI DISPATCH REPORT
  { path: "/winners/prize-declaration", component: wrap(<GiftDispatchReport />) },

  // Management Routes
  { path: "/management", component: wrap(<ManagementList />) },
  { path: "/management/create", component: wrap(<AddManagement />) },
  { path: "/management/edit/:id", component: wrap(<EditManagement />) },
  { path: "/management/report", component: wrap(<ManagementReport />) },
  { path: "/management/customer-report", component: wrap(<ManagementCustomerReport />) },
  { path: "/management/payment-calculation/:managementId?", component: wrap(<ManagementPaymentCalculation />) },

  // Complaints Route
  { path: "/complaints", component: wrap(<Complaint />) },
  { path: "/customer-tracker", component: wrap(<CustomerTracker />) },

  // Message Routes
  { path: "/manage-messages", component: wrap(<ManageMessages />) },
  { path: "/manage-agent-requests", component: wrap(<ManageAgentRequest />) },

  // Slider Routes
  { path: "/sliders", component: wrap(<SliderList />) },
  { path: "/sliders/create", component: wrap(<SliderCreate />) },
  { path: "/sliders/edit/:id", component: wrap(<SliderEdit />) },

  // Expense Routes
  { path: "/ExpenseList", component: wrap(<ExpenseList />) },
  { path: "/Addexpense", component: wrap(<AddExpense />) },
  { path: "/edit-expense/:id", component: wrap(<AddExpense />) },
  { path: "/ExpenseCategories", component: wrap(<ExpenseCategories />) },

  // Activity Log (hidden — NOT in sidebar, Super Admin only)
  { path: "/activity-logs", component: wrap(<ActivityLogPage />) },

  { path: "*", component: <Navigate to="/dashboard" replace /> },
];

export { publicRoutes, authProtectedRoutes };