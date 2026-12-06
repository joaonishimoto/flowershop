import type { Metadata } from "next";
import { Suspense } from "react";

import { CustomersScreen } from "@/features/dashboard/customers-screen";

export const metadata: Metadata = { title: "Clientes" };

export default function Page() {
  // The screen reads its filter from the address, which is only known in the browser.
  return (
    <Suspense>
      <CustomersScreen />
    </Suspense>
  );
}
