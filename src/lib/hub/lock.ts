// Optional passcode lock for the hub. When HUB_PASSCODE is set, the hub pages
// and the AI endpoints (which spend the OpenRouter key) require a signed
// session cookie. With no passcode the hub stays open, which is fine for a
// demo and is flagged on the Connections screen.
//
// This protects access to the screens and the AI key. Client data itself
// still lives in each device's browser storage until a database is added.

export const LOCK_COOKIE = "hub_session";
export const LOCK_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export const lockEnabled = () => Boolean(process.env.HUB_PASSCODE);

const encoder = new TextEncoder();

/** The cookie value: an HMAC keyed by the passcode, so the passcode itself is never stored in the browser. */
export async function sessionToken(passcode: string) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(passcode), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode("513-hub-session-v1"));
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** Compares in constant time so response timing does not leak how much of a guess was right. */
function sameString(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function passcodeMatches(guess: string) {
  const passcode = process.env.HUB_PASSCODE;
  if (!passcode) return false;
  return sameString(await sessionToken(guess), await sessionToken(passcode));
}

export async function isUnlocked(cookieValue: string | undefined) {
  const passcode = process.env.HUB_PASSCODE;
  if (!passcode) return true;
  if (!cookieValue) return false;
  return sameString(cookieValue, await sessionToken(passcode));
}
