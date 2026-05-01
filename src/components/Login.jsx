/**
 * Login Component for NSS Volunteers
 * Purpose: Authenticates users by matching email and password in the 'registrations' table.
 * Inputs: Email and Password from the login form.
 * Outputs: Navigates to Home on success, alerts on failure.
 */
import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function Login({ onClose, onSwitch }) {

  // Prevent background scrolling when modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'unset'; };
  }, []);

  // State management for user credentials
  const [credentials, setCredentials] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);

  /**
   * Updates state when user types in input fields.
   */
  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  };

  /**
   * Handles the login logic by querying the database table directly.
   * Step 1: Check if a row exists with the matching email and password.
   * Step 2: If found, store user info and redirect to home.
   */
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Step 1: Securely authenticate using Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password
      });

      if (authError || !authData.user) {
        // Supabase provides specific error messages, which are better for the user.
        alert(authError?.message || "Invalid email or password. Please try again.");
        return;
      }

      // Step 2: Fetch the user's public profile from the 'registrations' table
      // We use the user ID from the successful authentication to find the correct profile.
      const { data: profileData, error: profileError } = await supabase
        .from('registrations')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (profileError || !profileData) {
        alert("Authentication successful, but profile not found. Please contact an administrator.");
        return;
      }

      // Login Successful
      alert(`Welcome back, ${profileData.full_name}!`);
      
      // Local Storage key 'nss_user' must match what Home.jsx expects
      localStorage.setItem('nss_user', JSON.stringify(profileData));
      window.dispatchEvent(new Event('nss_user_logged_in')); // Trigger navbar update
      
      if (onClose) onClose(); // Close modal

    } catch (err) {
      console.error("Login Error:", err);
      alert("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-6 font-sans antialiased">
      
      {/* Backdrop overlay */}
      <div className="absolute inset-0 bg-black/40 transition-opacity" onClick={onClose}></div>

      <div className="relative z-10 w-full max-w-md bg-gradient-to-br from-sky-50 to-blue-50 shadow-2xl rounded-3xl p-6 md:p-10 animate-fade-in-up border border-blue-100 overflow-y-auto max-h-[88dvh] md:max-h-[90vh] custom-scrollbar">
        
        {/* Close Button */}
        <button onClick={onClose} className="absolute top-4 right-4 sm:top-6 sm:right-6 w-8 h-8 flex items-center justify-center bg-white hover:bg-slate-50 rounded-full text-slate-400 hover:text-slate-700 transition-colors border border-slate-200 shadow-sm focus:outline-none z-20">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
        
        <div className="text-center mb-8 mt-6 sm:mt-0">
          <h2 className="text-3xl font-semibold text-slate-900 tracking-tight mb-1">Volunteer Login</h2>
          <p className="text-slate-500 text-[15px] font-medium">B.B. College NSS Unit</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-slate-600 font-bold mb-2 text-[12px] uppercase tracking-wider ml-1">Email Address</label>
            <input 
              name="email" 
              type="email" 
              placeholder="Enter your email" 
              onChange={handleChange} 
              className="w-full p-4 bg-slate-50 border border-blue-200 rounded-2xl focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all duration-300 text-slate-800 placeholder-slate-400 shadow-sm text-[15px]" 
              required 
            />
          </div>

          <div>
            <label className="block text-slate-600 font-bold mb-2 text-[12px] uppercase tracking-wider ml-1">Password</label>
            <input 
              name="password" 
              type="password" 
              placeholder="Enter password" 
              onChange={handleChange} 
              className="w-full p-4 bg-slate-50 border border-blue-200 rounded-2xl focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all duration-300 text-slate-800 placeholder-slate-400 shadow-sm text-[15px]" 
              required 
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className={`w-full font-semibold py-4 rounded-2xl transition-all duration-300 text-[17px] mt-2 shadow-lg ${loading ? 'bg-blue-400 text-white cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/30 hover:scale-[1.02] active:scale-[0.98]'}`}
          >
            {loading ? 'Verifying...' : 'Login Now'}
          </button>
        </form>

        <div className="mt-8 text-center border-t border-blue-100 pt-6">
          <p className="text-slate-500 text-[15px]">
            New volunteer?{' '}
            <button type="button" onClick={() => onSwitch('register')} className="text-blue-600 font-semibold hover:text-blue-800 transition-colors ml-1">
              Register here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}