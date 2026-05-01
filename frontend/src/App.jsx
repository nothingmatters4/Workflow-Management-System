import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ProtectedRoute from './components/ProtectedRoutes';
import CreateWorkflow from './pages/CreateWorkflow';
import AdminDashboard from './pages/AdminDashboard';
import ProjectDetails from './pages/ProjectDetails';
import ProfileSettings from './pages/ProfileSettings';
import AuditLogs from './pages/AuditLogs';

// Placeholders for pages we haven't built yet
const Unauthorized = () => <div className="p-8 text-red-600 font-bold">You do not have permission to view this page.</div>;


const App = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">

      {/* GLOBAL TOASTER ADDED HERE */}
      <Toaster 
        position="top-center" 
        reverseOrder={false} 
        toastOptions={{
          duration: 4000,
          style: {
            borderRadius: '12px',
            background: '#334155', // slate-700 to match the theme
            color: '#fff',
            fontWeight: '600',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
          },
        }} 
      />

      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
        

        {/* Protected Routes (Requires Login) */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="/project/:id" element={<ProjectDetails />} />
        </Route>

        {/* Admin-Only Routes */}
        <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
        
          <Route path="/create-workflow" element={<CreateWorkflow />} />
          <Route path="/admin/logs/:id" element={<AuditLogs />} />
          
          {/* THE FIX: Moved AdminDashboard here! */}
          <Route path="/admin/users" element={<AdminDashboard />} />
        </Route>

        <Route path="/profile" element={user ? <ProfileSettings /> : <Navigate to="/login" />} />

        {/* Add the redirect logic to your protected routes: */}
        <Route path="/dashboard" element={
          user ? (user.requiresPasswordChange ? <Navigate to="/profile" /> : <Dashboard />) : <Navigate to="/login" />
        } />

        <Route path="/project/:id" element={
          user ? (user.requiresPasswordChange ? <Navigate to="/profile" /> : <ProjectDetails />) : <Navigate to="/login" />
        } />

        {/* Catch-all for 404 */}
        <Route path="*" element={<div className="p-8 text-xl">404 - Page Not Found</div>} />
      </Routes>
    </div>
  );
};

export default App;