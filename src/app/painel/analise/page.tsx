import type { Metadata } from "next";
import { Suspense } from "react";

import { AnalysisScreen } from "@/features/dashboard/analysis-screen";

export const metadata: Metadata = { title: "Análise" };

export default function Page() {
  return (
    <Suspense>
      <AnalysisScreen />
    </Suspense>
  );
}
