"use client";

import { useEffect, useState } from "react";

export type ServerStatus = { ai: boolean; model: string; leadDelivery: boolean; access: "google" | "passcode" | "open"; database: boolean; signing: boolean };

let cached: Promise<ServerStatus> | null = null;

const load = () =>
  (cached ??= fetch("/api/ai/status")
    .then((res) => (res.ok ? res.json() : Promise.reject()))
    .catch(() => ({ ai: false, model: "", leadDelivery: false, access: "open" as const, database: false, signing: false })));

/** Which server-side pieces are switched on. Null until the first answer arrives. */
export function useServerStatus() {
  const [status, setStatus] = useState<ServerStatus | null>(null);
  useEffect(() => {
    let alive = true;
    load().then((value) => alive && setStatus(value));
    return () => {
      alive = false;
    };
  }, []);
  return status;
}
