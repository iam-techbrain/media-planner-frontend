import { Routes, Route } from "react-router-dom"

import MainLayout from "@/layouts/MainLayout"
import AuthLayout from "@/layouts/AuthLayout"

import ProtectedRoute from "@/routes/ProtectedRoute"

// import Dashboard from "@/pages/AdminDashboard"
import RoleBasedRedirect from "@/routes/RoleBasedRedirect";
import SelectClient from "@/pages/SelectClient"
import CalendarPage from "@/pages/CalendarPage"
import AssetsPage from "@/pages/AssetsPage"
import ApprovalsPage from "@/pages/ApprovalsPage"
import Register from "@/pages/Register"
import LoginPage from "@/pages/LoginPage"
import DeveloperLogin from "@/developer/DeveloperLogin"
import DeveloperDashboard from "@/developer/DeveloperDashboard"

function AppRoutes() {
const user = JSON.parse(localStorage.getItem("user") || "{}");

  return (
    <Routes>

      {/* Main App */}
      <Route element={<MainLayout />}>
        <Route path="/" element={
            <ProtectedRoute>
                <RoleBasedRedirect  />
            </ProtectedRoute>
        } />

        <Route path="/select-client" element={
            <SelectClient />
         } />
         
        <Route path="/calendar" element={
            <ProtectedRoute>
                <CalendarPage />
            </ProtectedRoute>
        } />
        <Route path="/assets/:date" element={
            <ProtectedRoute>
                <AssetsPage />
            </ProtectedRoute>
        } />
        <Route path="/approvals" element={
            <ProtectedRoute>
                <ApprovalsPage />
            </ProtectedRoute>
        } />
      </Route>

      {/* Auth */}
      <Route element={<AuthLayout />}>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<LoginPage />} />
      </Route>

      {/* Developer Console */}
      <Route path="/developer/login" element={<DeveloperLogin />} />
      <Route path="/developer" element={<DeveloperDashboard />} />

    </Routes>
  )
}

export default AppRoutes