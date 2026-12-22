import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { BrowserRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import rootReducer from "./slices";
import "./assets/scss/themes.scss";
import "./i18n";

const store = configureStore({ reducer: rootReducer, devTools: true });

// ✅ Permanent listener
const ch = new BroadcastChannel("admin_auth_channel");
ch.addEventListener("message", (e) => {
  if (e.data?.type === "SESSION_REQUEST") {
    const flag = sessionStorage.getItem("adminSessionAlive");
    const hasCookie = document.cookie.includes("admin_user=");
    if (flag && hasCookie) {
      ch.postMessage({ type: "SESSION_SHARE" });
    }
  }
  if (e.data?.type === "AUTH_LOGOUT") {
    sessionStorage.removeItem("adminSessionAlive");
    const base = process.env.PUBLIC_URL || "";
    if (!window.location.pathname.includes("/login")) {
      window.location.href = `${base}/login`;
    }
  }
});

const root = ReactDOM.createRoot(document.getElementById("root") as HTMLElement);

root.render(
  <Provider store={store}>
    <BrowserRouter
      basename={process.env.PUBLIC_URL}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <App />
    </BrowserRouter>
  </Provider>,
);

reportWebVitals();