// js/supabase.js
// Replace these with your actual Supabase Project URL and Anon Key
const SUPABASE_URL = 'YOUR_SUPABASE_URL_HERE';
const SUPABASE_KEY = 'YOUR_SUPABASE_ANON_KEY_HERE';

// Initialize Supabase Client
// Note: In a real production app, never expose your service_role or secret keys.
// The anon key is safe for the client if RLS (Row Level Security) is set up in Supabase.
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Attach to global window object for other scripts to use
window.supabaseClient = supabase;
