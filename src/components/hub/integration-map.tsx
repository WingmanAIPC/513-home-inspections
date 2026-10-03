import type { ConnectionStatus } from "@/lib/hub/connections";

// A picture of how information reaches the hub and where it goes next. Each
// line's style shows how that hand-off works today, and the legend spells the
// styles out so the meaning never rests on colour alone.

export type MapNode = { label: string; note: string; status: ConnectionStatus };

const W = 172;
const H = 46;
const LEFT_X = 4;
const HUB_X = 294;
const RIGHT_X = 584;
const rowY = (i: number) => 8 + i * 70;
const hubY = (i: number) => 172 + (i - 2) * 22;

const line: Record<ConnectionStatus, { stroke: string; width: number; dash?: string; animated?: boolean }> = {
  live: { stroke: "#1d3a6b", width: 2.5, dash: "7 5", animated: true },
  manual: { stroke: "#8ea2c6", width: 2 },
  setup: { stroke: "#cdc8bd", width: 2, dash: "2 6" },
};

const statusWord: Record<ConnectionStatus, string> = { live: "Working now", manual: "Paste or file", setup: "Needs setup" };
const dot: Record<ConnectionStatus, string> = { live: "#1a9d63", manual: "#1d3a6b", setup: "#b5aea0" };

function Node({ x, y, node }: { x: number; y: number; node: MapNode }) {
  return (
    <g>
      <rect x={x} y={y} width={W} height={H} rx={14} fill="#fff" stroke="#e6e3dc" />
      <text x={x + 14} y={y + 19} fontSize="12.5" fontWeight="600" fill="#0e1a2b">
        {node.label}
      </text>
      <circle cx={x + 17} cy={y + 32} r={3} fill={dot[node.status]} />
      <text x={x + 25} y={y + 35.5} fontSize="10.5" fill="#5f6b7a">
        {node.note}
      </text>
    </g>
  );
}

function Wire({ d, status }: { d: string; status: ConnectionStatus }) {
  const style = line[status];
  return (
    <path
      d={d}
      fill="none"
      stroke={style.stroke}
      strokeWidth={style.width}
      strokeLinecap="round"
      strokeDasharray={style.dash}
      className={style.animated ? "animate-dash" : undefined}
    />
  );
}

export function IntegrationMap({ sources, destinations }: { sources: MapNode[]; destinations: MapNode[] }) {
  return (
    <figure>
      <svg
        viewBox="0 0 760 344"
        role="img"
        aria-label="Diagram: information comes into the 513 Hub from the website, Plaud notes, lead sources, agents and email, and goes out to Spectora, the phone calendar, messages, AI assistants and the hub's own AI."
        className="w-full"
        style={{ fontFamily: "var(--font-jakarta), system-ui, sans-serif" }}
      >
        {sources.map((node, i) => (
          <Wire
            key={node.label}
            status={node.status}
            d={`M${LEFT_X + W},${rowY(i) + H / 2} C ${LEFT_X + W + 62},${rowY(i) + H / 2} ${HUB_X - 62},${hubY(i)} ${HUB_X},${hubY(i)}`}
          />
        ))}
        {destinations.map((node, i) => (
          <Wire
            key={node.label}
            status={node.status}
            d={`M${HUB_X + W},${hubY(i)} C ${HUB_X + W + 62},${hubY(i)} ${RIGHT_X - 62},${rowY(i) + H / 2} ${RIGHT_X},${rowY(i) + H / 2}`}
          />
        ))}

        {/* The hub */}
        <rect x={HUB_X} y={92} width={W} height={160} rx={30} fill="#14284b" />
        <g transform={`translate(${HUB_X + W / 2 - 26}, 116) scale(0.8125)`}>
          <rect width="64" height="64" rx="18" fill="#fff" />
          <path d="M43.5 17v7" fill="none" stroke="#c8372d" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M12.5 30 32 14l19.5 16" fill="none" stroke="#c8372d" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <text x="32" y="51" textAnchor="middle" fontSize="19.5" fontWeight="700" letterSpacing="-0.6" fill="#14284b">
            513
          </text>
        </g>
        <text x={HUB_X + W / 2} y={200} textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff">
          513 Hub
        </text>
        <text x={HUB_X + W / 2} y={219} textAnchor="middle" fontSize="10.5" fill="#ffffff" opacity="0.65">
          Leads · Jobs · People
        </text>

        {sources.map((node, i) => (
          <Node key={node.label} x={LEFT_X} y={rowY(i)} node={node} />
        ))}
        {destinations.map((node, i) => (
          <Node key={node.label} x={RIGHT_X} y={rowY(i)} node={node} />
        ))}
      </svg>
      <figcaption className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
        {(["live", "manual", "setup"] as const).map((status) => (
          <span key={status} className="flex items-center gap-2">
            <svg width="30" height="6" aria-hidden>
              <path
                d="M2 3h26"
                stroke={line[status].stroke}
                strokeWidth={line[status].width}
                strokeLinecap="round"
                strokeDasharray={line[status].dash}
              />
            </svg>
            {statusWord[status]}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
