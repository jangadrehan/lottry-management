import {
  loginSuccess,
  logoutUserSuccess,
  apiError,
  reset_login_flag,
} from "./reducer";
import { clearProfile } from "../profile/reducer";
import {
  APIClient,
  setAuthorization,
  clearAuthorization,
} from "../../../helpers/api_helper";

const api = new APIClient();

export const loginUser = (values: any) => async (dispatch: any) => {
  try {
    const response: any = await api.create("/api/login", values);
    if (response?.step === "2fa_setup_required") {
      return {
        payload: { step: "2fa_setup_required", admin_id: response.admin_id },
      };
    }
    if (response?.step === "otp_required") {
      return { payload: { step: "otp_required", admin_id: response.admin_id } };
    }
    return { payload: { step: "otp_required" } };
  } catch (err: any) {
    dispatch(apiError(err || "Login failed"));
    return { payload: { error: true } };
  }
};

export const verify2FA =
  (adminId: number, googleOtp: string) => async (dispatch: any) => {
    try {
      const response: any = await api.create("/api/login/2fa/verify", {
        admin_id: adminId,
        google_otp: googleOtp,
      });

      if (!response?.user) {
        dispatch(apiError("Login failed"));
        return { payload: { error: true } };
      }

      const roleId =
        response.role_id ||
        (Array.isArray(response.roles) && response.roles.length > 0
          ? Math.min(...response.roles.map((r: any) => Number(r.role_id)))
          : response.user?.role_id);
      const userWithRole = { ...response.user, role_id: Number(roleId) };

      // ✅ Token in httpOnly cookie (from backend)
      // User in regular cookie (from backend)
      // We just set session flag
      setAuthorization("", userWithRole);
      dispatch(loginSuccess({ user: userWithRole }));
      dispatch(clearProfile());

      return { payload: { step: "logged_in" } };
    } catch (err: any) {
      dispatch(apiError(err || "2FA verification failed"));
      return { payload: { error: true } };
    }
  };

export const logoutUser = () => async (dispatch: any) => {
  try {
    await api.post("/api/admin/logout");
  } catch {
  } finally {
    clearAuthorization();
    dispatch(logoutUserSuccess());
    dispatch(clearProfile());
  }
};

export const resetLoginFlag = () => (dispatch: any) =>
  dispatch(reset_login_flag());
