import type { Metadata } from "next";

import { CashScreen } from "@/features/dashboard/cash-screen";

export const metadata: Metadata = { title: "Caixa" };

export default function Page() {
  return <CashScreen />;
}
