import api from "../api_helper";

export interface ComplaintPayload {
  subject: string;
  phone: string;
  message: string;
  scheme_id?: number | null;
  user_id?: number | null;
}

export interface ComplaintResponse {
  message: string;
  data: {
    id: number;
    subject: string;
    phone: string;
    message: string;
    scheme_id: number | null;
    user_id: number | null;
    created_at: string;
    updated_at: string;
  };
}

// ✅ Public endpoint — no auth needed
export async function submitComplaint(
  payload: ComplaintPayload,
): Promise<ComplaintResponse> {
  const res = await api.post<ComplaintResponse>("/complaints", payload);
  return res.data;
}
