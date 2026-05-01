/**
 * Supabase Client Setup (Vite Edition)
 * Purpose: Initializes the connection to the Supabase backend using Vite environment variables.
 * Inputs: Environment variables from .env.local
 * Outputs: An exported configured Supabase client instance.
 */

import { createClient } from '@supabase/supabase-js';

// Vite-এর নিয়মে environment variables পড়া হচ্ছে
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// ক্লায়েন্ট তৈরি এবং এক্সপোর্ট করা হলো
export const supabase = createClient(supabaseUrl, supabaseAnonKey);