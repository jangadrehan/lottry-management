// import { profileSuccess, profileError } from "./reducer";
// import { APIClient } from "../../../helpers/api_helper";

// const api = new APIClient();

// export const fetchProfile = () => async (dispatch: any) => {
//   try {
//     const res: any = await api.get("/api/admin/profile");
//     // ✅ Kuch store nahi — sirf Redux update
//     dispatch(profileSuccess(res.user));
//   } catch (error) {
//     dispatch(profileError("Failed to load profile"));
//   }
// };

// export const editProfile = (formData: FormData) => async (dispatch: any) => {
//   try {
//     const res: any = await api.post("/api/admin/profile", formData);
//     // ✅ Kuch store nahi — sirf Redux update
//     dispatch(profileSuccess(res.user));
//   } catch (error) {
//     dispatch(profileError("Profile update failed"));
//   }
// };

import { profileSuccess, profileError } from "./reducer";
import { APIClient } from "../../../helpers/api_helper";

const api = new APIClient();

const getCookieUser = (): any => {
  try {
    const match = document.cookie
      .split("; ")
      .find((r) => r.startsWith("admin_user="));
    return match ? JSON.parse(decodeURIComponent(match.split("=")[1])) : null;
  } catch {
    return null;
  }
};

const updateCookieAndNotify = (freshUser: any) => {
  const cookieValue = encodeURIComponent(JSON.stringify(freshUser));
  document.cookie = `admin_user=${cookieValue}; path=/; secure; samesite=strict`;
  window.dispatchEvent(new Event("roleChanged"));
};

export const fetchProfile = () => async (dispatch: any) => {
  try {
    const res: any = await api.get("/api/admin/profile");
    const freshUser = res.user;

    // ✅ Cookie se compare karo — DB se role change detect hoga
    const cookieUser = getCookieUser();
    if (cookieUser && freshUser?.role_id !== cookieUser.role_id) {
      updateCookieAndNotify(freshUser);
    }

    dispatch(profileSuccess(freshUser));
  } catch (error) {
    dispatch(profileError("Failed to load profile"));
  }
};

export const editProfile = (formData: FormData) => async (dispatch: any) => {
  try {
    const res: any = await api.post("/api/admin/profile", formData);
    const freshUser = res.user;

    // ✅ Frontend se save hone pe bhi cookie + event
    updateCookieAndNotify(freshUser);

    dispatch(profileSuccess(freshUser));
  } catch (error) {
    dispatch(profileError("Profile update failed"));
  }
};
