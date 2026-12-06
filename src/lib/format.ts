const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** Money is stored in cents (integers) to avoid rounding errors. */
export function formatPrice(cents: number): string {
  return currency.format(cents / 100);
}

/*
 * Delivery dates are plain calendar days ("2027-05-09"), with no time or
 * time zone. Formatting them in UTC keeps the day from shifting.
 */
const weekday = new Intl.DateTimeFormat("pt-BR", { weekday: "short", timeZone: "UTC" });
const dayMonth = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const longDate = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

const toDate = (isoDay: string) => new Date(`${isoDay}T00:00:00Z`);

export function formatWeekday(isoDay: string): string {
  return weekday.format(toDate(isoDay)).replace(".", "");
}

export function formatDayNumber(isoDay: string): string {
  return String(toDate(isoDay).getUTCDate());
}

export function formatDayMonth(isoDay: string): string {
  return dayMonth.format(toDate(isoDay)).replace(".", "");
}

export function formatLongDate(isoDay: string): string {
  return longDate.format(toDate(isoDay));
}
