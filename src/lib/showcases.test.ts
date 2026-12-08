import { describe, expect, it } from "vitest";

import type { Showcase, ShowcaseSet } from "@/data/schemas/showcase";

import {
  arrangeProducts,
  liveShowcase,
  periodLabel,
  showcaseForDate,
  showcaseState,
} from "./showcases";

const showcase = (extra: Partial<Showcase>): Showcase => ({
  id: "s1",
  name: "Datas",
  scope: "picked",
  productIds: [],
  schedule: "dates",
  ...extra,
});

describe("showcaseState", () => {
  it("follows the schedule and the dates", () => {
    expect(showcaseState(showcase({ schedule: "off" }), "2026-05-01")).toBe("off");
    expect(showcaseState(showcase({ schedule: "on" }), "2026-05-01")).toBe("live");
    const dated = showcase({ startsOn: "2026-04-26", endsOn: "2026-05-10" });
    expect(showcaseState(dated, "2026-04-25")).toBe("scheduled");
    expect(showcaseState(dated, "2026-04-26")).toBe("live");
    expect(showcaseState(dated, "2026-05-10")).toBe("live");
    expect(showcaseState(dated, "2026-05-11")).toBe("ended");
  });
});

describe("liveShowcase", () => {
  const set: ShowcaseSet = {
    main: { scope: "all", productIds: [] },
    themed: [
      showcase({ id: "a", schedule: "off" }),
      showcase({ id: "b", startsOn: "2026-05-01", endsOn: "2026-05-10" }),
      showcase({ id: "c", schedule: "on" }),
    ],
  };

  it("picks the first themed showcase that is on", () => {
    expect(liveShowcase(set, "2026-05-02")?.id).toBe("b");
    expect(liveShowcase(set, "2026-06-01")?.id).toBe("c");
  });

  it("lets a preview show any showcase", () => {
    expect(liveShowcase(set, "2026-05-02", "a")?.id).toBe("a");
    expect(liveShowcase(set, "2026-05-02", "missing")?.id).toBe("b");
  });

  it("falls back to the everyday showcase", () => {
    expect(liveShowcase(undefined, "2026-05-02")).toBeNull();
    expect(liveShowcase({ ...set, themed: [] }, "2026-05-02")).toBeNull();
  });
});

describe("arrangeProducts", () => {
  const products = [{ id: "p1" }, { id: "p2" }, { id: "p3" }];

  it("shows only the picked products, in their order", () => {
    expect(
      arrangeProducts(products, { scope: "picked", productIds: ["p3", "gone", "p1"] }),
    ).toEqual([{ id: "p3" }, { id: "p1" }]);
  });

  it("puts the picked ones first when showing everything", () => {
    expect(arrangeProducts(products, { scope: "all", productIds: ["p3"] })).toEqual([
      { id: "p3" },
      { id: "p1" },
      { id: "p2" },
    ]);
  });
});

describe("showcaseForDate", () => {
  it("goes up two weeks before and ends on the day", () => {
    const made = showcaseForDate(
      { name: "Dia das Mães", date: "2027-05-09", daysLeft: 152 },
      "2026-12-08",
      "x",
    );
    expect(made).toMatchObject({
      name: "Dia das Mães",
      startsOn: "2027-04-25",
      endsOn: "2027-05-09",
    });
  });

  it("never starts in the past", () => {
    const made = showcaseForDate(
      { name: "Natal", date: "2026-12-25", daysLeft: 17 },
      "2026-12-20",
      "x",
    );
    expect(made.startsOn).toBe("2026-12-20");
  });
});

describe("periodLabel", () => {
  it("reads the period", () => {
    expect(periodLabel({ startsOn: "2026-04-26", endsOn: "2026-05-10" })).toMatch(/26.*a.*10/);
    expect(periodLabel({})).toBe("Sem data");
  });
});
