import { describe, expect, it } from "vitest";

import { formatTimeLeft, openStatus, sameDayWindow } from "./store-hours";

const rules = { sameDayCutoffHour: 15, closedWeekdays: [0] };
const hours = [
  { label: "Segunda a sexta", weekdays: [1, 2, 3, 4, 5], opens: 8, closes: 19 },
  { label: "Sábado", weekdays: [6], opens: 8, closes: 17 },
];
/** 2026-12-07 is a Monday. */
const monday = (hour: number, minute = 0) => new Date(2026, 11, 7, hour, minute);
const sunday = (hour: number) => new Date(2026, 11, 6, hour);
const saturday = (hour: number) => new Date(2026, 11, 5, hour);

describe("same-day delivery window", () => {
  it("counts the minutes left until the cutoff", () => {
    expect(sameDayWindow(monday(12, 50), rules)).toEqual({ today: true, minutesLeft: 130 });
  });

  it("closes at the cutoff and on days without delivery", () => {
    expect(sameDayWindow(monday(15), rules).today).toBe(false);
    expect(sameDayWindow(sunday(9), rules).today).toBe(false);
  });

  it("writes the time left as people say it", () => {
    expect(formatTimeLeft(130)).toBe("2h10min");
    expect(formatTimeLeft(125)).toBe("2h05min");
    expect(formatTimeLeft(120)).toBe("2h");
    expect(formatTimeLeft(45)).toBe("45min");
  });
});

describe("opening hours", () => {
  it("is open inside today\'s row", () => {
    expect(openStatus(monday(10), hours).open).toBe(true);
    expect(openStatus(monday(19), hours).open).toBe(false);
  });

  it("says when it opens next", () => {
    expect(openStatus(monday(6), hours).opensAt).toBe(8);
    expect(openStatus(saturday(18), hours)).toMatchObject({ open: false, opensAt: 8 });
    expect(openStatus(sunday(10), hours)).toMatchObject({ open: false, today: undefined });
  });
});
