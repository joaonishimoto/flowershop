const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** Money is stored in cents (integers) to avoid rounding errors. */
export function formatPrice(cents: number): string {
  return currency.format(cents / 100);
}

/** Price without the cents when they are zero, as shop windows write it: "R$ 149". */
export function formatPriceShort(cents: number): string {
  return formatPrice(cents).replace(/,00$/, "");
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

const time = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });

/** Hour and minute of a moment, in the browser's time zone. */
export function formatTime(isoDateTime: string): string {
  return time.format(new Date(isoDateTime));
}

/** Reads a price typed by a person ("129,90", "R$ 1.250") into cents. Null when it is not a price. */
export function parsePrice(text: string): number | null {
  const clean = text.replace(/[R$\s.]/g, "").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  return Math.round(Number(clean) * 100);
}

/** Price as a person types it, without the currency sign: 12990 becomes "129,90". */
export function formatPriceInput(cents: number): string {
  return (cents / 100).toFixed(2).replace(".", ",");
}

/** A count with its noun in the right number: "1 pedido", "3 pedidos". */
export function formatCount(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

/** Short price for a chart axis: "2,5 mil", "800". */
export function formatPriceTick(cents: number): string {
  const reais = cents / 100;
  if (reais >= 1000) {
    return `${(reais / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mil`;
  }
  return reais.toLocaleString("pt-BR", { maximumFractionDigits: 0 });
}
