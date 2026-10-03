// Supabase is optional. With these two public values set, the hub stores its
// records in the Supabase database and signs people in with Google. Without
// them it runs as a self-contained demo that keeps data in the browser.
//
// Both values are safe to expose: the URL is public, and the anon/publishable
// key only grants what the row-level security policies in supabase/schema.sql
// allow, which is nothing until a listed member signs in.

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const supabaseEnabled = Boolean(supabaseUrl && supabaseKey);
