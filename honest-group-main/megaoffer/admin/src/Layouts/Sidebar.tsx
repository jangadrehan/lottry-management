import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import SimpleBar from "simplebar-react";
import {
  Container,
  DropdownMenu,
  DropdownToggle,
  UncontrolledDropdown,
} from "reactstrap";

import avatarFallback from "../assets/images/users/user-dummy-img.jpg";
import customLogo from "../assets/logo/Sn foodmall.png";

import VerticalLayout from "./VerticalLayouts";
import TwoColumnLayout from "./TwoColumnLayout";
import HorizontalLayout from "./HorizontalLayout";

import { getStorageUrl } from "../helpers/api_helper";
import { useSettings } from "../Components/Hooks/useSettings";

import { useSelector } from "react-redux";
import { createSelector } from "reselect";

const Sidebar = ({ layoutType }: any) => {
  const navigate = useNavigate();
  const { settings, loading } = useSettings();

  const selectProfile = createSelector(
    (state: any) => state.Profile,
    (profile) => profile.user,
  );
  const user = useSelector(selectProfile);

  const userName = user?.name || "Admin";
  const userAvatar = user?.avatar
    ? getStorageUrl(user.avatar) || avatarFallback
    : avatarFallback;

  useEffect(() => {
    document.documentElement.setAttribute("data-sidebar", "dark");

    const verticalOverlay = document.getElementsByClassName("vertical-overlay");
    if (verticalOverlay.length > 0) {
      verticalOverlay[0].addEventListener("click", () => {
        document.body.classList.remove("vertical-sidebar-enable");
      });
    }
  }, []);

  const addEventListenerOnSmHoverMenu = () => {
    const size = document.documentElement.getAttribute("data-sidebar-size");
    if (size === "sm-hover") {
      document.documentElement.setAttribute("data-sidebar-size", "sm-hover-active");
    } else {
      document.documentElement.setAttribute("data-sidebar-size", "sm-hover");
    }
  };

  const logoUrl = settings?.admin_logo
    ? getStorageUrl(settings.admin_logo)
    : customLogo;
  const logoText =
    settings?.system_name || settings?.website_title || "Honest Group";

  const handleLogoClick = () => {
    navigate("/dashboard");
  };

  return (
    <>
      <style>{`
        /* ═══════════════════════════════════════════════
           IVORY & SLATE — SIDEBAR  (Light + Dark Mode)
           Pure CSS Implementation for Zero Transparency
        ═══════════════════════════════════════════════ */

        /* ── LIGHT MODE — Base Variables & Settings ── */
        .app-menu.navbar-menu {
          --vz-vertical-menu-bg:                   #f7f5f0;
          --vz-vertical-menu-item-color:           #1e293b;
          --vz-vertical-menu-item-hover-color:     #0f172a;
          --vz-vertical-menu-item-active-color:    #0f172a;
          --vz-vertical-menu-sub-item-color:       #334155;
          --vz-vertical-menu-sub-item-hover-color: #0f172a;
          --vz-vertical-menu-title-color:          #64748b;
        }

        /* ── REMOVE BORDER RADIUS GLOBALLY FOR SUBMENUS ── */
        .app-menu .menu-dropdown,
        .app-menu .nav-sm,
        .app-menu .collapse.show,
        .app-menu .navbar-nav .nav-sm .nav-link {
          border-radius: 0 !important;
        }

        /* ── FORCE SOLID BACKGROUNDS (LIGHT) ── */
        .app-menu.navbar-menu,
        [data-sidebar="dark"] .app-menu.navbar-menu,
        [data-sidebar="light"] .app-menu.navbar-menu {
          background:       #f7f5f0 !important;
          background-color: #f7f5f0 !important;
          border-right:     1px solid #e8e3db !important;
          box-shadow:       2px 0 12px rgba(51,65,85,0.06) !important;
          z-index:          1005 !important;
        }

        .app-menu .simplebar-content-wrapper,
        .app-menu .simplebar-mask,
        .app-menu .simplebar-offset,
        .app-menu #scrollbar,
        .app-menu .sidebar-background {
          background:       #f7f5f0 !important;
          background-color: #f7f5f0 !important;
        }

        .app-menu .navbar-brand-box,
        .app-menu .custom-sidebar-logo {
          background:       #ffffff !important;
          background-color: #ffffff !important;
          border-bottom:    1px solid #e8e3db !important;
          z-index:          1006 !important;
        }

        /* ── FIX FOR COLLAPSED MODE & HOVER POPOUTS (LIGHT) ── */
        [data-sidebar-size="sm"] .app-menu.navbar-menu,
        [data-sidebar-size="sm-hover"] .app-menu.navbar-menu {
          background-color: #f7f5f0 !important;
        }

        .app-menu .navbar-nav .menu-dropdown,
        .app-menu .navbar-nav .menu-dropdown .nav-sm,
        [data-sidebar-size="sm"] .app-menu .navbar-nav .nav-item:hover > .nav-link,
        [data-sidebar-size="sm"] .app-menu .navbar-nav .nav-item:hover > .menu-dropdown {
          background:       #f7f5f0 !important;
          background-color: #f7f5f0 !important;
          z-index:          1006 !important;
        }

        /* ── Nav links — main text color ── */
        .app-menu .navbar-nav .nav-link {
          color: #1e293b !important;
          border-radius: 6px;
        }
        .app-menu .navbar-nav .nav-link:hover {
          background-color: rgba(51,65,85,0.05) !important;
          color: #0f172a !important;
        }
        .app-menu .navbar-nav .nav-link.active,
        .app-menu .navbar-nav .active > .nav-link {
          background-color: rgba(51,65,85,0.08) !important;
          color: #334155 !important;
        }

        /* ── Icons ── */
        .app-menu .navbar-nav .nav-link i,
        .app-menu .navbar-nav .nav-link svg {
          color: #475569 !important;
        }
        .app-menu .navbar-nav .nav-link.active i,
        .app-menu .navbar-nav .nav-link:hover i {
          color: #475569 !important;
        }

        .app-menu .navbar-nav .nav-item.menu-title span {
          color: #64748b !important;
          letter-spacing: 0.08em;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
        }

        /* ══════════════════════════════════════════════
           MENU ITEM NUMBERS — icon ke pehle counter
        ══════════════════════════════════════════════ */
        .app-menu .navbar-nav {
          counter-reset: main-menu-counter;
        }

        /* Sirf top-level nav-item count karo (menu-title skip) */
        .app-menu .navbar-nav > li.nav-item:not(.menu-title) {
          counter-increment: main-menu-counter;
        }

        /* Number badge — icon ke bilkul pehle */
        .app-menu .navbar-nav > li.nav-item:not(.menu-title) > .nav-link::before {
          content: counter(main-menu-counter);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 18px;
          height: 18px;
          font-size: 10px;
          font-weight: 700;
          line-height: 1;
          border-radius: 4px;
          background-color: rgba(71, 85, 105, 0.12);
          color: #475569;
          margin-right: 6px;
          flex-shrink: 0;
          order: -1;
        }

        /* Active / hover state mein badge color change */
        .app-menu .navbar-nav > li.nav-item:not(.menu-title) > .nav-link.active::before,
        .app-menu .navbar-nav > li.nav-item:not(.menu-title) > .nav-link:hover::before {
          background-color: rgba(71, 85, 105, 0.20);
          color: #334155;
        }

        /* Collapsed (sm) mode mein number hide karo — icon hi dikhega */
        [data-sidebar-size="sm"] .app-menu .navbar-nav > li.nav-item:not(.menu-title) > .nav-link::before,
        [data-sidebar-size="sm-hover"] .app-menu .navbar-nav > li.nav-item:not(.menu-title) > .nav-link::before {
          display: none;
        }

        /* Dark mode number badge */
        [data-layout-mode="dark"] .app-menu .navbar-nav > li.nav-item:not(.menu-title) > .nav-link::before,
        [data-bs-theme="dark"]    .app-menu .navbar-nav > li.nav-item:not(.menu-title) > .nav-link::before {
          background-color: rgba(139, 149, 176, 0.15);
          color: #8b95b0;
        }
        [data-layout-mode="dark"] .app-menu .navbar-nav > li.nav-item:not(.menu-title) > .nav-link.active::before,
        [data-layout-mode="dark"] .app-menu .navbar-nav > li.nav-item:not(.menu-title) > .nav-link:hover::before,
        [data-bs-theme="dark"]    .app-menu .navbar-nav > li.nav-item:not(.menu-title) > .nav-link.active::before,
        [data-bs-theme="dark"]    .app-menu .navbar-nav > li.nav-item:not(.menu-title) > .nav-link:hover::before {
          background-color: rgba(139, 149, 176, 0.25);
          color: #cbd5e1;
        }
        /* ══════════════════════════════════════════════ */

        /* ── Sub-menu links — light mode DARK text (FIX) ── */
        .app-menu .navbar-nav .nav-sm .nav-link {
          color: #334155 !important;
        }
        .app-menu .navbar-nav .nav-sm .nav-link:hover,
        .app-menu .navbar-nav .nav-sm .nav-link.active {
          color: #0f172a !important;
          background-color: rgba(51,65,85,0.05) !important;
        }

        .app-menu .navbar-nav .nav-sm .nav-link::before { background-color: #cbd5e1 !important; }
        .app-menu .navbar-nav .nav-sm .nav-link:hover::before,
        .app-menu .navbar-nav .nav-sm .nav-link.active::before { background-color: #64748b !important; }

        /* ── DARK MODE OVERRIDES ── */
        [data-layout-mode="dark"] .app-menu.navbar-menu,
        [data-bs-theme="dark"]    .app-menu.navbar-menu {
          background:       #1e2330 !important;
          background-color: #1e2330 !important;
          border-right:     1px solid #2d3348 !important;
          box-shadow:       2px 0 12px rgba(0,0,0,0.25) !important;
        }

        [data-layout-mode="dark"] .app-menu .simplebar-content-wrapper,
        [data-layout-mode="dark"] .app-menu .simplebar-mask,
        [data-layout-mode="dark"] .app-menu .simplebar-offset,
        [data-layout-mode="dark"] .app-menu #scrollbar,
        [data-layout-mode="dark"] .app-menu .sidebar-background,
        [data-bs-theme="dark"]    .app-menu .simplebar-content-wrapper,
        [data-bs-theme="dark"]    .app-menu .simplebar-mask,
        [data-bs-theme="dark"]    .app-menu .simplebar-offset,
        [data-bs-theme="dark"]    .app-menu #scrollbar,
        [data-bs-theme="dark"]    .app-menu .sidebar-background {
          background:       #1e2330 !important;
          background-color: #1e2330 !important;
        }

        [data-layout-mode="dark"] .app-menu .navbar-brand-box,
        [data-layout-mode="dark"] .app-menu .custom-sidebar-logo,
        [data-bs-theme="dark"]    .app-menu .navbar-brand-box,
        [data-bs-theme="dark"]    .app-menu .custom-sidebar-logo {
          background:       #181d2a !important;
          background-color: #181d2a !important;
          border-bottom:    1px solid #2d3348 !important;
        }

        /* ── DARK MODE FIX FOR COLLAPSED HOVER POPOUTS & SUBMENUS ── */
        [data-layout-mode="dark"] .app-menu .navbar-nav .menu-dropdown,
        [data-bs-theme="dark"]    .app-menu .navbar-nav .menu-dropdown,
        [data-layout-mode="dark"] .app-menu .navbar-nav .nav-sm,
        [data-bs-theme="dark"]    .app-menu .navbar-nav .nav-sm,
        [data-layout-mode="dark"] .app-menu .collapse.show,
        [data-bs-theme="dark"]    .app-menu .collapse.show,
        [data-layout-mode="dark"][data-sidebar-size="sm"] .app-menu .navbar-nav .nav-item:hover > .nav-link,
        [data-bs-theme="dark"][data-sidebar-size="sm"] .app-menu .navbar-nav .nav-item:hover > .nav-link,
        [data-layout-mode="dark"][data-sidebar-size="sm"] .app-menu .navbar-nav .nav-item:hover > .menu-dropdown,
        [data-bs-theme="dark"][data-sidebar-size="sm"] .app-menu .navbar-nav .nav-item:hover > .menu-dropdown {
          background:       #1e2330 !important;
          background-color: #1e2330 !important;
          border-radius:    0 !important;
        }

        /* Submenu Texts in Dark Mode */
        [data-layout-mode="dark"] .app-menu .navbar-nav .nav-sm .nav-link,
        [data-bs-theme="dark"]    .app-menu .navbar-nav .nav-sm .nav-link {
          color: #8b95b0 !important;
          background: transparent !important;
        }
        [data-layout-mode="dark"] .app-menu .navbar-nav .nav-sm .nav-link:hover,
        [data-layout-mode="dark"] .app-menu .navbar-nav .nav-sm .nav-link.active,
        [data-bs-theme="dark"]    .app-menu .navbar-nav .nav-sm .nav-link:hover,
        [data-bs-theme="dark"]    .app-menu .navbar-nav .nav-sm .nav-link.active {
          color: #e2e8f0 !important;
          background-color: rgba(255, 255, 255, 0.06) !important;
        }

        /* Dark Mode Text & Icons (General) */
        [data-layout-mode="dark"] .sidebar-logo-text,
        [data-bs-theme="dark"]    .sidebar-logo-text { color: #e2e8f0; }

        [data-layout-mode="dark"] .app-menu .navbar-nav .nav-link,
        [data-bs-theme="dark"]    .app-menu .navbar-nav .nav-link { color: #8b95b0 !important; }

        [data-layout-mode="dark"] .app-menu .navbar-nav .nav-link:hover,
        [data-bs-theme="dark"]    .app-menu .navbar-nav .nav-link:hover {
          background-color: rgba(255,255,255,0.06) !important; color: #e2e8f0 !important;
        }
        [data-layout-mode="dark"] .app-menu .navbar-nav .nav-link.active,
        [data-bs-theme="dark"]    .app-menu .navbar-nav .nav-link.active {
          background-color: rgba(255,255,255,0.10) !important; color: #f1f5f9 !important;
        }

        [data-layout-mode="dark"] .app-menu .navbar-nav .nav-link i,
        [data-bs-theme="dark"]    .app-menu .navbar-nav .nav-link i { color: #5a6480 !important; }

        [data-layout-mode="dark"] .app-menu .navbar-nav .nav-link.active i,
        [data-layout-mode="dark"] .app-menu .navbar-nav .nav-link:hover i,
        [data-bs-theme="dark"]    .app-menu .navbar-nav .nav-link.active i,
        [data-bs-theme="dark"]    .app-menu .navbar-nav .nav-link:hover i { color: #cbd5e1 !important; }

        [data-layout-mode="dark"] .app-menu .navbar-nav .nav-item.menu-title span,
        [data-bs-theme="dark"]    .app-menu .navbar-nav .nav-item.menu-title span { color: #4a5568 !important; }

        /* ── LOGO CLASSES ── */
        .custom-sidebar-logo {
          display: flex; align-items: center; justify-content: center;
          padding: 0 16px; height: 60px !important;
          min-height: unset; max-height: 60px; overflow: hidden;
        }
        .sidebar-logo-img {
          max-height: 36px; max-width: 100%; object-fit: contain; display: block;
          opacity: 0; transition: opacity 0.25s ease-in;
        }
        .sidebar-logo-img[src] { opacity: 1; }
        .sidebar-logo-text {
          font-size: 16px; font-weight: 700; color: #1e293b;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          max-width: 100%; letter-spacing: 0.2px;
        }
        [data-sidebar-size="sm"] .sidebar-logo-text,
        [data-sidebar-size="sm-hover"] .sidebar-logo-text { display: none; }
        [data-sidebar-size="sm"] .sidebar-logo-img,
        [data-sidebar-size="sm-hover"] .sidebar-logo-img { max-height: 32px; }

        /* ── USER CARD ── */
        .app-menu .sidebar-user {
          background-color: #f1ede6 !important; border: 1px solid #e2ddd6 !important;
          border-radius: 8px !important; transition: background 0.15s, border-color 0.15s;
        }
        .app-menu .sidebar-user:hover { background-color: #ede8e0 !important; border-color: #c9c3bb !important; }
        .app-menu .sidebar-user .btn { background: transparent !important; border: none !important; box-shadow: none !important; }

        .sidebar-user-info .user-name {
          font-size: 13px; font-weight: 600; color: #1e293b;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 120px; display: block;
        }
        .sidebar-user-info .user-role { font-size: 11px; color: #64748b; white-space: nowrap; display: block; }

        [data-sidebar-size="sm"] .sidebar-user-info,
        [data-sidebar-size="sm-hover"] .sidebar-user-info { display: none !important; }

        .sidebar-user-avatar { width: 32px; height: 32px; border-radius: 8px; object-fit: cover; flex-shrink: 0; border: 1.5px solid #e2ddd6; }

        .app-menu .sidebar-user .dropdown-menu { background-color: #ffffff !important; border: 1px solid #e8e3db !important; box-shadow: 0 10px 28px rgba(51,65,85,0.12) !important; border-radius: 8px !important; }
        .app-menu .sidebar-user .dropdown-item { color: #334155 !important; font-size: 13px; }
        .app-menu .sidebar-user .dropdown-item:hover { background-color: #f8f7f4 !important; color: #1e293b !important; }

        /* Dark User Card */
        [data-layout-mode="dark"] .app-menu .sidebar-user,
        [data-bs-theme="dark"]    .app-menu .sidebar-user { background-color: #252b3d !important; border: 1px solid #2d3348 !important; }
        [data-layout-mode="dark"] .app-menu .sidebar-user:hover,
        [data-bs-theme="dark"]    .app-menu .sidebar-user:hover { background-color: #2d3448 !important; border-color: #3d4663 !important; }
        [data-layout-mode="dark"] .sidebar-user-info .user-name, [data-bs-theme="dark"] .sidebar-user-info .user-name { color: #e2e8f0; }
        [data-layout-mode="dark"] .sidebar-user-info .user-role, [data-bs-theme="dark"] .sidebar-user-info .user-role { color: #8b95b0; }
        [data-layout-mode="dark"] .app-menu .sidebar-user .dropdown-menu,
        [data-bs-theme="dark"]    .app-menu .sidebar-user .dropdown-menu { background-color: #252b3d !important; border: 1px solid #2d3348 !important; }
        [data-layout-mode="dark"] .app-menu .sidebar-user .dropdown-item, [data-bs-theme="dark"] .app-menu .sidebar-user .dropdown-item { color: #cbd5e1 !important; }
        [data-layout-mode="dark"] .app-menu .sidebar-user .dropdown-item:hover, [data-bs-theme="dark"] .app-menu .sidebar-user .dropdown-item:hover { background-color: #2d3448 !important; color: #f1f5f9 !important; }

        /* Responsive */
        @media (max-width: 991px) { .custom-sidebar-logo { height: 60px; padding: 10px; } .sidebar-logo-img { max-height: 48px; opacity: 1 !important; } }
        @media (max-width: 768px) { .sidebar-logo-img { max-height: 42px; } .sidebar-logo-text { font-size: 14px; } }
      `}</style>

      <div className="app-menu navbar-menu">
        {/* ── LOGO ── */}
        <div className="navbar-brand-box custom-sidebar-logo">
          <div
            onClick={handleLogoClick}
            style={{ cursor: "pointer" }}
            className="text-decoration-none d-flex align-items-center justify-content-center w-100 h-100"
          >
            {loading ? (
              <span className="sidebar-logo-text">{logoText}</span>
            ) : logoUrl ? (
              <img
                src={logoUrl}
                alt="Admin Logo"
                className="sidebar-logo-img"
                loading="eager"
              />
            ) : (
              <span className="sidebar-logo-text">{logoText}</span>
            )}
          </div>
        </div>

        {/* Hover toggle */}
        <button
          onClick={addEventListenerOnSmHoverMenu}
          type="button"
          className="btn btn-sm p-0 fs-20 header-item float-end btn-vertical-sm-hover"
          id="vertical-hover"
        >
          <i className="ri-record-circle-line"></i>
        </button>

        {/* ── USER DROPDOWN ── */}
        <UncontrolledDropdown className="sidebar-user m-1 rounded">
          <DropdownToggle
            tag="button"
            type="button"
            className="btn material-shadow-none w-100"
          >
            <span className="d-flex align-items-center gap-2">
              <img
                className="sidebar-user-avatar"
                src={userAvatar}
                alt={userName}
                draggable={false}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = avatarFallback;
                }}
              />
              <span className="text-start sidebar-user-info">
                <span className="user-name">{userName}</span>
                <span className="user-role">Admin</span>
              </span>
            </span>
          </DropdownToggle>

          <DropdownMenu className="dropdown-menu-end">
            <a className="dropdown-item" href="/profile">
              <i className="ri-user-line me-2"></i>Profile
            </a>
            <div className="dropdown-divider"></div>
            <a className="dropdown-item text-danger" href="/auth-logout-basic">
              <i className="ri-logout-box-line me-2"></i>Logout
            </a>
          </DropdownMenu>
        </UncontrolledDropdown>

        {/* ── MENU ── */}
        {layoutType === "horizontal" ? (
          <div id="scrollbar">
            <Container fluid>
              <ul className="navbar-nav">
                <HorizontalLayout />
              </ul>
            </Container>
          </div>
        ) : layoutType === "twocolumn" ? (
          <>
            <TwoColumnLayout layoutType={layoutType} />
            <div className="sidebar-background"></div>
          </>
        ) : (
          <>
            <SimpleBar id="scrollbar" className="h-100">
              <Container fluid>
                <ul className="navbar-nav">
                  <VerticalLayout layoutType={layoutType} />
                </ul>
              </Container>
            </SimpleBar>
            <div className="sidebar-background"></div>
          </>
        )}
      </div>

      <div className="vertical-overlay"></div>
    </>
  );
};

export default Sidebar;