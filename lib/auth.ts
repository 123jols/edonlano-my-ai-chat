import { createServerClient } from "@supabase/ssr";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

// Server-side Supabase client, for use in API routes and server components
export async function createServerSupabase() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        },
      },
    }
  );
}

// Returns the logged-in user, or null if not logged in
export async function getCurrentUser() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

// Returns true if the logged-in user has role = 'admin' in the profiles table
export async function isAdmin(): Promise<boolean> {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return false;

  const { data } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  return data?.role === "admin";
}

// Call this at the top of any protected admin page. Redirects to /admin/login
// if not logged in, or to / if logged in but not an admin. Does NOT protect
// the login page itself, so no redirect loop.
export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  const admin = await isAdmin();
  if (!admin) redirect("/");
}