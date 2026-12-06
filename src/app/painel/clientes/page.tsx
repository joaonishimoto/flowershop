import type { Metadata } from "next";

import { CustomersScreen } from "@/features/dashboard/customers-screen";

export const metadata: Metadata = { title: "Clientes" };

export default function Page() {
  return <CustomersScreen />;
}
