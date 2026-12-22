/**
 * ROLE_ROUTE_ACCESS
 *
 * 1 = Super Admin
 * 2 = Staff
 * 3 = Management  → full hierarchy CRUD (backend filters by management_id)
 * 4 = Field Master → agents + sub-agents + customers
 * 5 = Main Agent   → sub-agents + customers
 * 6 = Sub Agent    → customers only
 *
 * NOTE: Management (role 3) route access is intentionally broad.
 * The backend enforces the "same mobile = full access / different mobile = FM only"
 * rule at the API layer — frontend only needs the route guard.
 */
export const ROLE_ROUTE_ACCESS: Record<number, string[]> = {
  1: ["*"],
  2: [
    "/dashboard",
    "/management",
    "/admins",
    "/field-masters",
    "/agents",
    "/rewards",
    "/agentRewards",
    "/agent-winners",
    "/sub-agents",
    "/customers",
    "/schemes",
    "/subscriptions",
    "/installments",
    "/draws",
    "/winners",
    "/prizes",
    "/manage-messages",
    "/reports",
    "/profile",
    "/complaints",
    "/messages",
    "/sliders",
    "/ExpenseList",
    "/Addexpense",
    "/edit-expense",
    "/ExpenseCategories",
  ],
  3: [
    "/dashboard",
    "/field-masters",
    "/agents",
    "/sub-agents",
    "/customers",
    "/winners",
    "/profile",
  ],
  4: ["/dashboard", "/agents", "/sub-agents", "/customers", "/profile", "/subscriptions"],
  5: ["/dashboard", "/sub-agents", "/customers", "/profile", "/subscriptions"],
  6: ["/dashboard", "/customers", "/profile", "/subscriptions"],
};

/**
 * ROLE_ROUTE_DENIED
 * Explicit blocks win over any prefix match in ROLE_ROUTE_ACCESS.
 */
export const ROLE_ROUTE_DENIED: Record<number, string[]> = {
  /** Staff: blocked from activity logs */
  2: ["/activity-logs"],

  /** Management: blocked only from admin panel + activity logs */
  3: ["/admins", "/management", "/activity-logs"],

  /** Field Master: blocked from field-masters list and admin panel + activity logs + pending-winners */
  4: ["/field-masters", "/admins", "/management", "/activity-logs", "/customers/pending-winners"],

  /** Agent: blocked from field-masters, agents list, admin panel + activity logs + pending-winners */
  5: ["/field-masters", "/agents", "/admins", "/management", "/activity-logs", "/customers/pending-winners"],

  /** Sub Agent: blocked from everything above customer level + activity logs */
  // ✅ SIRF SUB AGENT (ROLE 6) KE LIYE /sub-agents & /reports BLOCK KIYA
  6: [
    "/admins",
    "/field-masters",
    "/agents",
    "/sub-agents",
    "/management",
    "/reports",
    "/activity-logs",
  ],
};

/**
 * canAccess
 *
 * Returns true if the role may visit pathname.
 * Denial check runs first — explicit denials always win.
 */
export const canAccess = (roleIds: number[], pathname: string): boolean => {
  return roleIds.some((rid) => {
    const denied = ROLE_ROUTE_DENIED[rid] ?? [];
    const isDenied = denied.some((deniedRoute) =>
      pathname.startsWith(deniedRoute),
    );
    if (isDenied) return false;

    const allowed = ROLE_ROUTE_ACCESS[rid] ?? [];
    if (allowed.includes("*")) return true;

    return allowed.some((route) => pathname.startsWith(route));
  });
};
