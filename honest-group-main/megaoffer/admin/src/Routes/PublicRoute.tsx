import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

const CHANNEL = "admin_auth_channel";
const SESSION_FLAG = "adminSessionAlive";

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const getUserFromCookie = (): any => {
    try {
      const match = document.cookie
        .split("; ")
        .find((row) => row.startsWith("admin_user="));
      if (!match) return null;
      return JSON.parse(decodeURIComponent(match.split("=")[1]));
    } catch { return null; }
  };

  const hasCookieUser = !!getUserFromCookie()?.id;
  const hasSessionFlag = !!sessionStorage.getItem(SESSION_FLAG);
  const alreadyIn = hasCookieUser && hasSessionFlag;
  const needsCheck = hasCookieUser && !hasSessionFlag;

  const [active, setActive] = useState<boolean>(alreadyIn);
  const [checking, setChecking] = useState<boolean>(needsCheck);

  useEffect(() => {
    if (!needsCheck) return;

    const channel = new BroadcastChannel(CHANNEL);
    let resolved = false;

    channel.addEventListener("message", (e) => {
      if (e.data?.type === "SESSION_SHARE" || e.data?.type === "AUTH_ACTIVE") {
        resolved = true;
        sessionStorage.setItem(SESSION_FLAG, "true");
        setActive(true);
        setChecking(false);
      }
    });

    channel.postMessage({ type: "SESSION_REQUEST" });

    const timer = setTimeout(() => {
      if (!resolved) {
        setActive(false);
        setChecking(false);
      }
    }, 600);

    return () => {
      clearTimeout(timer);
      channel.close();
    };
  }, [needsCheck]);

  if (checking) return null;

  if (active) return <Navigate to="/dashboard" replace />;

  return <>{children}</>;
};

export default PublicRoute;