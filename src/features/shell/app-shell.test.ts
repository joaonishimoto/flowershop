import { House } from "lucide-react";
import { describe, expect, it } from "vitest";

import { groupNavItems } from "./app-shell";

const item = (label: string, section?: string) => ({
  href: `/${label}`,
  label,
  icon: House,
  section,
});

describe("groupNavItems", () => {
  it("keeps the order and joins neighbours of the same section", () => {
    const groups = groupNavItems([
      item("inicio"),
      item("pedidos", "Dia a dia"),
      item("bancada", "Dia a dia"),
      item("produtos", "Loja"),
    ]);
    expect(groups.map((group) => [group.title, group.items.map((entry) => entry.label)])).toEqual([
      [undefined, ["inicio"]],
      ["Dia a dia", ["pedidos", "bancada"]],
      ["Loja", ["produtos"]],
    ]);
  });

  it("gives one untitled group when no item names a section", () => {
    expect(groupNavItems([item("lojas"), item("planos")])).toHaveLength(1);
  });
});
