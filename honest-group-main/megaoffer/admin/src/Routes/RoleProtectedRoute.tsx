// import React, { JSX, useEffect, useState } from "react";
// import { Navigate, useLocation } from "react-router-dom";
// import { ROLE_ROUTE_ACCESS, ROLE_ROUTE_DENIED } from "./roleRoutes"; // ← Add ROLE_ROUTE_DENIED

// const CHANNEL = "admin_auth_channel";
// const SESSION_FLAG = "adminSessionAlive";
// let isBroadcasting = false;

// const RoleProtectedRoute: React.FC<{ children: JSX.Element }> = ({ children }) => {
//     const location = useLocation();

//     // 1. Get Cookie Data
//     const getUserFromCookie = (): any => {
//         try {
//             const match = document.cookie
//                 .split("; ")
//                 .find((row) => row.startsWith("admin_user="));
//             if (!match) return null;
//             return JSON.parse(decodeURIComponent(match.split("=")[1]));
//         } catch { return null; }
//     };

//     const user = getUserFromCookie();
//     const hasCookieUser = !!user?.id;
//     const hasSessionFlag = !!sessionStorage.getItem(SESSION_FLAG);

//     const needsCheck = hasCookieUser && !hasSessionFlag;

//     const [active, setActive] = useState<boolean>(hasCookieUser && hasSessionFlag);
//     const [checking, setChecking] = useState<boolean>(needsCheck);

//     useEffect(() => {
//         if (!needsCheck) return;

//         const channel = new BroadcastChannel(CHANNEL);
//         let resolved = false;

//         const handleMessage = (e: MessageEvent) => {
//             if (e.data?.type === "AUTH_ACTIVE" || e.data?.type === "SESSION_SHARE") {
//                 resolved = true;
//                 sessionStorage.setItem(SESSION_FLAG, "true");
//                 setActive(true);
//                 setChecking(false);
//             }
//             if (e.data?.type === "AUTH_LOGOUT") {
//                 sessionStorage.removeItem(SESSION_FLAG);
//                 setActive(false);
//                 setChecking(false);
//             }
//         };

//         channel.addEventListener("message", handleMessage);

//         if (!isBroadcasting) {
//             isBroadcasting = true;
//             channel.postMessage({ type: "SESSION_REQUEST" });
//             setTimeout(() => { isBroadcasting = false; }, 1000);
//         }

//         const timer = setTimeout(() => {
//             if (!resolved) {
//                 setActive(false);
//                 setChecking(false);
//             }
//         }, 600);

//         return () => {
//             clearTimeout(timer);
//             channel.removeEventListener("message", handleMessage);
//             channel.close();
//         };
//     }, [needsCheck]);

//     useEffect(() => {
//         const channel = new BroadcastChannel(CHANNEL);

//         const handleGlobalMessage = (e: MessageEvent) => {
//             if (e.data?.type === "SESSION_REQUEST") {
//                 if (sessionStorage.getItem(SESSION_FLAG) && getUserFromCookie()?.id) {
//                     channel.postMessage({ type: "SESSION_SHARE" });
//                 }
//             }
//             if (e.data?.type === "AUTH_LOGOUT") {
//                 sessionStorage.removeItem(SESSION_FLAG);
//                 setActive(false);
//             }
//         };

//         channel.addEventListener("message", handleGlobalMessage);

//         return () => {
//             channel.removeEventListener("message", handleGlobalMessage);
//             channel.close();
//         };
//     }, []);

//     if (checking) {
//         return (
//             <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", backgroundColor: "#f3f3f9" }}>
//                 <div style={{ width: "40px", height: "40px", border: "4px solid #e0e0e0", borderTop: "4px solid #0ab39c", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
//                 <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
//             </div>
//         );
//     }

//     if (!active || !user?.id) {
//         return <Navigate to="/login" replace state={{ from: location }} />;
//     }

//     const roleId = user?.role_id ?? 0;

//     // ── Step 1: Check DENIED routes first ──
//     const deniedRoutes = ROLE_ROUTE_DENIED[roleId] || [];
//     const isDenied = deniedRoutes.some((route: string) =>
//         location.pathname.startsWith(route)
//     );
//     if (isDenied) {
//         return <Navigate to="/dashboard" replace />;
//     }

//     // ── Step 2: Check ALLOWED routes ──
//     const allowedRoutes = ROLE_ROUTE_ACCESS[roleId] || [];
//     const isAllowed =
//         allowedRoutes.includes("*") ||
//         allowedRoutes.some((r: string) => location.pathname.startsWith(r));

//     // Valid User, Wrong Page -> Kick to Dashboard
//     if (!isAllowed) {
//         return <Navigate to="/dashboard" replace />;
//     }

//     // Safe! Render the page.
//     return children;
// };

// export default RoleProtectedRoute;
import React, { JSX, useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { ROLE_ROUTE_ACCESS, ROLE_ROUTE_DENIED } from "./roleRoutes";
import { fetchProfile } from "../slices/auth/profile/thunk";

const CHANNEL = "admin_auth_channel";
const SESSION_FLAG = "adminSessionAlive";
let isBroadcasting = false;

const RoleProtectedRoute: React.FC<{ children: JSX.Element }> = ({ children }) => {
    const location = useLocation();
    const dispatch: any = useDispatch();

    const getUserFromCookie = (): any => {
        try {
            const match = document.cookie
                .split("; ")
                .find((row) => row.startsWith("admin_user="));
            if (!match) return null;
            return JSON.parse(decodeURIComponent(match.split("=")[1]));
        } catch { return null; }
    };

    // ✅ Reactive user state
    const [currentUser, setCurrentUser] = useState(() => getUserFromCookie());

    const hasCookieUser = !!currentUser?.id;
    const hasSessionFlag = !!sessionStorage.getItem(SESSION_FLAG);
    const needsCheck = hasCookieUser && !hasSessionFlag;

    const [active, setActive] = useState<boolean>(hasCookieUser && hasSessionFlag);
    const [checking, setChecking] = useState<boolean>(needsCheck);

    // ✅ Page load pe fetchProfile — DB se role change detect hoga
    useEffect(() => {
        if (hasCookieUser) {
            dispatch(fetchProfile());
        }
    }, []);

    // ✅ roleChanged event — cookie se fresh user lo
    useEffect(() => {
        const handleRoleChange = () => {
            setCurrentUser(getUserFromCookie());
        };
        window.addEventListener("roleChanged", handleRoleChange);
        return () => window.removeEventListener("roleChanged", handleRoleChange);
    }, []);

    // Session check via BroadcastChannel
    useEffect(() => {
        if (!needsCheck) return;

        const channel = new BroadcastChannel(CHANNEL);
        let resolved = false;

        const handleMessage = (e: MessageEvent) => {
            if (e.data?.type === "AUTH_ACTIVE" || e.data?.type === "SESSION_SHARE") {
                resolved = true;
                sessionStorage.setItem(SESSION_FLAG, "true");
                setActive(true);
                setChecking(false);
            }
            if (e.data?.type === "AUTH_LOGOUT") {
                sessionStorage.removeItem(SESSION_FLAG);
                setActive(false);
                setChecking(false);
            }
        };

        channel.addEventListener("message", handleMessage);

        if (!isBroadcasting) {
            isBroadcasting = true;
            channel.postMessage({ type: "SESSION_REQUEST" });
            setTimeout(() => { isBroadcasting = false; }, 1000);
        }

        const timer = setTimeout(() => {
            if (!resolved) {
                setActive(false);
                setChecking(false);
            }
        }, 600);

        return () => {
            clearTimeout(timer);
            channel.removeEventListener("message", handleMessage);
            channel.close();
        };
    }, [needsCheck]);

    // Global BroadcastChannel listener
    useEffect(() => {
        const channel = new BroadcastChannel(CHANNEL);

        const handleGlobalMessage = (e: MessageEvent) => {
            if (e.data?.type === "SESSION_REQUEST") {
                if (sessionStorage.getItem(SESSION_FLAG) && getUserFromCookie()?.id) {
                    channel.postMessage({ type: "SESSION_SHARE" });
                }
            }
            if (e.data?.type === "AUTH_LOGOUT") {
                sessionStorage.removeItem(SESSION_FLAG);
                setActive(false);
            }
        };

        channel.addEventListener("message", handleGlobalMessage);

        return () => {
            channel.removeEventListener("message", handleGlobalMessage);
            channel.close();
        };
    }, []);

    if (checking) {
        return (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", backgroundColor: "#f3f3f9" }}>
                <div style={{ width: "40px", height: "40px", border: "4px solid #e0e0e0", borderTop: "4px solid #0ab39c", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
                <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
            </div>
        );
    }

    if (!active || !currentUser?.id) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    // ✅ currentUser se roleId lo, with highest role fallback from admin_roles
    let roleId = currentUser?.role_id ?? 0;
    try {
        const rolesCookie = document.cookie
            .split("; ")
            .find((row) => row.startsWith("admin_roles="));
        if (rolesCookie) {
            const roles = JSON.parse(decodeURIComponent(rolesCookie.split("=")[1]));
            if (Array.isArray(roles) && roles.length > 0) {
                const minRole = Math.min(...roles.map((r: any) => Number(r.role_id)));
                if (!roleId || minRole < roleId) {
                    roleId = minRole;
                }
            }
        }
    } catch {}

    const deniedRoutes = ROLE_ROUTE_DENIED[roleId] || [];
    const isDenied = deniedRoutes.some((route: string) =>
        location.pathname.startsWith(route)
    );
    if (isDenied) {
        return <Navigate to="/dashboard" replace />;
    }

    const allowedRoutes = ROLE_ROUTE_ACCESS[roleId] || [];
    const isAllowed =
        allowedRoutes.includes("*") ||
        allowedRoutes.some((r: string) => location.pathname.startsWith(r));

    if (!isAllowed) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
};

export default RoleProtectedRoute;