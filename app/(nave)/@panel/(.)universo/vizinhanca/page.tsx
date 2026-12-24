import { Suspense } from "react";
import Page from "@/app/universo/vizinhanca/page";
import {
  InWorldPanelShell,
  InWorldPanelSkeleton,
} from "@/components/nave/InWorldPanelShell";

export default function InterceptedStarNeighborhoodPage() {
  return (
    <InWorldPanelShell>
      <Suspense fallback={<InWorldPanelSkeleton />}>
        <Page />
      </Suspense>
    </InWorldPanelShell>
  );
}
