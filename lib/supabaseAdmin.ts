import { createClient } from "@supabase/supabase-js";

// Server-only client using the Supabase service role key. Never import this
// from a client component or expose SUPABASE_SERVICE_ROLE_KEY to the browser.
export function createAdminSupabase() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
