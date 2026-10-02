import type { Metadata } from "next";
import { HubShell } from "@/components/hub/shell";

export const metadata: Metadata = {
  title: { default: "513 Hub", template: "%s | 513 Hub" },
  robots: { index: false, follow: false },
};

export default function HubLayout({ children }: LayoutProps<"/hub">) {
  return <HubShell>{children}</HubShell>;
}
