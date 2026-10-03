"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseKey, supabaseUrl } from "./config";

let client: SupabaseClient | null = null;

/** One shared browser client. The session lives in cookies so the server can read it too. */
export function supabaseBrowser() {
  return (client ??= createBrowserClient(supabaseUrl, supabaseKey));
}
