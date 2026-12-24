import { Suspense } from "react";
import Page from "@/app/mapa-universo/page";
import {
  InWorldPanelShell,
  InWorldPanelSkeleton,
} from "@/components/nave/InWorldPanelShell";

export default function InterceptedMapaUniversoPage() {
  return (
    <InWorldPanelShell>
      <Suspense fallback={<InWorldPanelSkeleton />}>
        <Page />
      </Suspense>
    </InWorldPanelShell>
  );
}
