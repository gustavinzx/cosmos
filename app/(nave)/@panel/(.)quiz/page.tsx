import { Suspense } from "react";
import Page from "@/app/quiz/page";
import {
  InWorldPanelShell,
  InWorldPanelSkeleton,
} from "@/components/nave/InWorldPanelShell";

export default function InterceptedQuizPage(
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
