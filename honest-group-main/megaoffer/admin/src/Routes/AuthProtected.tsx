import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";

const CHANNEL = "admin_auth_channel";
const SESSION_FLAG = "adminSessionAlive";

let isBroadcasting = false;

interface AuthProtectedProps {
  children: React.ReactNode;
}

const AuthProtected: React.FC<AuthProtectedProps> = ({ children }) => {
  const location = useLocation();

  const getUserFromCookie = (): any => {
    try {
      const match = document.cookie
        .split("; ")
        .find((row) => row.startsWith("admin_user="));
      if (!match) return null;
      return JSON.parse(decodeURIComponent(match.split("=")[1]));
    } catch { 
      return null; 
    }
  };

  const hasCookieUser  = !!getUserFromCookie()?.id;
  const hasSessionFlag = !!sessionStorage.getItem(SESSION_FLAG);


  const alreadyIn  = hasCookieUser && hasSessionFlag;

  const needsCheck = hasCookieUser && !hasSessionFlag;

  const [active, setActive]     = useState<boolean>(alreadyIn);
  const [checking, setChecking] = useState<boolean>(needsCheck);

  useEffect(() => {
    if (!needsCheck) return;

    const channel = new BroadcastChannel(CHANNEL);
    let resolved  = false;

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

    // Only send the request if another component hasn't just sent one
    if (!isBroadcasting) {
      isBroadcasting = true;
      channel.postMessage({ type: "SESSION_REQUEST" });
      
      // Release the lock after a short delay
      setTimeout(() => {
        isBroadcasting = false;
      }, 1000);
    }

    const timer = setTimeout(() => {
      if (!resolved) {
        // No active tab — tab/browser was closed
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

  // Always respond to other tabs' requests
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
      <div style={{
        display: "flex", justifyContent: "center",
        alignItems: "center", height: "100vh",
        backgroundColor: "#f3f3f9",
      }}>
        <div style={{
          width: "40px", height: "40px",
          border: "4px solid #e0e0e0",
          borderTop: "4px solid #0ab39c",
          borderRadius: "50%",
          animation: "spin 0.7s linear infinite",
        }} />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  if (!active) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <>{children}</>;
};

export default AuthProtected;