import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getRoleIds } from "../helpers/api_helper";

const ROLE_ACCESS: Record<number, string[]> = {
  1: [
    "dashboard", "roles", "management", "fieldMaster", "agents",
    "SubAgent", "rewards", "agentRewards", "customers", "schemes", "subscriptions",
    "installments", "draws", "winners", "agentWinners", "reports", "complaints",
    "messages", "sliders", "Expense", "ip"
  ],
  2: [
    "dashboard", "management", "fieldMaster", "agents", "SubAgent",
    "customers", "schemes", "subscriptions", "installments", "draws",
    "winners", "reports", "messages", "rewards", "agentWinners", "agentRewards", "sliders", "complaints", "Expense",
  ],
  3: ["dashboard", "fieldMaster", "agents", "SubAgent", "customers"],
  4: ["dashboard", "agents", "SubAgent", "customers", "subscriptions"],
  5: ["dashboard", "SubAgent", "customers", "subscriptions"],
  6: ["dashboard", "customers", "subscriptions"],
};

const Navdata = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();

  // Reactive roleIds — roleChanged event pe update hoga
  const [roleIds, setRoleIds] = useState<number[]>(() => getRoleIds());

  useEffect(() => {
    const handleRoleChange = () => {
      setRoleIds(getRoleIds());
    };
    window.addEventListener("roleChanged", handleRoleChange);
    return () => window.removeEventListener("roleChanged", handleRoleChange);
  }, []);

  // Check if the user is Sub Agent (Role ID 6), Field Master (Role ID 4), or Main Agent (Role ID 5)
  const numericRoleIds = roleIds.map(Number);
  const isSubAgent = numericRoleIds.includes(6);
  const isFieldMaster = numericRoleIds.includes(4);
  const isMainAgent = numericRoleIds.includes(5);

  const allowedMenuIds = new Set<string>(
    roleIds.flatMap((rid: number) => ROLE_ACCESS[rid] ?? [])
  );

  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [activeSubItem, setActiveSubItem] = useState<string | null>(null);

  useEffect(() => {
    const path = location.pathname;
    const activate = (menuId: string) => {
      setActiveMenu(menuId);
      setActiveSubItem(path);
    };

    if (path.startsWith("/admins")) activate("roles");
    else if (path.startsWith("/ip")) activate("ip");
    else if (path.startsWith("/field-masters") || path.startsWith("/field-masters/payment-calculation") || path.startsWith("/field-masters/blank-print")) activate("fieldMaster");
    else if (path.startsWith("/management")) activate("management");
    else if (path.startsWith("/agents")) activate("agents");
    else if (path.startsWith("/sub-agents")) activate("SubAgent");
    else if (path.startsWith("/customers")) activate("customers");
    else if (path.startsWith("/schemes")) activate("schemes");
    else if (path.startsWith("/tickets")) activate("tickets");
    else if (
      path.startsWith("/subscriptions") ||
      path.startsWith("/subscriptions/payment-calculation") ||
      path.startsWith("/subscriptions/commission-calculation")
    ) activate("subscriptions");
    else if (path.startsWith("/installments")) activate("installments");
    else if (path.startsWith("/draws")) activate("draws");
    else if (path.startsWith("/winners") || path.startsWith("/prizes")) activate("winners");
    else if (path.startsWith("/agent-winners")) activate("agentWinners");
    else if (path.startsWith("/rewards")) activate("rewards");
    else if (path.startsWith("/agent-rewards")) activate("agentRewards");
    else if (path.startsWith("/reports")) activate("reports");
    else if (path.startsWith("/sliders")) activate("sliders");
    else if (path.startsWith("/complaints")) activate("complaints");
    else if (path.startsWith("/manage-messages")) activate("messages");
    else if (
      path.startsWith("/ExpenseList") ||
      path.startsWith("/Addexpense") ||
      path.startsWith("/edit-expense") ||
      path.startsWith("/ExpenseCategories")
    ) activate("Expense");
    else { setActiveMenu(null); setActiveSubItem(null); }
  }, [location.pathname]);

  const toggleMenu = (id: string) =>
    setActiveMenu((prev) => (prev === id ? null : id));

  const isActive = (paths: string[]) =>
    paths.some((p) => location.pathname.startsWith(p));

  const allMenus: any[] = [
    {
      id: "dashboard",
      label: t("nav_dashboard"),
      icon: "ri-dashboard-line",
      isActive: location.pathname === "/dashboard",
      click: () => navigate("/dashboard"),
    },
    {
      id: "ip",
      label: t("IP Management"),
      icon: "ri-network-line",
      stateVariables: activeMenu === "ip",
      click: (e: React.MouseEvent) => { e.preventDefault(); toggleMenu("ip"); },
      subItems: [
        {
          label: t("IP List"),
          link: "/ip",
          isActive: isActive(["/ip"]),
          click: () => navigate("/ip"),
        },
      ],
    },
    {
      id: "roles",
      label: t("nav_users"),
      icon: "ri-shield-user-line",
      stateVariables: activeMenu === "roles",
      click: (e: React.MouseEvent) => { e.preventDefault(); toggleMenu("roles"); },
      subItems: [
        {
          label: t("nav_list_users"),
          link: "/admins",
          isActive: isActive(["/admins"]),
          click: () => navigate("/admins"),
        },
      ],
    },
    {
      id: "schemes",
      label: t("Offers"),
      icon: "ri-calendar-event-line",
      stateVariables: activeMenu === "schemes",
      click: (e: React.MouseEvent) => { e.preventDefault(); toggleMenu("schemes"); },
      subItems: [
        {
          label: t("nav_all_Offer"),
          link: "/schemes",
          isActive: location.pathname === "/schemes",
          click: () => navigate("/schemes"),
        },
      ],
    },
    {
      id: "installments",
      label: t("nav_installments"),
      icon: "ri-money-rupee-circle-line",
      stateVariables: activeMenu === "installments",
      click: (e: any) => { e.preventDefault(); toggleMenu("installments"); },
      subItems: [
        {
          label: t("nav_all_payments"),
          link: "/installments",
          isActive: location.pathname === "/installments",
          click: () => navigate("/installments"),
        },
      ],
    },
    {
      id: "rewards",
      label: t("nav_rewards"),
      icon: "ri-gift-line",
      stateVariables: activeMenu === "rewards",
      click: (e: any) => { e.preventDefault(); toggleMenu("rewards"); },
      subItems: [
        {
          label: t("nav_all_rewards"),
          link: "/rewards",
          isActive: location.pathname === "/rewards",
          click: () => navigate("/rewards"),
        },
      ],
    },
    {
      id: "agentRewards",
      label: t("nav_agent_rewards", { defaultValue: "Agent Rewards" }),
      icon: "ri-user-star-line",
      stateVariables: activeMenu === "agentRewards",
      click: (e: any) => { e.preventDefault(); toggleMenu("agentRewards"); },
      subItems: [
        {
          label: t("nav_all_agent_rewards", { defaultValue: "All Agent Rewards" }),
          link: "/agent-rewards",
          isActive: location.pathname === "/agent-rewards",
          click: () => navigate("/agent-rewards"),
        },
      ],
    },
    {
      id: "management",
      label: t("nav_management"),
      icon: "ri-settings-4-line",
      stateVariables: activeMenu === "management",
      click: (e: React.MouseEvent) => { e.preventDefault(); toggleMenu("management"); },
      subItems: [
        {
          label: t("nav_management_list"),
          link: "/management",
          isActive: location.pathname === "/management" || location.pathname.startsWith("/management/create") || location.pathname.startsWith("/management/edit"),
          click: () => navigate("/management"),
        },
        {
          label: t("management report") || "Management Report",
          link: "/management/report",
          isActive: location.pathname === "/management/report",
          click: () => navigate("/management/report"),
        },
        {
          label: "Paid Commission",
          link: "/management/payment-calculation",
          isActive: location.pathname.startsWith("/management/payment-calculation"),
          click: () => navigate("/management/payment-calculation"),
        },
      ],
    },
    {
      id: "fieldMaster",
      label: t("nav_field_masters"),
      icon: "ri-user-settings-line",
      stateVariables: activeMenu === "fieldMaster",
      click: (e: React.MouseEvent) => { e.preventDefault(); toggleMenu("fieldMaster"); },
      subItems: [
        {
          label: t("nav_field_master_list"),
          link: "/field-masters",
          isActive: location.pathname === "/field-masters",
          click: () => navigate("/field-masters"),
        },
        {
          label: t("field master report") || "Field Master Report",
          link: "/field-masters/report",
          isActive: location.pathname === "/field-masters/report",
          click: () => navigate("/field-masters/report"),
        },
        {
          label: "Paid Commission",
          link: "/field-masters/payment-calculation",
          isActive: location.pathname.startsWith("/field-masters/payment-calculation"),
          click: () => navigate("/field-masters/payment-calculation"),
        },
        {
          label: "Field Master Commission Print",
          link: "/field-masters/blank-print",
          isActive: location.pathname.startsWith("/field-masters/blank-print"),
          click: () => navigate("/field-masters/blank-print"),
        },
      ],
    },
    {
      id: "agents",
      label: t("nav_main_agents"),
      icon: "ri-user-star-line",
      stateVariables: activeMenu === "agents",
      click: (e: any) => { e.preventDefault(); toggleMenu("agents"); },
      subItems: [
        {
          label: t("nav_agents_list"),
          link: "/agents",
          isActive: location.pathname === "/agents",
          click: () => navigate("/agents"),
        },
        ...(!isFieldMaster ? [
          {
            label: t("agents report") || "Main Agent Report",
            link: "/agents/report",
            isActive: location.pathname === "/agents/report",
            click: () => navigate("/agents/report"),
          },
          {
            label: "Paid Commission",
            link: "/agents/payment-calculation",
            isActive: location.pathname.startsWith("/agents/payment-calculation"),
            click: () => navigate("/agents/payment-calculation"),
          }
        ] : []),
      ],
    },
    {
      id: "SubAgent",
      label: t("nav_sub_agents"),
      icon: "ri-user-follow-line",
      stateVariables: activeMenu === "SubAgent",
      click: (e: any) => { e.preventDefault(); toggleMenu("SubAgent"); },
      subItems: [
        {
          label: t("nav_all_sub_agents"),
          link: "/sub-agents",
          isActive: location.pathname === "/sub-agents",
          click: () => navigate("/sub-agents"),
        },
        ...(!isFieldMaster ? [
          {
            label: t("sub agent report") || "Sub Agent Report",
            link: "/sub-agents/report",
            isActive: location.pathname === "/sub-agents/report",
            click: () => navigate("/sub-agents/report"),
          },
          {
            label: "Customer Payment Report",
            link: "/sub-agents/customer-payments",
            isActive: location.pathname === "/sub-agents/customer-payments",
            click: () => navigate("/sub-agents/customer-payments"),
          },
          {
            label: "Sub Agent Gift Report Manually",
            link: "/sub-agents/gift-report",
            isActive: location.pathname === "/sub-agents/gift-report",
            click: () => navigate("/sub-agents/gift-report"),
          }
        ] : []),
      ],
    },
    {
    
      id: "customers",
      label: t("nav_customers"),
      icon: "ri-team-line",
      stateVariables: activeMenu === "customers",
      click: (e: any) => { e.preventDefault(); toggleMenu("customers"); },
      subItems: [
        {
          label: t("nav_all_customers"),
          link: "/customers",
          isActive: location.pathname === "/customers",
          click: () => navigate("/customers"),
        },
        ...(!isFieldMaster && !isMainAgent ? [{
          label: t("Pending Winner Customer List") || "Pending Winner Customer List",
          link: "/customers/pending-winners",
          isActive: location.pathname === "/customers/pending-winners",
          click: () => navigate("/customers/pending-winners"),
        }] : []),
        // ✅ CONDITION: Sirf Sub Agent (role 6) ke liye hide kiya, baaki sabko dikhega. AND ALSO HIDE FOR FIELD MASTER (role 4)
        ...(!isSubAgent && !isFieldMaster ? [{
          label: t("customer wise sub agent report") || "Customer Wise Sub Agent Report",
          link: "/sub-agents/customer-report",
          isActive: location.pathname === "/sub-agents/customer-report",
          click: () => navigate("/sub-agents/customer-report"),
        }] : []),
      ],
    },
    {
      id: "subscriptions",
      label: t("nav_subscriptions"),
      icon: "ri-file-list-3-line",
      stateVariables: activeMenu === "subscriptions",
      click: (e: React.MouseEvent) => { e.preventDefault(); toggleMenu("subscriptions"); },
      subItems: [
        // Subscriptions List (Ledger)
        {
          label: t("nav_manage_subscriptions"),
          link: "/subscriptions",
          isActive: location.pathname === "/subscriptions" || location.pathname.startsWith("/subscriptions/ledger"),
          click: () => navigate("/subscriptions"),
        },
        // ✅ Subscription Pending List visible to Admin, Staff, and Field Master (FM)
        ...(!isMainAgent && !isSubAgent ? [
          {
            label: t("nav_sub_pending"),
            link: "/subscriptions/pending",
            isActive: location.pathname === "/subscriptions/pending",
            click: () => navigate("/subscriptions/pending"),
          },
        ] : []),
        // Other reports: hidden from FM, Main Agent, Sub Agent
        ...(!isFieldMaster && !isMainAgent && !isSubAgent ? [
          {
            label: t("nav_sub_payment"),
            link: "/subscriptions/payment-list",
            isActive: location.pathname.startsWith("/subscriptions/payment-list"),
            click: () => navigate("/subscriptions/payment-list"),
          },
          {
            label: "User Collection Report",
            link: "/reports/user-collection",
            isActive: location.pathname === "/reports/user-collection",
            click: () => navigate("/reports/user-collection"),
          },
          {
            label: "Ledger Report",
            link: "/subscriptions/draw-ledger",
            isActive: location.pathname === "/subscriptions/draw-ledger",
            click: () => navigate("/subscriptions/draw-ledger"),
          },
          {
            label: "Deposit Report",
            link: "/subscriptions/draw-deposit",
            isActive: location.pathname === "/subscriptions/draw-deposit",
            click: () => navigate("/subscriptions/draw-deposit"),
          }
        ] : []),
      ],
    },
    {
      id: "winners",
      label: t("nav_winners_prizes"),
      icon: "ri-trophy-line",
      stateVariables: activeMenu === "winners",
      click: (e: any) => { e.preventDefault(); toggleMenu("winners"); },
      subItems: [
        {
          label: t("nav_all_winners"),
          link: "/winners",
          isActive: location.pathname === "/winners",
          click: () => navigate("/winners"),
        },
        {
          label: t("Winner Register") || "Winner Register",
          link: "/winners/register",
          isActive: location.pathname === "/winners/register",
          click: () => navigate("/winners/register"),
        },
        {
          label: "Prize Declaration Ledger",
          link: "/winners/prize-declaration",
          isActive: location.pathname === "/winners/prize-declaration",
          click: () => navigate("/winners/prize-declaration"),
        },
      ],
    },
    {
      id: "agentWinners",
      label: t("nav_agent_winners", { defaultValue: "Agent Draw / Winners" }),
      icon: "ri-user-star-fill",
      stateVariables: activeMenu === "agentWinners",
      click: (e: any) => { e.preventDefault(); toggleMenu("agentWinners"); },
      subItems: [
        { label: t("Agent Winner List"), link: "/agent-winners", click: () => navigate("/agent-winners") },
        { label: t("Declare Agent Draw"), link: "/agent-winners/declare", click: () => navigate("/agent-winners/declare") },
      ],
    },

    {
      id: "complaints",
      label: t("Suggestions"),
      icon: "ri-message-3-line",
      stateVariables: activeMenu === "complaints",
      click: (e: any) => { e.preventDefault(); toggleMenu("complaints"); },
      subItems: [
        {
          label: t("nav_all_complaints"),
          link: "/complaints",
          isActive: location.pathname === "/complaints",
          click: () => navigate("/complaints"),
        },
        {
          label: "Customer Tracker",
          link: "/customer-tracker",
          isActive: location.pathname === "/customer-tracker",
          click: () => navigate("/customer-tracker"),
        },
        {
          label: t("nav_all_agent_requests"),
          link: "/manage-agent-requests",
          isActive: location.pathname === "/manage-agent-requests",
          click: () => navigate("/manage-agent-requests"),
        },
      ],
    },
    {
      id: "messages",
      label: t("nav_manage_messages"),
      icon: "ri-mail-send-line",
      stateVariables: activeMenu === "messages",
      click: (e: any) => { e.preventDefault(); toggleMenu("messages"); },
      subItems: [
        {
          label: t("nav_all_messages"),
          link: "/manage-messages",
          isActive: location.pathname === "/manage-messages",
          click: () => navigate("/manage-messages"),
        },

      ],
    },
    {
      id: "sliders",
      label: t("nav_sliders"),
      icon: "ri-slideshow-line",
      stateVariables: activeMenu === "sliders",
      click: (e: React.MouseEvent) => { e.preventDefault(); toggleMenu("sliders"); },
      subItems: [
        {
          label: t("nav_all_sliders"),
          link: "/sliders",
          isActive: location.pathname === "/sliders" || location.pathname.startsWith("/sliders"),
          click: () => navigate("/sliders"),
        },
      ],
    },
    {
      id: "Expense",
      label: t("nav_expense"),
      icon: "ri-money-dollar-circle-line",
      stateVariables: activeMenu === "Expense",
      click: (e: any) => { e.preventDefault(); toggleMenu("Expense"); },
      subItems: [
        {
          label: t("nav_expense_list"),
          link: "/ExpenseList",
          isActive: location.pathname === "/ExpenseList",
          click: () => navigate("/ExpenseList"),
        },
      ],
    },
  ];

  const allowedMenus = allMenus.filter((menu) => allowedMenuIds.has(menu.id));

  return allowedMenus;
};

export default Navdata;
