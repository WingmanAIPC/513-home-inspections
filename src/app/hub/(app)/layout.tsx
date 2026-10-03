import { HubShell } from "@/components/hub/shell";

export default function HubAppLayout({ children }: LayoutProps<"/hub">) {
  return <HubShell>{children}</HubShell>;
}
