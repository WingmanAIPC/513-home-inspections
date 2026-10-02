import { hasClaude } from "@/lib/ai/claude";

/** Tells the Connections screen which server-side integrations are configured. Never returns the secrets themselves. */
export function GET() {
  return Response.json({ claude: hasClaude(), leadWebhook: Boolean(process.env.LEAD_WEBHOOK_URL) });
}
