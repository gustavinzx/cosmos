import {
  InWorldPanelShell,
  InWorldPanelSkeleton,
} from "@/components/nave/InWorldPanelShell";

export default function PanelLoading() {
  return (
    <InWorldPanelShell>
      <InWorldPanelSkeleton />
    </InWorldPanelShell>
  );
}
