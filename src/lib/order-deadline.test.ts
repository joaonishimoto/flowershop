import { describe, expect, it } from "vitest";

import { byDeadline, deadlineLabel, deadlineOf, parseWindow, urgencyOf } from "./order-deadline";

const order = (deliveryDate: string, deliveryWindow: string, status = "new" as const) => ({
  deliveryDate,
  deliveryWindow,
  status,
  number: 1,
});

describe("order deadlines", () => {
  it("reads the window written for people", () => {
    expect(parseWindow("8h às 12h")).toEqual({ startHour: 8, endHour: 12 });
    expect(parseWindow("13h às 18h")).toEqual({ startHour: 13, endHour: 18 });
    expect(parseWindow("a combinar")).toBeNull();
  });

  it("ends at the close of the window, or of the day when there is none", () => {
    expect(deadlineOf(order("2027-05-09", "8h às 12h"))).toEqual(new Date(2027, 4, 9, 12));
    expect(deadlineOf(order("2027-05-09", "a combinar"))).toEqual(new Date(2027, 4, 10, 0));
  });

  it("tells how urgent an order is", () => {
    const now = new Date(2027, 4, 9, 10, 30);
    expect(urgencyOf(order("2027-05-09", "8h às 12h"), now)).toBe("soon");
    expect(urgencyOf(order("2027-05-09", "13h às 18h"), now)).toBe("today");
    expect(urgencyOf(order("2027-05-10", "8h às 12h"), now)).toBe("tomorrow");
    expect(urgencyOf(order("2027-05-12", "8h às 12h"), now)).toBe("later");
    expect(urgencyOf(order("2027-05-08", "13h às 18h"), now)).toBe("late");
    expect(urgencyOf({ ...order("2027-05-08", "13h às 18h"), status: "delivered" }, now)).toBe(
      "done",
    );
  });

  it("says the deadline as a person would", () => {
    const now = new Date(2027, 4, 9, 12, 40);
    expect(deadlineLabel(order("2027-05-09", "8h às 12h"), now)).toBe("Atrasado há 40 min");
    expect(deadlineLabel(order("2027-05-08", "8h às 12h"), now)).toBe("Atrasado há 1 dia");
    expect(deadlineLabel(order("2027-05-09", "13h às 18h"), now)).toBe("Hoje 13h às 18h");
    expect(deadlineLabel(order("2027-05-10", "8h às 12h"), now)).toBe("Amanhã 8h às 12h");
    expect(deadlineLabel(order("2027-05-12", "8h às 12h"), now)).toBe("qua, 12 de mai · 8h às 12h");
  });

  it("puts the most urgent order first", () => {
    const list = [
      { ...order("2027-05-10", "8h às 12h"), number: 3 },
      { ...order("2027-05-09", "13h às 18h"), number: 2 },
      { ...order("2027-05-09", "8h às 12h"), number: 5 },
      { ...order("2027-05-09", "8h às 12h"), number: 4 },
    ];
    expect(list.sort(byDeadline).map((item) => item.number)).toEqual([4, 5, 2, 3]);
  });
});
