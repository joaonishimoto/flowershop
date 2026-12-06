import type { Metadata } from "next";

import { SettingsScreen } from "@/features/dashboard/settings-screen";

export const metadata: Metadata = { title: "Configurações" };

export default function Page() {
  return <SettingsScreen />;
}
