import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import Login from "./pages/Login";

import ProtectedRoute from "./auth/ProtectedRoute";
import RoleRoute from "./auth/RoleRoute";
import { authStorage } from "./auth/authStorage";
import { ToastProvider } from "./components/ToastProvider";

const Dashboard = lazy(() => import("./Dashboard"));
const StudentList = lazy(() => import("./StudentList"));

function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Suspense fallback={<p role="status">Loading page...</p>}>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/students" element={<StudentList />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route element={<RoleRoute allowedRoles={["Admin", "Teacher"]} />}>
                <Route path="/manage-students" element={<StudentList />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to={authStorage.getToken() ? "/dashboard" : "/login"} replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;