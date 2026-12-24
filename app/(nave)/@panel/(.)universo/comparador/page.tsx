import { Suspense } from "react";
import Page from "@/app/universo/comparador/page";
import {
  InWorldPanelShell,
  InWorldPanelSkeleton,
} from "@/components/nave/InWorldPanelShell";

export default function InterceptedSizeComparatorPage() {
  return (
    <InWorldPanelShell>
      <Suspense fallback={<InWorldPanelSkeleton />}>
        <Page />
      </Suspense>
    </InWorldPanelShell>
  );
}
