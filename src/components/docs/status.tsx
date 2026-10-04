import { Ban, Check, CircleDashed, Eye, Send } from "lucide-react";
import type { PacketStatus } from "@/lib/hub/packets";
import { cn } from "@/lib/utils";

// One look for a document's or packet's status everywhere it appears: a tint,
// an icon and the word, so the meaning never rests on colour alone.

const STYLE: Record<PacketStatus, { className: string; icon: typeof Check }> = {
  draft: { className: "bg-tint-sand text-muted", icon: CircleDashed },
  sent: { className: "bg-tint-peach text-[#8a4b12]", icon: Send },
  viewed: { className: "bg-tint-blue text-navy", icon: Eye },
  signed: { className: "bg-tint-mint text-[#11603f]", icon: Check },
  void: { className: "bg-tint-sand text-subtle", icon: Ban },
};

export function DocStatusChip({ status, label, className }: { status: PacketStatus; label: string; className?: string }) {
  const { className: tone, icon: Icon } = STYLE[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold", tone, className)}>
      <Icon className="size-3" strokeWidth={2.5} />
      {label}
    </span>
  );
}
