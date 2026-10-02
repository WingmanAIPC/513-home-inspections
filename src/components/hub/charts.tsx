"use client";

import { cn } from "@/lib/utils";

// Charts here are deliberately single-series and single-hue: each one compares
// magnitudes, so colour never has to carry identity. Marks follow one spec:
// bars at most 24px thick, 4px rounded data end, square at the baseline,
// hairline grid, values in text colour rather than the series colour.

export type Datum = { label: string; value: number; note?: string };

/** Smallest axis maximum that splits into four clean steps (1, 2 or 5 × 10ⁿ). */
const niceMax = (max: number) => {
  for (let pow = 1; ; pow *= 10) {
    for (const base of [1, 2, 5]) {
      if (base * pow * 4 >= max) return base * pow * 4;
    }
  }
};

/** Screen-reader table that mirrors a chart's data. */
function DataTable({ caption, data, unit }: { caption: string; data: Datum[]; unit: string }) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <tbody>
        {data.map((d) => (
          <tr key={d.label}>
            <th scope="row">{d.label}</th>
            <td>
              {d.value} {unit}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Vertical bars for a short time series. The last bar is labelled; the rest answer on hover or focus. */
export function ColumnChart({
  data,
  caption,
  unit,
  format = String,
}: {
  data: Datum[];
  caption: string;
  unit: string;
  format?: (value: number) => string;
}) {
  const max = niceMax(Math.max(...data.map((d) => d.value), 1));
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  return (
    <figure>
      <div aria-hidden className="grid grid-cols-[auto_1fr] gap-x-3">
        <div className="flex h-48 flex-col-reverse justify-between text-right text-[11px] tabular-nums text-subtle">
          {ticks.map((tick) => (
            <span key={tick} className="-my-1.5 leading-3">
              {format(tick)}
            </span>
          ))}
        </div>
        <div className="relative h-48">
          {ticks.map((tick) => (
            <span key={tick} className="absolute inset-x-0 h-px bg-line" style={{ bottom: `${(tick / max) * 100}%` }} />
          ))}
          <div className="absolute inset-0 flex items-end justify-around">
            {data.map((d, index) => {
              const last = index === data.length - 1;
              return (
                <div
                  key={d.label}
                  tabIndex={0}
                  className="group relative flex h-full w-full max-w-14 items-end justify-center outline-none"
                >
                  <div
                    className="w-6 rounded-t-[4px] bg-chart transition-[filter] group-hover:brightness-90 group-focus-visible:brightness-90"
                    style={{ height: `${Math.max((d.value / max) * 100, d.value ? 1.5 : 0)}%` }}
                  />
                  <span
                    className={cn(
                      "pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg px-2 py-1 text-xs font-semibold transition",
                      last
                        ? "text-ink group-hover:bg-ink group-hover:text-white group-focus-visible:bg-ink group-focus-visible:text-white"
                        : "bg-ink text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
                    )}
                    style={{ bottom: `calc(${(d.value / max) * 100}% + 6px)` }}
                  >
                    {format(d.value)}
                    {d.note && <span className="font-normal opacity-70"> · {d.note}</span>}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <span />
        <div className="mt-2 flex justify-around text-[11px] font-medium text-muted">
          {data.map((d) => (
            <span key={d.label} className="w-full max-w-14 text-center">
              {d.label}
            </span>
          ))}
        </div>
      </div>
      <DataTable caption={caption} data={data} unit={unit} />
    </figure>
  );
}

/** Ranked horizontal bars with the value at the tip. */
export function BarList({ data, caption, unit }: { data: Datum[]; caption: string; unit: string }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const total = data.reduce((sum, d) => sum + d.value, 0) || 1;
  return (
    <figure>
      <ul aria-hidden className="space-y-3.5">
        {data.map((d) => (
          <li key={d.label} title={`${d.label}: ${d.value} ${unit} (${Math.round((d.value / total) * 100)}%)`}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="truncate font-medium text-ink">{d.label}</span>
              <span className="shrink-0 tabular-nums text-muted">
                <span className="font-semibold text-ink">{d.value}</span> · {Math.round((d.value / total) * 100)}%
              </span>
            </div>
            <div className="mt-1.5 h-2.5">
              <div
                className="h-full min-w-1 rounded-r-[4px] bg-chart"
                style={{ width: `${(d.value / max) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
      <DataTable caption={caption} data={data} unit={unit} />
    </figure>
  );
}

/** Ratio against a limit. Fill and track come from the same ramp. */
export function Meter({ value, max, label, className }: { value: number; max: number; label: string; className?: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn("h-1.5 overflow-hidden rounded-full bg-ink/10", className)}
    >
      <div className="h-full rounded-full bg-ink transition-[width] duration-700" style={{ width: `${pct}%` }} />
    </div>
  );
}
