import type { Metadata } from "next";

import { listStores } from "@/data/stores";
import { Toaster } from "@/design-system/components/toast";
import { DashboardProvider } from "@/features/dashboard/dashboard-provider";
import { PrintHost } from "@/features/print/print-host";
import { DashboardShell } from "@/features/dashboard/dashboard-shell";

export const metadata: Metadata = { title: { default: "Painel", template: "%s · Painel" } };

export default async function DashboardLayout({ children }: LayoutProps<"/painel">) {
  const stores = await listStores();

  return (
    <DashboardProvider stores={stores}>
      <DashboardShell>{children}</DashboardShell>
      <Toaster aboveBar />
      <PrintHost />
    </DashboardProvider>
  );
}
