import { describe, expect, it } from "vitest";

import type { Neighborhood } from "@/data/schemas/store-config";

import { cityName, findArea, placeKey, placeLabel, repeatedDistrict } from "./delivery-area";

const areas: Neighborhood[] = [
  {
    id: "sul",
    name: "Zona Sul",
    fee: 1500,
    city: "Belo Horizonte",
    districts: ["Savassi", "Sion"],
  },
  { id: "bh", name: "Demais regiões", fee: 2500, city: "Belo Horizonte, MG" },
  { id: "nl", name: "Nova Lima", fee: 3500 },
  { id: "loja", name: "Retirar na loja", fee: 0, pickup: true },
];

describe("placeKey", () => {
  it("ignores accents, capitals and punctuation", () => {
    expect(placeKey("  Santo  Antônio ")).toBe("santo antonio");
    expect(placeKey("Água-Verde")).toBe("agua verde");
  });
});

describe("cityName", () => {
  it("drops the state", () => {
    expect(cityName("Belo Horizonte, MG")).toBe("Belo Horizonte");
    expect(cityName("Curitiba - PR")).toBe("Curitiba");
  });
});

describe("findArea", () => {
  it("prefers the area that lists the district", () => {
    expect(findArea(areas, { district: "savassi", city: "Belo Horizonte" })?.id).toBe("sul");
  });

  it("falls back to the area that covers the rest of the city", () => {
    expect(findArea(areas, { district: "Pampulha", city: "Belo Horizonte" })?.id).toBe("bh");
    expect(findArea(areas, { district: "", city: "Belo Horizonte" })?.id).toBe("bh");
  });

  it("matches an area with no city by its name", () => {
    expect(findArea(areas, { district: "Vila da Serra", city: "Nova Lima" })?.id).toBe("nl");
  });

  it("does not serve a district with the same name in another city", () => {
    expect(findArea(areas, { district: "Savassi", city: "Contagem" })).toBeNull();
  });

  it("never picks the shop counter", () => {
    expect(findArea([areas[3]!], { district: "Retirar na loja", city: "x" })).toBeNull();
  });

  it("serves only the listed districts when no area covers the whole city", () => {
    const only: Neighborhood[] = [
      { id: "m", name: "Moema", fee: 1200, city: "São Paulo", districts: ["Moema"] },
    ];
    expect(findArea(only, { district: "Moema", city: "São Paulo" })?.id).toBe("m");
    expect(findArea(only, { district: "Lapa", city: "São Paulo" })).toBeNull();
  });
});

describe("placeLabel", () => {
  it("leaves out an empty district", () => {
    expect(placeLabel({ district: "", city: "Sabará" })).toBe("Sabará");
    expect(placeLabel({ district: "Centro", city: "Sabará" })).toBe("Centro, Sabará");
  });
});

describe("repeatedDistrict", () => {
  it("finds a district listed twice in the same city", () => {
    expect(
      repeatedDistrict([
        { city: "Curitiba", districts: ["Batel"] },
        { city: "Curitiba, PR", districts: ["batel"] },
      ]),
    ).toBe("batel");
    expect(
      repeatedDistrict([
        { city: "Curitiba", districts: ["Centro"] },
        { city: "Pinhais", districts: ["Centro"] },
      ]),
    ).toBeNull();
  });
});
