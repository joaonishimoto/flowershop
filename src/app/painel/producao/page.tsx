import { redirect } from "next/navigation";

import { routes } from "@/lib/routes";

/** The bench became a view inside Pedidos; old links and bookmarks still land on it. */
export default function ProductionPage() {
  redirect(routes.dashboardBench);
}
