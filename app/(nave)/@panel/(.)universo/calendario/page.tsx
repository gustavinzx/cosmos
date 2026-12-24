import { Suspense } from "react";
import Page from "@/app/universo/calendario/page";
import {
  InWorldPanelShell,
  InWorldPanelSkeleton,
} from "@/components/nave/InWorldPanelShell";

export default function InterceptedSkyCalendarPage() {
  return (
    <InWorldPanelShell>
      <Suspense fallback={<InWorldPanelSkeleton />}>
        <Page />
      </Suspense>
    </InWorldPanelShell>
  );
}
