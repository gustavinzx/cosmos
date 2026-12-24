import { Suspense } from "react";
import Page from "@/app/universo/galaxias/[slug]/page";
import {
  InWorldPanelShell,
  InWorldPanelSkeleton,
} from "@/components/nave/InWorldPanelShell";

export default function InterceptedGalaxyDetailPage(
  props: Parameters<typeof Page>[0]
) {
  return (
    <InWorldPanelShell>
      <Suspense fallback={<InWorldPanelSkeleton />}>
        <Page {...props} />
      </Suspense>
    </InWorldPanelShell>
  );
}
