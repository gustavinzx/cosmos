import { Suspense } from "react";
import Page from "@/app/universo/zoom/page";
import {
  InWorldPanelShell,
  InWorldPanelSkeleton,
} from "@/components/nave/InWorldPanelShell";

export default function InterceptedDeepZoomPage() {
  return (
    <InWorldPanelShell>
      <Suspense fallback={<InWorldPanelSkeleton />}>
        <Page />
      </Suspense>
    </InWorldPanelShell>
  );
}
