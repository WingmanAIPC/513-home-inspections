import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isUnlocked, LOCK_COOKIE } from "@/lib/hub/lock";
import { supabaseEnabled, supabaseKey, supabaseUrl } from "@/lib/supabase/config";

// Guards the hub and the AI endpoints.
//   With Supabase configured: a Google sign-in is required, and the AI
//   endpoints also check the member list (they spend the OpenRouter key).
//   Otherwise: the optional shared passcode (HUB_PASSCODE), or open for a demo.
export async function proxy(request: NextRequest) {
  return supabaseEnabled ? googleGate(request) : passcodeGate(request);
}

const isApi = (pathname: string) => pathname.startsWith("/api/");

function toLogin(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const login = new URL("/hub/login", request.url);
  if (pathname !== "/hub") login.searchParams.set("next", pathname);
  return NextResponse.redirect(login);
}

async function googleGate(request: NextRequest) {
  const { pathname } = request.nextUrl;
  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      // A refreshed session has to be written to both the request (so this
      // request sees it) and the response (so the browser keeps it).
      setAll(list, headers) {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // Verifies the session token (and refreshes it when it is about to expire).
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);

  if (pathname === "/hub/login") return response;
  if (!signedIn) {
    return isApi(pathname) ? NextResponse.json({ error: "Sign in to the hub first." }, { status: 401 }) : toLogin(request);
  }
  if (isApi(pathname)) {
    const { data: member } = await supabase.rpc("is_hub_member");
    if (member !== true) return NextResponse.json({ error: "This account does not have access to the hub." }, { status: 403 });
  }
  return response;
}

async function passcodeGate(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/hub/login") return NextResponse.next();
  if (await isUnlocked(request.cookies.get(LOCK_COOKIE)?.value)) return NextResponse.next();
  return isApi(pathname) ? NextResponse.json({ error: "The hub is locked. Sign in again." }, { status: 401 }) : toLogin(request);
}

export const config = {
  matcher: ["/hub/:path*", "/api/ai/:path*", "/api/intake/mailbox"],
};
