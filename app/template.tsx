import type { ReactNode } from "react";
import { PageTransition } from "@/components/layout/PageTransition";

export default function RootTemplate({ children }: { children: ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
