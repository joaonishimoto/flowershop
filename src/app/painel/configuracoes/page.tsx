import type { Metadata } from "next";
import { Suspense } from "react";

import { SettingsScreen } from "@/features/dashboard/settings-screen";

export const metadata: Metadata = { title: "Configurações" };

export default function Page() {
  // The screen reads the open section from the address, which is only known in the browser.
  return (
    <Suspense>
      <SettingsScreen />
    </Suspense>
  );
}
