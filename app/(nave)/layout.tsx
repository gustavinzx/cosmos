import type { ReactNode } from "react";
import { ShipPanelProvider } from "@/components/nave/ShipPanelProvider";

export default function NaveGroupLayout({
  children,
  panel,
}: {
  children: ReactNode;
  panel: ReactNode;
}) {
  return (
    <ShipPanelProvider>
      {children}
      {panel}
    </ShipPanelProvider>
  );
}
