import { createClient } from "@supabase/supabase-js";

// Support both the project's original variable names and Supabase's current
// dashboard names. This client is server-only, so the secret key is never
// exposed to the browser.
const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  throw new Error("Missing Supabase environment variables. Set SUPABASE_URL and SUPABASE_SECRET_KEY.");
}

// Server-only client. Never expose the service-role key to browser code.
export const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false }
});
