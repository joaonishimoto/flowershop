import { toIsoDay } from "@/lib/delivery-days";

type Rule = { name: string; on: (year: number) => Date };

/** The nth Sunday of a month (month counted from 0). */
const nthSunday = (year: number, month: number, n: number) => {
  const first = new Date(year, month, 1);
  return new Date(year, month, 1 + ((7 - first.getDay()) % 7) + (n - 1) * 7);
};

/** The dates that move the flower trade in Brazil. */
const rules: Rule[] = [
  { name: "Dia da Mulher", on: (year) => new Date(year, 2, 8) },
  { name: "Dia das Mães", on: (year) => nthSunday(year, 4, 2) },
  { name: "Dia dos Namorados", on: (year) => new Date(year, 5, 12) },
  { name: "Dia dos Pais", on: (year) => nthSunday(year, 7, 2) },
  { name: "Finados", on: (year) => new Date(year, 10, 2) },
  { name: "Natal", on: (year) => new Date(year, 11, 25) },
];

export type UpcomingDate = { name: string; date: string; daysLeft: number };

const DAY_MS = 86_400_000;

/** Days from one calendar day to another (both YYYY-MM-DD). */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);
}

/** Next occurrence, from `today` on, of a date that repeats every year. */
export function nextYearly(today: string, month: number, day: number): string {
  const year = Number(today.slice(0, 4));
  const thisYear = toIsoDay(new Date(year, month - 1, day));
  return thisYear >= today ? thisYear : toIsoDay(new Date(year + 1, month - 1, day));
}

/** The next commemorative dates, soonest first. */
export function upcomingCommemorativeDates(today: string, limit: number): UpcomingDate[] {
  const year = Number(today.slice(0, 4));
  return rules
    .map((rule) => {
      const thisYear = toIsoDay(rule.on(year));
      const date = thisYear >= today ? thisYear : toIsoDay(rule.on(year + 1));
      return { name: rule.name, date, daysLeft: daysBetween(today, date) };
    })
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, limit);
}
