

import axios, { AxiosHeaders, AxiosInstance, AxiosRequestConfig } from "axios";
import config from "../config";

const { api } = config;
const CHANNEL = "admin_auth_channel";
const SESSION_FLAG = "adminSessionAlive";

const axiosInstance: AxiosInstance = axios.create({
  baseURL: api.API_URL,
  withCredentials: true,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

/* ================= COOKIE HELPERS ================= */

/** Kisi bhi cookie ka value padhna */
const getCookie = (name: string): string | null => {
  try {
    const match = document.cookie
      .split("; ")
      .find((row) => row.startsWith(`${name}=`));
    if (!match) return null;
    return decodeURIComponent(match.split("=")[1]);
  } catch {
    return null;
  }
};

/** admin_user cookie se user object padhna */
const getUserFromCookie = (): any => {
  try {
    const value = getCookie("admin_user");
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
};

/** admin_roles cookie se roles array padhna
 *  Backend login response mein set hona chahiye:
 *  Cookie::make('admin_roles', json_encode($roles), ...)
 */
const getRolesFromCookie = (): Array<{
  role_id: number;
  role_record_id: number;
  role_record_type: string;
}> => {
  try {
    const value = getCookie("admin_roles");
    return value ? JSON.parse(value) : [];
  } catch {
    return [];
  }
};

/* ================= REQUEST INTERCEPTOR ================= */
axiosInstance.interceptors.request.use(
  (cfg) => cfg,
  (error) => Promise.reject(error),
);

/* ================= RESPONSE INTERCEPTOR ================= */
axiosInstance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    let message = "Something went wrong";

    if (error.response) {
      switch (error.response.status) {
        case 401: {
          const isLogin = window.location.pathname.includes("/login");
          if (!isLogin) {
            clearAuthorization();
            window.location.href = `${process.env.PUBLIC_URL || ""}/login`;
          }
          message = error.response?.data?.message || "Unauthorized";
          break;
        }
        case 403:
          message = "Permission denied.";
          break;
        case 422:
          message = error.response.data?.message || "Validation error";
          break;
        case 404:
          message = "Not found";
          break;
        case 500:
          message = "Server error";
          break;
        default:
          message = error.response.data?.message || error.message;
      }
    }

    error.message = message;
    return Promise.reject(error);
  },
);

/* ================= AUTH HELPERS ================= */

export const setAuthorization = (_token: string, _user: any) => {
  sessionStorage.setItem(SESSION_FLAG, "true");
  try {
    const ch = new BroadcastChannel(CHANNEL);
    ch.postMessage({ type: "AUTH_ACTIVE" });
    setTimeout(() => ch.close(), 200);
  } catch {}
};

export const clearAuthorization = () => {
  sessionStorage.removeItem(SESSION_FLAG);
  try {
    const ch = new BroadcastChannel(CHANNEL);
    ch.postMessage({ type: "AUTH_LOGOUT" });
    setTimeout(() => ch.close(), 200);
  } catch {}
};

/* ================= ROLE HELPERS (Cookie-based) ================= */

/** Primary role ID — admin_roles cookie se (highest priority role = min role_id), fallback admin_user cookie */
export const getRoleId = (): number => {
  const roles = getRolesFromCookie();
  if (Array.isArray(roles) && roles.length > 0) {
    return Math.min(...roles.map((r) => Number(r.role_id)));
  }
  return getUserFromCookie()?.role_id ?? 0;
};

/** Saare role IDs array — admin_roles cookie se
 *  Sidebar filtering ke liye use karo */
export const getRoleIds = (): number[] => {
  const roles = getRolesFromCookie();
  if (roles.length > 0) {
    return roles.map((r) => Number(r.role_id));
  }
  // Fallback: primary role se
  const primary = getRoleId();
  return primary ? [Number(primary)] : [];
};

/** Specific role ka record — profile page ke liye
 *  e.g. getRoleRecord(3) → { role_id: 3, role_record_id: 5, role_record_type: 'Management' }
 */
export const getRoleRecord = (
  roleId: number,
): {
  role_id: number;
  role_record_id: number;
  role_record_type: string;
} | null => {
  const roles = getRolesFromCookie();
  return roles.find((r) => r.role_id === roleId) ?? null;
};

/** Check karo ki logged-in user ke paas specific role hai ya nahi */
export const hasRole = (roleId: number): boolean => {
  return getRoleIds().includes(roleId);
};

/** Logged-in user ka full object */
export const getLoggedInUser = () => {
  const user = getUserFromCookie();
  if (!user) return null;
  return { user };
};

/** Storage URL helper */
export const getStorageUrl = (path?: string | null) => {
  if (!path) return null;
  return `${api.API_URL}/storage/${path}`;
};

/* ================= API CLIENT ================= */

export class APIClient {
  get<T = any>(url: string, params?: any): Promise<T> {
    const config = (params && typeof params === "object" && params.params !== undefined)
      ? params
      : { params };
    return axiosInstance.get(url, config);
  }

  post<T = any>(url: string, data?: any, cfg?: AxiosRequestConfig): Promise<T> {
    if (data instanceof FormData) {
      if (!cfg) cfg = {};
      if (!cfg.headers) cfg.headers = new AxiosHeaders();
      (cfg.headers as AxiosHeaders).set("Content-Type", "multipart/form-data");
    }
    return axiosInstance.post(url, data, cfg);
  }

  patch<T = any>(
    url: string,
    data?: any,
    cfg?: AxiosRequestConfig,
  ): Promise<T> {
    return axiosInstance.patch(url, data, cfg);
  }

  put<T = any>(url: string, data?: any, cfg?: AxiosRequestConfig): Promise<T> {
    if (data instanceof FormData) {
      if (!cfg) cfg = {};
      if (!cfg.headers) cfg.headers = new AxiosHeaders();
      (cfg.headers as AxiosHeaders).set("Content-Type", "multipart/form-data");
    }
    return axiosInstance.put(url, data, cfg);
  }

  delete<T = any>(url: string, cfg?: AxiosRequestConfig): Promise<T> {
    return axiosInstance.delete(url, cfg);
  }

  create<T = any>(
    url: string,
    data?: any,
    cfg?: AxiosRequestConfig,
  ): Promise<T> {
    return this.post(url, data, cfg);
  }

  update<T = any>(
    url: string,
    data?: any,
    cfg?: AxiosRequestConfig,
  ): Promise<T> {
    return this.put(url, data, cfg);
  }
}

/**
 * Check if a scheme has already started (is_started flag, winners exist, or draw date passed).
 */
export const checkSchemeStarted = (scheme: any): boolean => {
  if (!scheme) return false;
  if (scheme.is_started === true || scheme.is_started === 1 || scheme.is_started === "1") {
    return true;
  }
  const today = new Date().toISOString().split("T")[0];
  const checkDate = (d: any) => {
    if (!d) return false;
    const str = String(d).split("T")[0].split(" ")[0];
    return str <= today;
  };
  if (checkDate(scheme.first_draw_date) || checkDate(scheme.draw_date) || checkDate(scheme.start_date)) {
    return true;
  }
  if (Array.isArray(scheme.installments)) {
    if (scheme.installments.some((inst: any) => checkDate(inst?.draw_date))) {
      return true;
    }
  }
  return false;
};
