import "server-only";
import { timingSafeEqual } from "node:crypto";

const hits = new Map<string, number[]>();

function same(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length || left.length === 0) return false;
  return timingSafeEqual(left, right);
}

/** Bearer token from an env var. "off" means the env var is empty, so the endpoint stays closed. */
export function bearerStatus(request: Request, envName: string): "ok" | "off" | "rejected" {
  const expected = process.env[envName]?.trim();
  if (!expected) return "off";
  const header = request.headers.get("authorization") ?? "";
  const token = header.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : "";
  return same(token, expected) ? "ok" : "rejected";
}

/** A small per-address cap so a leaked token cannot flood the review queue. */
export function withinRateLimit(request: Request, limit = 30) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const key = forwarded || "local";
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((at) => now - at < 10 * 60_000);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}

export function intakeError(status: number, error: string) {
  return Response.json({ ok: false, error }, { status });
}
