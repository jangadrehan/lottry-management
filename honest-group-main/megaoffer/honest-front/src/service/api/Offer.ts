import api from "../api_helper";

export interface Gift {
  name: string;
  image?: string;
}

export interface Scheme {
  titleEn: string;
  titleGu: string;
  id: number;
  name: string;
  description?: string;
  thumbnail?: string;
  total_members?: number;
  duration_months?: number;
  monthly_amount?: number;
  start_date?: string;
  end_date?: string;
  status: "active" | "completed" | "upcoming";
  gifts?: Gift[];
  part_number?: string;
  prize_description?: string;
  total_draws?: number;
  created_at?: string;
  updated_at?: string;
}

export interface ApiListResponse<T> {
  success: boolean;
  data: T[];
}

export interface ApiSingleResponse<T> {
  success: boolean;
  data: T;
}

function mapScheme(s: any): Scheme {
  const isActive = s.is_active === 1 || s.is_active === true || s.is_active === "1" || s.status === "active";
  return {
    ...s,
    name: s.scheme_name || s.name,
    part_number: s.scheme_name || s.name,
    status: isActive ? "active" : "completed",
    total_draws: s.total_draws || 0,
  };
}

// ✅ Public endpoint — no auth token needed (used by Results page and Offers)
export async function getAllSchemes(signal?: AbortSignal): Promise<Scheme[]> {
  try {
    // Public route — no auth needed
    const res = await api.get<ApiListResponse<Scheme>>("/public/schemes", { signal });
    const list = res.data?.data || res.data || [];
    return (Array.isArray(list) ? list : [])
      .filter((s: any) => s.is_active === 1 || s.is_active === true || s.is_active === "1" || s.status === "active")
      .map(mapScheme);
  } catch {
    // Fallback for admin panel (authenticated)
    const res = await api.get<ApiListResponse<Scheme>>("/admin/schemes?status=active", { signal });
    const list = res.data?.data || res.data || [];
    return (Array.isArray(list) ? list : [])
      .filter((s: any) => s.is_active === 1 || s.is_active === true || s.is_active === "1" || s.status === "active")
      .map(mapScheme);
  }
}

// ✅ Admin-only — keep using /admin/schemes directly
export async function getAllSchemesAdmin(): Promise<Scheme[]> {
  const res = await api.get<ApiListResponse<Scheme>>("/admin/schemes");
  return res.data.data.map(mapScheme);
}

export async function getSchemeById(id: number): Promise<Scheme> {
  const res = await api.get<ApiSingleResponse<Scheme>>(`/admin/schemes/${id}`);
  return mapScheme(res.data.data);
}

export async function getInstallmentsByScheme(
  schemeId: string | number,
): Promise<any[]> {
  const res = await api.get(`/installments/scheme/${schemeId}`);
  if (res.data && Array.isArray(res.data.data)) {
    return res.data.data;
  }
  if (Array.isArray(res.data)) {
    return res.data;
  }
  return [];
}
