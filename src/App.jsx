import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Import your page components
import Home from './components/Home';
import VolunteerProfile from './components/VolunteerProfile';
import AdminDashboard from './components/AdminDashboard';
import AdminLogin from './components/AdminLogin';

// Import the new secure route guard
import AdminRoute from './components/AdminRoute';

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================
export default function App() {
  return (
    <Router>
      <Routes>
        {/* PUBLIC & VOLUNTEER ROUTES */}
        <Route path="/" element={<Home />} />
        <Route path="/profile" element={<VolunteerProfile />} />
        
        {/* ADMIN ROUTES */}
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/*" element={<AdminRoute><AdminDashboard /></AdminRoute>} />

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}