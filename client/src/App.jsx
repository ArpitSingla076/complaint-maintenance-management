import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';
import ComplaintDetail from './pages/ComplaintDetail';

import UserDashboard from './pages/User/Dashboard';
import NewComplaint from './pages/User/NewComplaint';
import MyComplaints from './pages/User/MyComplaints';

import TechnicianDashboard from './pages/Technician/Dashboard';
import AssignedComplaints from './pages/Technician/AssignedComplaints';

import AdminOverview from './pages/Admin/Dashboard';
import AllComplaints from './pages/Admin/AllComplaints';
import ManageUsers from './pages/Admin/ManageUsers';
import Analytics from './pages/Admin/Analytics';

const RoleRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={`/${user.role}`} replace />;
};

function App() {
  return (
    <Routes>
      <Route path="/" element={<RoleRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Shared: any authenticated role can view a complaint they're party to */}
      <Route
        path="/complaints/:id"
        element={
          <ProtectedRoute>
            <ComplaintDetail />
          </ProtectedRoute>
        }
      />

      {/* User */}
      <Route
        path="/user"
        element={
          <ProtectedRoute allowedRoles={['user']}>
            <UserDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/user/new"
        element={
          <ProtectedRoute allowedRoles={['user']}>
            <NewComplaint />
          </ProtectedRoute>
        }
      />
      <Route
        path="/user/complaints"
        element={
          <ProtectedRoute allowedRoles={['user']}>
            <MyComplaints />
          </ProtectedRoute>
        }
      />

      {/* Technician */}
      <Route
        path="/technician"
        element={
          <ProtectedRoute allowedRoles={['technician']}>
            <TechnicianDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/technician/complaints"
        element={
          <ProtectedRoute allowedRoles={['technician']}>
            <AssignedComplaints />
          </ProtectedRoute>
        }
      />

      {/* Admin */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminOverview />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/complaints"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AllComplaints />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <ManageUsers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/analytics"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Analytics />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
