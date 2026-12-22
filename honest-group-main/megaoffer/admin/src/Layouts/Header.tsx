// import React, { useState, useEffect } from "react";
// import { Dropdown, DropdownMenu, DropdownToggle } from "reactstrap";
// import { useTranslation } from "react-i18next";

// import { APIClient } from "../helpers/api_helper";

// import FullScreenDropdown from "../Components/Common/FullScreenDropdown";
// import ProfileDropdown from "../Components/Common/ProfileDropdown";
// import LightDark from "../Components/Common/LightDark";

// import { changeSidebarVisibility } from "../slices/thunks";
// import { useSelector, useDispatch } from "react-redux";
// import { createSelector } from "reselect";

// const api = new APIClient();

// const Header = ({ onChangeLayoutMode, layoutModeType, headerClass }: any) => {
//   const dispatch: any = useDispatch();
//   const { t, i18n } = useTranslation();

//   const selectDashboardData = createSelector(
//     (state: any) => state.Layout,
//     (sidebarVisibilitytype) => sidebarVisibilitytype.sidebarVisibilitytype,
//   );
//   const sidebarVisibilitytype = useSelector(selectDashboardData);

//   const [langDropdown, setLangDropdown] = useState<boolean>(false);
//   const toggleLangDropdown = () => setLangDropdown(!langDropdown);

//   const [maintenance, setMaintenance] = useState<boolean>(false);
//   const [maintLoading, setMaintLoading] = useState<boolean>(false);

//   useEffect(() => {
//     api
//       .get<{ maintenance: boolean }>("/api/admin/maintenance")
//       .then((res: any) => {
//         setMaintenance(res?.maintenance ?? false);
//       })
//       .catch(() => { });
//   }, []);

//   const toggleMaintenance = async () => {
//     if (maintLoading) return;
//     setMaintLoading(true);
//     try {
//       const res: any = await api.post("/api/admin/maintenance/toggle");
//       setMaintenance(res?.maintenance ?? false);
//     } catch {
//     } finally {
//       setMaintLoading(false);
//     }
//   };

//   const changeLanguage = (lang: string) => {
//     i18n.changeLanguage(lang);
//     setLangDropdown(false);
//   };

//   const toogleMenuBtn = () => {
//     const windowSize = document.documentElement.clientWidth;
//     const humberIcon = document.querySelector(".hamburger-icon") as HTMLElement;
//     dispatch(changeSidebarVisibility("show"));

//     if (windowSize > 767) humberIcon.classList.toggle("open");

//     if (document.documentElement.getAttribute("data-layout") === "horizontal") {
//       document.body.classList.contains("menu")
//         ? document.body.classList.remove("menu")
//         : document.body.classList.add("menu");
//     }

//     if (
//       sidebarVisibilitytype === "show" &&
//       (document.documentElement.getAttribute("data-layout") === "vertical" ||
//         document.documentElement.getAttribute("data-layout") === "semibox")
//     ) {
//       if (windowSize < 1025 && windowSize > 767) {
//         document.body.classList.remove("vertical-sidebar-enable");
//         document.documentElement.getAttribute("data-sidebar-size") === "sm"
//           ? document.documentElement.setAttribute("data-sidebar-size", "")
//           : document.documentElement.setAttribute("data-sidebar-size", "sm");
//       } else if (windowSize > 1025) {
//         document.body.classList.remove("vertical-sidebar-enable");
//         document.documentElement.getAttribute("data-sidebar-size") === "lg"
//           ? document.documentElement.setAttribute("data-sidebar-size", "sm")
//           : document.documentElement.setAttribute("data-sidebar-size", "lg");
//       } else if (windowSize <= 767) {
//         document.body.classList.add("vertical-sidebar-enable");
//         document.documentElement.setAttribute("data-sidebar-size", "lg");
//       }
//     }

//     if (document.documentElement.getAttribute("data-layout") === "twocolumn") {
//       document.body.classList.contains("twocolumn-panel")
//         ? document.body.classList.remove("twocolumn-panel")
//         : document.body.classList.add("twocolumn-panel");
//     }
//   };

//   return (
//     <React.Fragment>
//       <style>{`
//         #page-topbar {
//           background-color: #f7f5f0 !important;
//           border-bottom: 1px solid #e8e3db !important;
//           box-shadow: 0 1px 8px rgba(51, 65, 85, 0.07) !important;
//           min-height: 60px !important;
//           --vz-header-bg:             #f7f5f0;
//           --vz-header-border:         #e8e3db;
//           --vz-header-item-color:     #1e293b;
//           --vz-header-item-sub-color: #64748b;
//           --vz-topbar-search-bg:      #ffffff;
//           --vz-topbar-search-color:   #1e293b;
//           --vz-topbar-user-bg:        #ffffff;
//         }
//         #page-topbar .layout-width,
//         #page-topbar .navbar-header { min-height: 60px !important; height: 60px !important; }
//         [data-bs-theme="dark"] #page-topbar {
//           background-color: #0f172a !important;
//           border-bottom: 1px solid rgba(255,255,255,0.07) !important;
//           box-shadow: 0 1px 6px rgba(0,0,0,0.3) !important;
//         }
//         .topnav-hamburger .hamburger-icon span { background-color: #475569 !important; }
//         [data-bs-theme="dark"] .topnav-hamburger .hamburger-icon span { background-color: rgba(203,213,225,0.7) !important; }
//         .btn-topbar {
//           color: #64748b !important; background: transparent !important;
//           border-radius: 8px !important; transition: background 0.15s, color 0.15s;
//         }
//         .btn-topbar:hover, .btn-topbar:focus { background-color: #ede8e0 !important; color: #334155 !important; }
//         [data-bs-theme="dark"] .btn-topbar { color: rgba(203,213,225,0.6) !important; }
//         [data-bs-theme="dark"] .btn-topbar:hover { background-color: rgba(255,255,255,0.07) !important; color: #e2e8f0 !important; }
//         .user-name-text { color: #1e293b !important; font-weight: 600; }
//         .user-name-sub-text { color: #64748b !important; }
//         [data-bs-theme="dark"] .user-name-text { color: #e2e8f0 !important; }
//         [data-bs-theme="dark"] .user-name-sub-text { color: rgba(203,213,225,0.45) !important; }
//         .topbar-user {
//           background-color: #ffffff !important; border-radius: 10px;
//           border: 1px solid #e8e3db !important; transition: background 0.15s;
//         }
//         .topbar-user:hover { background-color: #ede8e0 !important; }
//         [data-bs-theme="dark"] .topbar-user {
//           background-color: rgba(255,255,255,0.04) !important;
//           border-color: rgba(255,255,255,0.08) !important;
//         }
//         .visit-web-btn {
//           display: inline-flex; align-items: center; gap: 5px;
//           padding: 6px 14px; border-radius: 8px; font-size: 13px; font-weight: 500;
//           text-decoration: none !important; background: #ffffff; color: #334155 !important;
//           border: 1.5px solid #e2ddd6;
//           transition: background 0.18s, border-color 0.18s, box-shadow 0.18s;
//         }
//         .visit-web-btn:hover { background: #ede8e0; border-color: #c9c3bb; box-shadow: 0 2px 8px rgba(51,65,85,0.1); }
//         [data-bs-theme="dark"] .visit-web-btn {
//           background: rgba(255,255,255,0.06); color: rgba(203,213,225,0.85) !important;
//           border-color: rgba(255,255,255,0.1);
//         }
//         .maint-btn {
//           display: inline-flex; align-items: center; gap: 6px;
//           padding: 5px 13px; border-radius: 8px; font-size: 12.5px; font-weight: 500;
//           border: 1.5px solid; cursor: pointer;
//           transition: background 0.18s, border-color 0.18s, opacity 0.18s;
//           white-space: nowrap;
//         }
//         .maint-btn.active  { background: #fef3cd; color: #92400e !important; border-color: #fbbf24; }
//         .maint-btn.active:hover { background: #fde68a; border-color: #f59e0b; }
//         .maint-btn.inactive { background: #ffffff; color: #334155 !important; border-color: #e2ddd6; }
//         .maint-btn.inactive:hover { background: #ede8e0; border-color: #c9c3bb; }
//         .maint-btn:disabled { opacity: 0.55; cursor: not-allowed; }
//         [data-bs-theme="dark"] .maint-btn.active {
//           background: rgba(251,191,36,0.15); color: #fbbf24 !important; border-color: rgba(251,191,36,0.4);
//         }
//         [data-bs-theme="dark"] .maint-btn.inactive {
//           background: rgba(255,255,255,0.06); color: rgba(203,213,225,0.85) !important; border-color: rgba(255,255,255,0.1);
//         }
//         #page-topbar .dropdown-menu {
//           background-color: #ffffff !important; border: 1px solid #e8e3db !important;
//           box-shadow: 0 8px 28px rgba(51,65,85,0.12) !important; border-radius: 10px !important;
//         }
//         #page-topbar .dropdown-item { color: #334155 !important; font-size: 13px; cursor: pointer; }
//         #page-topbar .dropdown-item:hover, #page-topbar .dropdown-item.active {
//           background-color: #f8f7f4 !important; color: #1e293b !important;
//         }
//         #page-topbar .dropdown-divider { border-color: #ede8e0 !important; }
//         [data-bs-theme="dark"] #page-topbar .dropdown-menu {
//           background-color: #162032 !important; border: 1px solid rgba(255,255,255,0.08) !important;
//           box-shadow: 0 8px 28px rgba(0,0,0,0.45) !important;
//         }
//         [data-bs-theme="dark"] #page-topbar .dropdown-item { color: rgba(203,213,225,0.75) !important; }
//         [data-bs-theme="dark"] #page-topbar .dropdown-item:hover,
//         [data-bs-theme="dark"] #page-topbar .dropdown-item.active {
//           background-color: rgba(255,255,255,0.06) !important; color: #ffffff !important;
//         }
//         [data-bs-theme="dark"] #page-topbar .dropdown-divider { border-color: rgba(255,255,255,0.07) !important; }
//         .light-dark-mode .bx { color: #64748b !important; }
//         [data-bs-theme="dark"] .light-dark-mode .bx { color: rgba(203,213,225,0.6) !important; }
//         .page-title-box {
//           background-color: #f7f5f0 !important; border-bottom: 1px solid #ede8e0 !important; box-shadow: none !important;
//         }
//         .page-title-box h4 { color: #1e293b !important; }
//         .page-title-box .breadcrumb-item,
//         .page-title-box .breadcrumb-item a { color: #94a3b8 !important; }
//         .page-title-box .breadcrumb-item.active { color: #475569 !important; }
//         [data-bs-theme="dark"] .page-title-box {
//           background-color: #0f172a !important; border-bottom: 1px solid rgba(255,255,255,0.06) !important;
//         }
//         [data-bs-theme="dark"] .page-title-box h4 { color: #e2e8f0 !important; }

//         /* ── KEY FIX: Language dropdown fixed width ── */
//         .lang-dropdown .dropdown-menu {
//           width: 130px !important;
//           min-width: 130px !important;
//           max-width: 130px !important;
//           padding: 6px 0 !important;
//           border-radius: 10px !important;
//           right: 0 !important;
//           left: auto !important;
//           position: absolute !important;
//         }
//         .lang-dropdown .dropdown-item {
//           padding: 8px 14px !important;
//           font-size: 13px !important;
//           white-space: nowrap !important;
//           width: 100% !important;
//         }

//         /* Mobile responsive */
//         @media (max-width: 991px) {
//           #page-topbar .navbar-header { padding: 0 12px !important; }
//           .visit-web-btn { padding: 4px 10px !important; font-size: 11px !important; }
//           .visit-web-btn span { display: none !important; }
//           .visit-web-btn i { font-size: 16px !important; }
//           .maint-btn { padding: 4px 8px !important; font-size: 10px !important; }
//           .maint-btn span { display: none !important; }
//           .maint-btn i { font-size: 14px !important; }
//           .btn-topbar { padding: 4px 8px !important; }
//           .topbar-user { padding: 2px 6px !important; }
//           .topbar-user .user-name-sub-text { display: none !important; }
//         }

//         @media (max-width: 576px) {
//           #page-topbar .navbar-header { padding: 0 8px !important; }
//           .topbar-user .user-name-text { display: none !important; }
//           .topbar-user .avatar-xs { width: 26px !important; height: 26px !important; }
//         }
//       `}</style>

//       <header id="page-topbar" className={headerClass}>
//         <div className="layout-width">
//           <div className="navbar-header">

//             {/* LEFT SIDE */}
//             <div className="d-flex align-items-center gap-2">
//               <button
//                 onClick={toogleMenuBtn}
//                 type="button"
//                 className="btn btn-sm px-2 px-sm-3 fs-16 header-item vertical-menu-btn topnav-hamburger"
//                 id="topnav-hamburger-icon"
//               >
//                 <span className="hamburger-icon">
//                   <span></span><span></span><span></span><span></span>
//                 </span>
//               </button>

//               <a
//                 href={process.env.REACT_APP_FRONTEND_URL}
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 className="visit-web-btn"
//                 title={t("visitWebsite")}
//               >
//                 <i className="ri-global-line fs-15"></i>
//                 <span className="d-none d-sm-inline">{t("visitWebsite")}</span>
//               </a>

//               <button
//                 type="button"
//                 className={`maint-btn ${maintenance ? "active" : "inactive"}`}
//                 onClick={toggleMaintenance}
//                 disabled={maintLoading}
//                 title={maintenance ? "Click to disable maintenance mode" : "Click to enable maintenance mode"}
//               >
//                 {maintLoading ? (
//                   <span className="spinner-border spinner-border-sm" style={{ width: "12px", height: "12px" }} />
//                 ) : (
//                   <i className={maintenance ? "ri-tools-fill fs-14" : "ri-tools-line fs-14"} />
//                 )}
//                 <span className="d-none d-sm-inline">
//                   {maintenance ? "Maintenance ON" : "Maintenance OFF"}
//                 </span>
//               </button>
//             </div>

//             {/* RIGHT SIDE */}
//             <div className="d-flex align-items-center gap-1">

//               {/* Language Dropdown — fixed width, no full-width on mobile */}
//               <Dropdown
//                 isOpen={langDropdown}
//                 toggle={toggleLangDropdown}
//                 className="header-item lang-dropdown"
//                 style={{ position: "relative" }}
//               >
//                 <DropdownToggle
//                   type="button"
//                   tag="button"
//                   className="btn btn-icon btn-topbar btn-ghost-secondary rounded-circle"
//                 >
//                   <i className="bx bx-world fs-22"></i>
//                 </DropdownToggle>
//                 <DropdownMenu
//                   end
//                   style={{
//                     width: "130px",
//                     minWidth: "130px",
//                     maxWidth: "130px",
//                     position: "absolute",
//                     right: 0,
//                     left: "auto",
//                   }}
//                 >
//                   <button
//                     className={`dropdown-item ${i18n.language === "en" ? "active" : ""}`}
//                     onClick={() => changeLanguage("en")}
//                   >
//                     English
//                   </button>
//                   <button
//                     className={`dropdown-item ${i18n.language === "gu" ? "active" : ""}`}
//                     onClick={() => changeLanguage("gu")}
//                   >
//                     ગુજરાતી
//                   </button>
//                 </DropdownMenu>
//               </Dropdown>

//               <LightDark layoutMode={layoutModeType} onChangeLayoutMode={onChangeLayoutMode} />
//               <FullScreenDropdown />
//               <ProfileDropdown />
//             </div>

//           </div>
//         </div>
//       </header>
//     </React.Fragment>
//   );
// };

// export default Header;
import React, { useState, useEffect } from "react";
import { Dropdown, DropdownMenu, DropdownToggle } from "reactstrap";
import { useTranslation } from "react-i18next";

import { APIClient } from "../helpers/api_helper";

import FullScreenDropdown from "../Components/Common/FullScreenDropdown";
import ProfileDropdown from "../Components/Common/ProfileDropdown";
import LightDark from "../Components/Common/LightDark";

import { changeSidebarVisibility } from "../slices/thunks";
import { useSelector, useDispatch } from "react-redux";
import { createSelector } from "reselect";

const api = new APIClient();

// ── Cookie reader helper ──────────────────────────────────────────────────────
const getCookie = (name: string): string | null => {
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(name + "="));
  if (!match) return null;
  try {
    return decodeURIComponent(match.split("=").slice(1).join("="));
  } catch {
    return null;
  }
};

// ── Role check: cookie → localStorage → fallback ─────────────────────────────
const getRoleId = (): number => {
  // 1. admin_roles cookie — [{"role_id":1,...}]
  try {
    const rolesCookie = getCookie("admin_roles");
    if (rolesCookie) {
      const roles = JSON.parse(rolesCookie);
      if (Array.isArray(roles) && roles.length > 0) {
        return Math.min(...roles.map((r: any) => Number(r.role_id ?? 99)));
      }
    }
  } catch { }

  // 2. admin_user cookie — {"role_id":1,...}
  try {
    const userCookie = getCookie("admin_user");
    if (userCookie) {
      const user = JSON.parse(userCookie);
      if (user?.role_id) return Number(user.role_id);
    }
  } catch { }

  // 3. localStorage fallback — admin_roles
  try {
    const lsRoles = localStorage.getItem("admin_roles");
    if (lsRoles) {
      const roles = JSON.parse(lsRoles);
      if (Array.isArray(roles) && roles.length > 0) {
        return Math.min(...roles.map((r: any) => Number(r.role_id ?? 99)));
      }
    }
  } catch { }

  // 4. localStorage fallback — authUser / user
  try {
    const keys = ["authUser", "admin_user", "user"];
    for (const key of keys) {
      const val = localStorage.getItem(key);
      if (val) {
        const obj = JSON.parse(val);
        const rid = obj?.role_id ?? obj?.roleId ?? obj?.data?.role_id;
        if (rid) return Number(rid);
      }
    }
  } catch { }

  return 0;
};

const Header = ({ onChangeLayoutMode, layoutModeType, headerClass }: any) => {
  const dispatch: any = useDispatch();
  const { t, i18n } = useTranslation();

  const selectDashboardData = createSelector(
    (state: any) => state.Layout,
    (sidebarVisibilitytype) => sidebarVisibilitytype.sidebarVisibilitytype,
  );
  const sidebarVisibilitytype = useSelector(selectDashboardData);

  const [langDropdown, setLangDropdown] = useState<boolean>(false);
  const toggleLangDropdown = () => setLangDropdown(!langDropdown);

  const [maintenance, setMaintenance] = useState<boolean>(false);
  const [maintLoading, setMaintLoading] = useState<boolean>(false);
  const [fmMaintenance, setFmMaintenance] = useState<boolean>(false);
  const [fmMaintLoading, setFmMaintLoading] = useState<boolean>(false);
  
  const [saMaintenance, setSaMaintenance] = useState<boolean>(false);
  const [saMaintLoading, setSaMaintLoading] = useState<boolean>(false);

  // ── Sirf Super Admin (1) aur Staff (2) ko dikhega ────────────────────────
  const roleId = getRoleId();
  const canSeeMaintenance = roleId === 1 || roleId === 2;

  useEffect(() => {
    if (!canSeeMaintenance) return;
    
    api
      .get<{ maintenance: boolean }>("/api/admin/maintenance")
      .then((res: any) => {
        setMaintenance(res?.maintenance ?? false);
      })
      .catch(() => { });

    api
      .get<{ maintenance: boolean }>("/api/admin/maintenance/fm")
      .then((res: any) => {
        setFmMaintenance(res?.maintenance ?? false);
      })
      .catch(() => { });
      
    api
      .get<{ maintenance: boolean }>("/api/admin/maintenance/sa")
      .then((res: any) => {
        setSaMaintenance(res?.maintenance ?? false);
      })
      .catch(() => { });
  }, [canSeeMaintenance]);

  const toggleMaintenance = async () => {
    if (maintLoading) return;
    setMaintLoading(true);
    try {
      const res: any = await api.post("/api/admin/maintenance/toggle");
      setMaintenance(res?.maintenance ?? false);
    } catch {
    } finally {
      setMaintLoading(false);
    }
  };

  const toggleFmMaintenance = async () => {
    if (fmMaintLoading) return;
    setFmMaintLoading(true);
    try {
      const res: any = await api.post("/api/admin/maintenance/fm/toggle");
      setFmMaintenance(res?.maintenance ?? false);
    } catch {
    } finally {
      setFmMaintLoading(false);
    }
  };

  const toggleSaMaintenance = async () => {
    if (saMaintLoading) return;
    setSaMaintLoading(true);
    try {
      const res: any = await api.post("/api/admin/maintenance/sa/toggle");
      setSaMaintenance(res?.maintenance ?? false);
    } catch {
    } finally {
      setSaMaintLoading(false);
    }
  };

  const changeLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
    setLangDropdown(false);
  };

  const toogleMenuBtn = () => {
    const windowSize = document.documentElement.clientWidth;
    const humberIcon = document.querySelector(".hamburger-icon") as HTMLElement;
    dispatch(changeSidebarVisibility("show"));

    if (windowSize > 767) humberIcon.classList.toggle("open");

    if (document.documentElement.getAttribute("data-layout") === "horizontal") {
      document.body.classList.contains("menu")
        ? document.body.classList.remove("menu")
        : document.body.classList.add("menu");
    }

    if (
      sidebarVisibilitytype === "show" &&
      (document.documentElement.getAttribute("data-layout") === "vertical" ||
        document.documentElement.getAttribute("data-layout") === "semibox")
    ) {
      if (windowSize < 1025 && windowSize > 767) {
        document.body.classList.remove("vertical-sidebar-enable");
        document.documentElement.getAttribute("data-sidebar-size") === "sm"
          ? document.documentElement.setAttribute("data-sidebar-size", "")
          : document.documentElement.setAttribute("data-sidebar-size", "sm");
      } else if (windowSize > 1025) {
        document.body.classList.remove("vertical-sidebar-enable");
        document.documentElement.getAttribute("data-sidebar-size") === "lg"
          ? document.documentElement.setAttribute("data-sidebar-size", "sm")
          : document.documentElement.setAttribute("data-sidebar-size", "lg");
      } else if (windowSize <= 767) {
        document.body.classList.add("vertical-sidebar-enable");
        document.documentElement.setAttribute("data-sidebar-size", "lg");
      }
    }

    if (document.documentElement.getAttribute("data-layout") === "twocolumn") {
      document.body.classList.contains("twocolumn-panel")
        ? document.body.classList.remove("twocolumn-panel")
        : document.body.classList.add("twocolumn-panel");
    }
  };

  return (
    <React.Fragment>
      <style>{`
        #page-topbar {
          background-color: #f7f5f0 !important;
          border-bottom: 1px solid #e8e3db !important;
          box-shadow: 0 1px 8px rgba(51, 65, 85, 0.07) !important;
          min-height: 60px !important;
          --vz-header-bg:             #f7f5f0;
          --vz-header-border:         #e8e3db;
          --vz-header-item-color:     #1e293b;
          --vz-header-item-sub-color: #64748b;
          --vz-topbar-search-bg:      #ffffff;
          --vz-topbar-search-color:   #1e293b;
          --vz-topbar-user-bg:        #ffffff;
        }
        #page-topbar .layout-width,
        #page-topbar .navbar-header { min-height: 60px !important; height: 60px !important; }
        [data-bs-theme="dark"] #page-topbar {
          background-color: #0f172a !important;
          border-bottom: 1px solid rgba(255,255,255,0.07) !important;
          box-shadow: 0 1px 6px rgba(0,0,0,0.3) !important;
        }
        .topnav-hamburger .hamburger-icon span { background-color: #475569 !important; }
        [data-bs-theme="dark"] .topnav-hamburger .hamburger-icon span { background-color: rgba(203,213,225,0.7) !important; }
        .btn-topbar {
          color: #64748b !important; background: transparent !important;
          border-radius: 8px !important; transition: background 0.15s, color 0.15s;
        }
        .btn-topbar:hover, .btn-topbar:focus { background-color: #ede8e0 !important; color: #334155 !important; }
        [data-bs-theme="dark"] .btn-topbar { color: rgba(203,213,225,0.6) !important; }
        [data-bs-theme="dark"] .btn-topbar:hover { background-color: rgba(255,255,255,0.07) !important; color: #e2e8f0 !important; }
        .user-name-text { color: #1e293b !important; font-weight: 600; }
        .user-name-sub-text { color: #64748b !important; }
        [data-bs-theme="dark"] .user-name-text { color: #e2e8f0 !important; }
        [data-bs-theme="dark"] .user-name-sub-text { color: rgba(203,213,225,0.45) !important; }
        .topbar-user {
          background-color: #ffffff !important; border-radius: 10px;
          border: 1px solid #e8e3db !important; transition: background 0.15s;
        }
        .topbar-user:hover { background-color: #ede8e0 !important; }
        [data-bs-theme="dark"] .topbar-user {
          background-color: rgba(255,255,255,0.04) !important;
          border-color: rgba(255,255,255,0.08) !important;
        }
        .visit-web-btn {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 6px 14px; border-radius: 8px; font-size: 13px; font-weight: 500;
          text-decoration: none !important; background: #ffffff; color: #334155 !important;
          border: 1.5px solid #e2ddd6;
          transition: background 0.18s, border-color 0.18s, box-shadow 0.18s;
        }
        .visit-web-btn:hover { background: #ede8e0; border-color: #c9c3bb; box-shadow: 0 2px 8px rgba(51,65,85,0.1); }
        [data-bs-theme="dark"] .visit-web-btn {
          background: rgba(255,255,255,0.06); color: rgba(203,213,225,0.85) !important;
          border-color: rgba(255,255,255,0.1);
        }
        .maint-btn {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 5px 13px; border-radius: 8px; font-size: 12.5px; font-weight: 500;
          border: 1.5px solid; cursor: pointer;
          transition: background 0.18s, border-color 0.18s, opacity 0.18s;
          white-space: nowrap;
        }
        .maint-btn.active  { background: #fef3cd; color: #92400e !important; border-color: #fbbf24; }
        .maint-btn.active:hover { background: #fde68a; border-color: #f59e0b; }
        .maint-btn.inactive { background: #ffffff; color: #334155 !important; border-color: #e2ddd6; }
        .maint-btn.inactive:hover { background: #ede8e0; border-color: #c9c3bb; }
        .maint-btn:disabled { opacity: 0.55; cursor: not-allowed; }
        [data-bs-theme="dark"] .maint-btn.active {
          background: rgba(251,191,36,0.15); color: #fbbf24 !important; border-color: rgba(251,191,36,0.4);
        }
        [data-bs-theme="dark"] .maint-btn.inactive {
          background: rgba(255,255,255,0.06); color: rgba(203,213,225,0.85) !important; border-color: rgba(255,255,255,0.1);
        }
        #page-topbar .dropdown-menu {
          background-color: #ffffff !important; border: 1px solid #e8e3db !important;
          box-shadow: 0 8px 28px rgba(51,65,85,0.12) !important; border-radius: 10px !important;
        }
        #page-topbar .dropdown-item { color: #334155 !important; font-size: 13px; cursor: pointer; }
        #page-topbar .dropdown-item:hover, #page-topbar .dropdown-item.active {
          background-color: #f8f7f4 !important; color: #1e293b !important;
        }
        #page-topbar .dropdown-divider { border-color: #ede8e0 !important; }
        [data-bs-theme="dark"] #page-topbar .dropdown-menu {
          background-color: #162032 !important; border: 1px solid rgba(255,255,255,0.08) !important;
          box-shadow: 0 8px 28px rgba(0,0,0,0.45) !important;
        }
        [data-bs-theme="dark"] #page-topbar .dropdown-item { color: rgba(203,213,225,0.75) !important; }
        [data-bs-theme="dark"] #page-topbar .dropdown-item:hover,
        [data-bs-theme="dark"] #page-topbar .dropdown-item.active {
          background-color: rgba(255,255,255,0.06) !important; color: #ffffff !important;
        }
        [data-bs-theme="dark"] #page-topbar .dropdown-divider { border-color: rgba(255,255,255,0.07) !important; }
        .light-dark-mode .bx { color: #64748b !important; }
        [data-bs-theme="dark"] .light-dark-mode .bx { color: rgba(203,213,225,0.6) !important; }
        .page-title-box {
          background-color: #f7f5f0 !important; border-bottom: 1px solid #ede8e0 !important; box-shadow: none !important;
        }
        .page-title-box h4 { color: #1e293b !important; }
        .page-title-box .breadcrumb-item,
        .page-title-box .breadcrumb-item a { color: #94a3b8 !important; }
        .page-title-box .breadcrumb-item.active { color: #475569 !important; }
        [data-bs-theme="dark"] .page-title-box {
          background-color: #0f172a !important; border-bottom: 1px solid rgba(255,255,255,0.06) !important;
        }
        [data-bs-theme="dark"] .page-title-box h4 { color: #e2e8f0 !important; }
        .lang-dropdown .dropdown-menu {
          width: 130px !important; min-width: 130px !important; max-width: 130px !important;
          padding: 6px 0 !important; border-radius: 10px !important;
          right: 0 !important; left: auto !important; position: absolute !important;
        }
        .lang-dropdown .dropdown-item {
          padding: 8px 14px !important; font-size: 13px !important;
          white-space: nowrap !important; width: 100% !important;
        }
        @media (max-width: 991px) {
          #page-topbar .navbar-header { padding: 0 12px !important; }
          .visit-web-btn { padding: 4px 10px !important; font-size: 11px !important; }
          .visit-web-btn span { display: none !important; }
          .visit-web-btn i { font-size: 16px !important; }
          .maint-btn { padding: 4px 8px !important; font-size: 10px !important; }
          .maint-btn span { display: none !important; }
          .maint-btn i { font-size: 14px !important; }
          .btn-topbar { padding: 4px 8px !important; }
          .topbar-user { padding: 2px 6px !important; }
          .topbar-user .user-name-sub-text { display: none !important; }
        }
        @media (max-width: 576px) {
          #page-topbar .navbar-header { padding: 0 8px !important; }
          .topbar-user .user-name-text { display: none !important; }
          .topbar-user .avatar-xs { width: 26px !important; height: 26px !important; }
        }
      `}</style>

      <header id="page-topbar" className={headerClass}>
        <div className="layout-width">
          <div className="navbar-header">

            {/* LEFT SIDE */}
            <div className="d-flex align-items-center gap-2">
              <button
                onClick={toogleMenuBtn}
                type="button"
                className="btn btn-sm px-2 px-sm-3 fs-16 header-item vertical-menu-btn topnav-hamburger"
                id="topnav-hamburger-icon"
              >
                <span className="hamburger-icon">
                  <span></span><span></span><span></span><span></span>
                </span>
              </button>

              <a
                href={process.env.REACT_APP_FRONTEND_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="visit-web-btn"
                title={t("visitWebsite")}
              >
                <i className="ri-global-line fs-15"></i>
                <span className="d-none d-sm-inline">{t("visitWebsite")}</span>
              </a>

              {/* Maintenance btn — sirf Super Admin (1) aur Staff (2) */}
              {canSeeMaintenance && (
                <button
                  type="button"
                  className={`maint-btn ${maintenance ? "active" : "inactive"}`}
                  onClick={toggleMaintenance}
                  disabled={maintLoading}
                  title={maintenance ? "Click to disable maintenance mode" : "Click to enable maintenance mode"}
                >
                  {maintLoading ? (
                    <span className="spinner-border spinner-border-sm" style={{ width: "12px", height: "12px" }} />
                  ) : (
                    <i className={maintenance ? "ri-tools-fill fs-14" : "ri-tools-line fs-14"} />
                  )}
                  <span className="d-none d-sm-inline">
                    {maintenance ? "Maintenance ON" : "Maintenance OFF"}
                  </span>
                </button>
              )}

              {/* FM Maintenance btn */}
              {canSeeMaintenance && (
                <button
                  type="button"
                  className={`maint-btn ms-2 ${fmMaintenance ? "active" : "inactive"}`}
                  onClick={toggleFmMaintenance}
                  disabled={fmMaintLoading}
                  title={fmMaintenance ? "Click to disable FM maintenance mode" : "Click to enable FM maintenance mode"}
                >
                  {fmMaintLoading ? (
                    <span className="spinner-border spinner-border-sm" style={{ width: "12px", height: "12px" }} />
                  ) : (
                    <i className={fmMaintenance ? "ri-tools-fill fs-14" : "ri-tools-line fs-14"} />
                  )}
                  <span className="d-none d-sm-inline">
                    {fmMaintenance ? "FM Maint ON" : "FM Maint OFF"}
                  </span>
                </button>
              )}
              
              {/* SA Maintenance btn */}
              {canSeeMaintenance && (
                <button
                  type="button"
                  className={`maint-btn ms-2 ${saMaintenance ? "active" : "inactive"}`}
                  onClick={toggleSaMaintenance}
                  disabled={saMaintLoading}
                  title={saMaintenance ? "Click to disable SA maintenance mode" : "Click to enable SA maintenance mode"}
                >
                  {saMaintLoading ? (
                    <span className="spinner-border spinner-border-sm" style={{ width: "12px", height: "12px" }} />
                  ) : (
                    <i className={saMaintenance ? "ri-tools-fill fs-14" : "ri-tools-line fs-14"} />
                  )}
                  <span className="d-none d-sm-inline">
                    {saMaintenance ? "SA Maint ON" : "SA Maint OFF"}
                  </span>
                </button>
              )}
            </div>

            {/* RIGHT SIDE */}
            <div className="d-flex align-items-center gap-1">
              <Dropdown
                isOpen={langDropdown}
                toggle={toggleLangDropdown}
                className="header-item lang-dropdown"
                style={{ position: "relative" }}
              >
                <DropdownToggle
                  type="button"
                  tag="button"
                  className="btn btn-icon btn-topbar btn-ghost-secondary rounded-circle"
                >
                  <i className="bx bx-world fs-22"></i>
                </DropdownToggle>
                <DropdownMenu
                  end
                  style={{
                    width: "130px", minWidth: "130px", maxWidth: "130px",
                    position: "absolute", right: 0, left: "auto",
                  }}
                >
                  <button
                    className={`dropdown-item ${i18n.language === "en" ? "active" : ""}`}
                    onClick={() => changeLanguage("en")}
                  >
                    English
                  </button>
                  <button
                    className={`dropdown-item ${i18n.language === "gu" ? "active" : ""}`}
                    onClick={() => changeLanguage("gu")}
                  >
                    ગુજરાતી
                  </button>
                </DropdownMenu>
              </Dropdown>

              <LightDark layoutMode={layoutModeType} onChangeLayoutMode={onChangeLayoutMode} />
              <FullScreenDropdown />
              <ProfileDropdown />
            </div>

          </div>
        </div>
      </header>
    </React.Fragment>
  );
};

export default Header;