import { NextResponse } from "next/server";
import { supabaseEnabled } from "@/lib/supabase/config";
import { supabaseServer } from "@/lib/supabase/server";

/**
 * Google sends people back here after they sign in. The one-time code is
 * swapped for a session, and anyone who is not on the member list is signed
 * straight back out.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const login = (error: string) => NextResponse.redirect(`${origin}/hub/login?error=${error}`);
  if (!supabaseEnabled) return NextResponse.redirect(`${origin}/hub`);

  const code = searchParams.get("code");
  if (!code) return login("sign-in");

  const supabase = await supabaseServer();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return login("sign-in");

  const { data: member, error: memberError } = await supabase.rpc("is_hub_member");
  if (memberError) {
    await supabase.auth.signOut();
    return login("setup");
  }
  if (member !== true) {
    await supabase.auth.signOut();
    return login("not-member");
  }

  // Only follow in-hub paths so the link cannot be used to bounce somewhere else.
  const next = searchParams.get("next");
  return NextResponse.redirect(`${origin}${next?.startsWith("/hub") ? next : "/hub"}`);
}
