import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ allowedRoles }) => {
  // Destructuring 'loading' as well, assuming your AuthContext provides it
  const { user, loading } = useAuth();

  // 1. THEMED LOADING STATE
  // Keeps the brand consistent while the system verifies credentials
  if (loading) {
    return (
      <div className="min-h-screen bg-amber-50/40 flex flex-col items-center justify-center space-y-4">
        <div className="w-10 h-10 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin"></div>
        <p className="text-amber-700 text-xs font-black uppercase tracking-[0.2em] animate-pulse">
          Verifying Clearance...
        </p>
      </div>
    );
  }

  // 2. AUTHENTICATION CHECK
  // If no user is logged in, send them to the login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 3. AUTHORIZATION CHECK (RBAC)
  // If the route requires specific roles and the user doesn't have them, block access
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // 4. ACCESS GRANTED
  // If all checks pass, render the child routes (Dashboard, Admin, etc.)
  return <Outlet />;
};

export default ProtectedRoute;