import React, { Suspense, lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import PrivateRoute from "./components/PrivateRoute";
import { useAuth } from "./context/AuthContext";

const Login = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const AdminPanel = lazy(() => import("./pages/AdminPanel"));
const Unauthorized = lazy(() => import("./pages/Unauthorized"));

export default function App() {
  const { token } = useAuth();

  // root: redirect to dashboard if logged in, otherwise to login
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Routes>
        <Route path="/" element={token ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />

        <Route path="/dashboard" element={
            <PrivateRoute roles={["Admin", "User"]}>
              <Dashboard />
            </PrivateRoute>
        } />

        <Route path="/admin" element={
            <PrivateRoute roles={["Admin"]}>
              <AdminPanel />
            </PrivateRoute>
        } />

        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="*" element={<h1>404 - Not Found</h1>} />
      </Routes>
    </Suspense>
  );
}
