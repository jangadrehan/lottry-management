import React from "react";
import { Routes, Route } from "react-router-dom";

import NonAuthLayout from "../Layouts/NonAuthLayout";
import VerticalLayout from "../Layouts";
import AuthProtected from "./AuthProtected";
import PublicRoute from "./PublicRoute";
import DocumentTitle from "../Components/DocumentTitle/DocumentTitle";

import { publicRoutes, authProtectedRoutes } from "./allRoutes";

const Index = () => {
  return (
    <>
      <DocumentTitle />
      <Routes>
        {/* PUBLIC */}
        {publicRoutes.map((route, idx) => (
          <Route
            key={idx}
            path={route.path}
            element={
              <PublicRoute>
                <NonAuthLayout>{route.component}</NonAuthLayout>
              </PublicRoute>
            }
          />
        ))}

        {/* PROTECTED */}
        {authProtectedRoutes.map((route, idx) => (
          <Route
            key={idx}
            path={route.path}
            element={
              <AuthProtected>
                <VerticalLayout>{route.component}</VerticalLayout>
              </AuthProtected>
            }
          />
        ))}
      </Routes>
    </>
  );
};

export default Index;