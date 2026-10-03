import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { supabaseKey, supabaseUrl } from "./config";

/** A client that acts as the signed-in person, for route handlers. Create a new one per request. */
export async function supabaseServer() {
  const store = await cookies();
  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => list.forEach(({ name, value, options }) => store.set(name, value, options)),
    },
  });
}

const serviceKey = () => process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export const hasServiceKey = () => Boolean(supabaseUrl && serviceKey());

/**
 * A client with full database rights, for the one server task that has no
 * signed-in person: saving a booking request from the public website.
 * The key it uses must never reach the browser.
 */
export function supabaseAdmin() {
  return createClient(supabaseUrl, serviceKey(), { auth: { persistSession: false, autoRefreshToken: false } });
}
