import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";

interface AuthContextType {
  active: boolean;
  checking: boolean;
}

const AuthContext = createContext<AuthContextType>({ active: false, checking: true });

const CHANNEL = "admin_auth_channel";
const SESSION_FLAG = "adminSessionAlive";

interface UserCookie {
  id: string;
  [key: string]: any;
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [active, setActive] = useState<boolean>(!!sessionStorage.getItem(SESSION_FLAG));
  const [checking, setChecking] = useState<boolean>(true);

  const getUserFromCookie = (): UserCookie | null => {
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

  // 1. Initial Check & Multi-tab Request
  useEffect(() => {
    const hasCookieUser = !!getUserFromCookie()?.id;
    const hasSessionFlag = !!sessionStorage.getItem(SESSION_FLAG);

    if (hasCookieUser && hasSessionFlag) {
      setActive(true);
      setChecking(false);
      return;
    }

    if (!hasCookieUser) {
      setActive(false);
      setChecking(false);
      return;
    }

    // New Tab Logic: Cookie exists but no session flag. Ask other tabs.
    const channel = new BroadcastChannel(CHANNEL);
    let resolved = false;

    const handleMessage = (e: MessageEvent) => {
      if (e.data?.type === "SESSION_SHARE" || e.data?.type === "AUTH_ACTIVE") {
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
    channel.postMessage({ type: "SESSION_REQUEST" });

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
  }, []);

  // 2. Background Listener for requests from OTHER tabs
  useEffect(() => {
    const channel = new BroadcastChannel(CHANNEL);
    
    const handleGlobalRequests = (e: MessageEvent) => {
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

    channel.addEventListener("message", handleGlobalRequests);
    return () => {
      channel.removeEventListener("message", handleGlobalRequests);
      channel.close();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ active, checking }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);