import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownToggle,
} from "reactstrap";
import { createSelector } from "reselect";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";

import avatarFallback from "../../assets/images/users/user-dummy-img.jpg";
import { fetchProfile } from "../../slices/auth/profile/thunk";
import { logoutUser } from "../../slices/auth/login/thunk";
import { getRoleId } from "../../helpers/api_helper";

/* ── Role ID → Display Name ── */
const ROLE_KEYS: Record<number, string> = {
  1: "role_super_admin",
  2: "role_staff",
  3: "role_management",
  4: "role_field_master",
  5: "role_main_agent",
  6: "role_sub_agent",
};

const getRoleKey = (roleId: number | string | undefined): string => {
  if (!roleId) return "role_admin";
  return ROLE_KEYS[Number(roleId)] ?? "role_admin";
};

const resolveImage = (url: string | null | undefined): string | null => {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url.replace(/\/storage\/(?!app\/public\/)/, "/storage/app/public/");
  }
  return `https://api.maaheenursery.com/storage/app/public/${url}`;
};

const ProfileDropdown = () => {
  const { t } = useTranslation();
  const dispatch: any = useDispatch();
  const navigate = useNavigate();

  const selectUser = createSelector(
    (state: any) => state.Profile,
    (profile) => profile.user,
  );

  const reduxUser = useSelector(selectUser);
  const [userName, setUserName] = useState("Admin");
  const [roleName, setRoleName] = useState("Admin");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [isProfileDropdown, setIsProfileDropdown] = useState(false);

  const toggleProfileDropdown = () => setIsProfileDropdown((prev) => !prev);

  useEffect(() => {
    if (!reduxUser) dispatch(fetchProfile());
  }, [dispatch, reduxUser]);

  useEffect(() => {
    if (!reduxUser) return;
    const name = reduxUser.first_name || reduxUser.name || reduxUser.email || "Admin";
    setUserName(name);
    setAvatar(resolveImage(reduxUser.avatar));
    const effectiveRoleId = getRoleId() || reduxUser.role_id;
    setRoleName(getRoleKey(effectiveRoleId));
  }, [reduxUser]);

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser());
    } catch (e) {
      // ignore
    } finally {
      document.cookie = "admin_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      document.cookie = "admin_user=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      navigate("/login", { replace: true });
    }
  };

  return (
    <>
      <style>{`
        /* ── Base styles ── */
        .topbar-user.header-item {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          padding: 0 4px !important;
          position: relative !important;
        }
        .topbar-user .btn {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          padding: 4px 6px !important;
          border-radius: 10px !important;
          transition: background 0.15s !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
        }
        .topbar-user .btn:hover,
        .topbar-user .btn:focus,
        .topbar-user .btn:active {
          background: #ede8e0 !important;
          box-shadow: none !important;
          outline: none !important;
        }
        .topbar-user .header-profile-user {
          width: 32px !important;
          height: 32px !important;
          border-radius: 8px !important;
          object-fit: cover;
          border: 1.5px solid #e2ddd6 !important;
          flex-shrink: 0 !important;
        }
        .topbar-user .fw-medium {
          color: #1e293b !important;
          font-size: 13px !important;
          font-weight: 600 !important;
          white-space: nowrap !important;
        }
        .topbar-user .text-muted,
        .topbar-user .fs-12 {
          color: #94a3b8 !important;
          font-size: 11px !important;
          white-space: nowrap !important;
        }
        
        /* ── DROPDOWN MENU FIX ── */
        .topbar-user .dropdown-menu {
          background-color: #ffffff !important;
          border: 1px solid #e8e3db !important;
          box-shadow: 0 8px 28px rgba(51, 65, 85, 0.12) !important;
          border-radius: 10px !important;
          min-width: 200px !important;
          max-width: 280px !important;
          width: auto !important;
          padding: 6px !important;
          margin-top: 8px !important;
          position: absolute !important;
          right: 0 !important;
          left: auto !important;
          top: 100% !important;
          z-index: 1000 !important;
        }
        /* Prevent full-width on mobile */
        .topbar-user .dropdown-menu.show {
          display: block !important;
          inset: auto 0 auto auto !important;
        }
        .topbar-user .dropdown-header {
          color: #94a3b8 !important;
          font-size: 11px !important;
          font-weight: 600 !important;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          padding: 6px 12px 4px !important;
          white-space: nowrap !important;
        }
        .topbar-user .dropdown-item {
          color: #334155 !important;
          font-size: 13px !important;
          padding: 8px 12px !important;
          border-radius: 6px !important;
          transition: background 0.12s, color 0.12s !important;
          display: flex !important;
          align-items: center !important;
          gap: 6px !important;
          cursor: pointer !important;
          white-space: nowrap !important;
        }
        .topbar-user .dropdown-item:hover {
          background-color: #f8f7f4 !important;
          color: #1e293b !important;
        }
        .topbar-user .dropdown-divider {
          border-color: #ede8e0 !important;
          margin: 4px 0 !important;
        }
        .topbar-user .dropdown-item.text-danger,
        .topbar-user .dropdown-item:last-child {
          color: #dc2626 !important;
        }
        .topbar-user .dropdown-item:last-child:hover {
          background-color: #fff4f4 !important;
          color: #b91c1c !important;
        }
        
        /* ── DARK THEME ── */
        [data-bs-theme="dark"] .topbar-user .btn:hover {
          background: rgba(255, 255, 255, 0.07) !important;
        }
        [data-bs-theme="dark"] .topbar-user .header-profile-user {
          border-color: rgba(255, 255, 255, 0.15) !important;
        }
        [data-bs-theme="dark"] .topbar-user .fw-medium { color: #e2e8f0 !important; }
        [data-bs-theme="dark"] .topbar-user .dropdown-menu {
          background-color: #162032 !important;
          border-color: rgba(255, 255, 255, 0.08) !important;
          box-shadow: 0 8px 28px rgba(0,  0, 0, 0.45) !important;
        }
        [data-bs-theme="dark"] .topbar-user .dropdown-header {
          color: rgba(203, 213, 225, 0.4) !important;
        }
        [data-bs-theme="dark"] .topbar-user .dropdown-item {
          color: rgba(203, 213, 225, 0.75) !important;
        }
        [data-bs-theme="dark"] .topbar-user .dropdown-item:hover {
          background-color: rgba(255, 255, 255, 0.06) !important;
          color: #ffffff !important;
        }
        [data-bs-theme="dark"] .topbar-user .dropdown-divider {
          border-color: rgba(255, 255, 255, 0.07) !important;
        }

        /* ── RESPONSIVE ── */
        @media (max-width: 991px) {
          .topbar-user .btn {
            padding: 2px 4px !important;
          }
          .topbar-user .header-profile-user {
            width: 28px !important;
            height: 28px !important;
          }
          .topbar-user .fw-medium {
            display: none !important;
          }
          .topbar-user .fs-12 {
            display: none !important;
          }
          .topbar-user .dropdown-menu {
            min-width: 160px !important;
            right: 0 !important;
            left: auto !important;
          }
        }

        @media (max-width: 576px) {
          .topbar-user .header-profile-user {
            width: 24px !important;
            height: 24px !important;
          }
          .topbar-user .dropdown-menu {
            min-width: 140px !important;
            right: -10px !important;
          }
          .topbar-user .dropdown-item {
            font-size: 12px !important;
            padding: 6px 10px !important;
          }
          .topbar-user .dropdown-header {
            font-size: 10px !important;
            padding: 4px 10px 2px !important;
          }
        }

        @media (max-width: 400px) {
          .topbar-user .header-profile-user {
            width: 20px !important;
            height: 20px !important;
          }
          .topbar-user .dropdown-menu {
            min-width: 120px !important;
            right: -15px !important;
          }
          .topbar-user .dropdown-item {
            font-size: 11px !important;
            padding: 4px 8px !important;
          }
        }
      `}</style>

      <Dropdown
        isOpen={isProfileDropdown}
        toggle={toggleProfileDropdown}
        className="ms-sm-3 header-item topbar-user"
      >
        <DropdownToggle tag="button" type="button" className="btn">
          <span className="d-flex align-items-center">
            <img
              className="rounded-circle header-profile-user"
              src={avatar || avatarFallback}
              alt="Avatar"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = avatarFallback;
              }}
            />
            <span className="text-start ms-xl-2">
              <span className="d-none d-xl-inline-block ms-1 fw-medium">
                {userName}
              </span>
              <span className="d-none d-xl-block ms-1 fs-12 text-muted">
                {t(roleName)}
              </span>
            </span>
          </span>
        </DropdownToggle>

        <DropdownMenu className="dropdown-menu-end">
          <h6 className="dropdown-header">{t("welcome", { name: userName })}</h6>

          <DropdownItem tag={Link} to="/profile">
            <i className="mdi mdi-account-circle me-1" /> {t("profile")}
          </DropdownItem>

          <DropdownItem divider />

          <DropdownItem onClick={handleLogout} style={{ cursor: "pointer" }}>
            <i className="mdi mdi-logout me-1" /> {t("logout")}
          </DropdownItem>
        </DropdownMenu>
      </Dropdown>
    </>
  );
};

export default ProfileDropdown;