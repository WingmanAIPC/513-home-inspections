import { aiModel, hasAi } from "@/lib/ai/openrouter";
import { lockEnabled } from "@/lib/hub/lock";
import { supabaseEnabled } from "@/lib/supabase/config";
import { hasServiceKey } from "@/lib/supabase/server";

/** Tells the hub which server-side pieces are configured. Never returns the secrets themselves. */
export function GET() {
  return Response.json({
    ai: hasAi(),
    model: aiModel(),
    /** Website requests reach the owners (database and/or webhook). */
    leadDelivery: Boolean(process.env.LEAD_WEBHOOK_URL) || (supabaseEnabled && hasServiceKey()),
    /** How the hub is protected: Google sign-in, a shared passcode, or nothing. */
    access: supabaseEnabled ? "google" : lockEnabled() ? "passcode" : "open",
    database: supabaseEnabled,
    /** Clients can open and sign agreements through a private link. */
    signing: supabaseEnabled && hasServiceKey(),
    /** Voice-note and assistant intake are on when their tokens are set. The tokens themselves are never returned. */
    plaudIntake: Boolean(process.env.PLAUD_INTAKE_TOKEN),
    assistantIntake: Boolean(process.env.ASSISTANT_INTAKE_TOKEN),
  });
}
