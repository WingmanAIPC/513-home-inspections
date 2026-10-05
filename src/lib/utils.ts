import clsx, { type ClassValue } from "clsx";

export const cn = (...inputs: ClassValue[]) => clsx(inputs);

const pad = (n: number) => String(n).padStart(2, "0");

/** Local calendar date as YYYY-MM-DD (never UTC, so "today" is the user's today). */
export const toISODate = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const todayISO = () => toISODate(new Date());

export const fromISODate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (iso: string, days: number) => {
  const date = fromISODate(iso);
  date.setDate(date.getDate() + days);
  return toISODate(date);
};

export const startOfWeek = (iso: string) => {
  const date = fromISODate(iso);
  return addDays(iso, -((date.getDay() + 6) % 7)); // Monday
};

export const formatDay = (iso: string, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) =>
  fromISODate(iso).toLocaleDateString("en-US", opts);

export const formatTime = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  return `${((h + 11) % 12) + 1}${m ? `:${pad(m)}` : ""} ${suffix}`;
};

/** Minutes since midnight for an "HH:MM" time. */
export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** Shifts an "HH:MM" time, staying within the same day. */
export const addMinutes = (hhmm: string, minutes: number) => {
  const total = Math.min(Math.max(toMinutes(hhmm) + minutes, 0), 23 * 60 + 59);
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
};

export const relativeDay = (iso: string) => {
  const diff = Math.round((fromISODate(iso).getTime() - fromISODate(todayISO()).getTime()) / 86_400_000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  return formatDay(iso, { weekday: "short", month: "short", day: "numeric" });
};

export const timeAgo = (isoDateTime: string) => {
  const mins = Math.max(0, Math.round((Date.now() - new Date(isoDateTime).getTime()) / 60_000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "yesterday" : `${days}d ago`;
};

export const money = (value: number) =>
  value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export const compactMoney = (value: number) =>
  value >= 10_000 ? `$${(value / 1000).toFixed(1).replace(/\.0$/, "")}K` : money(value);

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");

export const newId = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
