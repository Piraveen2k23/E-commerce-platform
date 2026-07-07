import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Anon client — used ONLY for token validation via auth.getUser()
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Admin client — uses service role key to bypass RLS for all DB operations
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey);
