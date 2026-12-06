import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variable.");
}

// Server-only client. Never expose the service-role key to browser code.
export const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false }
});
