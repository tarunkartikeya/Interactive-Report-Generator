import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import ReportGenerator from './pages/ReportGenerator';
import SemanticSearch from './pages/SemanticSearch';
import ReportHistory from './pages/ReportHistory';
import ReportPreview from './pages/ReportPreview';
import AdminAnalytics from './pages/AdminAnalytics';
import ControlProfile from './pages/ControlProfile';
import { AuthProvider, useAuth } from './context/AuthContext';
import './index.css';

const ProtectedRoute = ({ children }) => {
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" replace />;
};

// Route guard based on access levels
const AccessLevelRoute = ({ children, allowedLevels }) => {
  const { profile } = useAuth();
  const userAccessLevel = profile?.accessLevel;
  return allowedLevels.includes(userAccessLevel) ? children : <Navigate to="/dashboard" replace />;
};

// Only Elevated Access can create reports and manage
const ElevatedAccessRoute = ({ children }) => {
  const { profile } = useAuth();
  return profile?.accessLevel === 'elevated_access' ? children : <Navigate to="/dashboard" replace />;
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            {/* Standard & Elevated access can generate reports */}
            <Route path="generate" element={<AccessLevelRoute allowedLevels={['standard_access', 'elevated_access']}><ReportGenerator /></AccessLevelRoute>} />
            {/* Only Elevated access can search semantically */}
            <Route path="search" element={<ElevatedAccessRoute><SemanticSearch /></ElevatedAccessRoute>} />
            {/* All authenticated users can view history */}
            <Route path="history" element={<ReportHistory />} />
            <Route path="preview/:id" element={<ReportPreview />} />
            {/* Only Elevated access can view analytics */}
            <Route path="analytics" element={<ElevatedAccessRoute><AdminAnalytics /></ElevatedAccessRoute>} />
            {/* Only Elevated access can create control profiles */}
            <Route path="control-profile" element={<ElevatedAccessRoute><ControlProfile /></ElevatedAccessRoute>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>
);
