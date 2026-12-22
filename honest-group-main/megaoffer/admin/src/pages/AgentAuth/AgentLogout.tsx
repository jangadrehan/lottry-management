import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../../firebase";

const Logout = () => {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const performLogout = async () => {
      try {
        await signOut(auth);
      } catch (err) {
        console.error("Logout error:", err);
      } finally {
        setDone(true);
      }
    };
    performLogout();
  }, []);

  if (done) {
    return <Navigate to="/agent/login" replace />;
  }

  return <React.Fragment />;
};

export default Logout;