import type { Customer } from "@/data/schemas/customer";
import { formatDayMonth } from "@/lib/format";

const firstName = (name: string) => name.split(" ")[0];

/** What the shop writes to a customer whose important date is coming up. */
export function reminderMessage(
  customer: Pick<Customer, "name">,
  storeName: string,
  date: { label: string; date: string },
): string {
  const label = date.label.charAt(0).toLowerCase() + date.label.slice(1);
  return `Oi, ${firstName(customer.name)}! Aqui é da ${storeName}. Vi que o ${label} está chegando, dia ${formatDayMonth(date.date)}. Quer que eu já deixe as flores reservadas?`;
}
