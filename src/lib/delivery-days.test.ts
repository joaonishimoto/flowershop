import { describe, expect, it } from "vitest";

import { buildDeliveryDays, slotIsFull, slotLimitOn, slotLoad } from "./delivery-days";

const rules = { sameDayCutoffHour: 15, closedWeekdays: [0], daysAhead: 7 };
// A Friday morning.
const now = new Date(2026, 4, 8, 9);

describe("buildDeliveryDays with special dates", () => {
  it("closes a special date and opens another on a rest day", () => {
    const days = buildDeliveryDays(now, {
      ...rules,
      specialDays: [
        { date: "2026-05-09", closed: true },
        { date: "2026-05-10", closed: false, slotLimit: 30 },
      ],
    });
    expect(days.find((day) => day.date === "2026-05-09")?.available).toBe(false);
    // Sunday is a rest day, but Mother's Day has its own rule.
    expect(days.find((day) => day.date === "2026-05-10")?.available).toBe(true);
  });
});

describe("slot limits", () => {
  const orders = [
    { deliveryDate: "2026-05-08", deliveryWindow: "8h às 12h" },
    { deliveryDate: "2026-05-08", deliveryWindow: "8h às 12h" },
    { deliveryDate: "2026-05-08", deliveryWindow: "13h às 18h" },
  ];

  it("counts the orders of a window", () => {
    expect(slotLoad(orders, "2026-05-08", "8h às 12h")).toBe(2);
  });

  it("has no limit unless the shop sets one", () => {
    expect(slotLimitOn({}, "2026-05-08")).toBeNull();
    expect(slotIsFull({}, orders, "2026-05-08", "8h às 12h")).toBe(false);
  });

  it("fills a window at the limit", () => {
    expect(slotIsFull({ slotLimit: 2 }, orders, "2026-05-08", "8h às 12h")).toBe(true);
    expect(slotIsFull({ slotLimit: 2 }, orders, "2026-05-08", "13h às 18h")).toBe(false);
  });

  it("lets a special date carry its own limit", () => {
    const special = {
      slotLimit: 2,
      specialDays: [{ date: "2026-05-08", closed: false, slotLimit: 5 }],
    };
    expect(slotLimitOn(special, "2026-05-08")).toBe(5);
    expect(slotIsFull(special, orders, "2026-05-08", "8h às 12h")).toBe(false);
  });
});
