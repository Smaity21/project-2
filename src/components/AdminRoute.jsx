import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

const AdminRoute = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(null); // null indicates loading state

  useEffect(() => {
    const checkAdminStatus = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        // Secure check: User must be logged in AND exist in the admins table
        if (user) {
          const { data: adminData } = await supabase
            .from('admins')
            .select('email')
            .eq('email', user.email)
            .single();
            
          setIsAdmin(!!adminData);
        } else {
          setIsAdmin(false);
        }
      } catch (error) {
        console.error("Error checking admin status:", error);
        setIsAdmin(false);
      }
    };

    checkAdminStatus();

    // Listen for auth changes to handle logout
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      const user = session?.user;
      if (user) {
        const { data: adminData } = await supabase
          .from('admins')
          .select('email')
          .eq('email', user.email)
          .single();
        setIsAdmin(!!adminData);
      } else {
        setIsAdmin(false);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  // While checking, show a loading indicator
  if (isAdmin === null) {
    return <div className="flex items-center justify-center h-screen bg-slate-900 text-white font-bold">Verifying Access...</div>;
  }

  // If user is an admin, render the requested component. Otherwise, redirect to admin login.
  return isAdmin ? children : <Navigate to="/admin-login" replace />;
};

export default AdminRoute;