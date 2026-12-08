import type { Metadata } from "next";

import { FinanceScreen } from "@/features/dashboard/finance-screen";

export const metadata: Metadata = { title: "Financeiro" };

export default function Page() {
  return <FinanceScreen />;
}
