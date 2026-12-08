import { describe, expect, it } from "vitest";

import { addressLine, pointFromNominatim, searchesFor } from "./geocode";

describe("searchesFor", () => {
  it("tries the street, then the district, then the city", () => {
    expect(
      searchesFor({
        street: "Rua das Acácias, 414",
        district: "Pinheiros",
        city: "São Paulo, SP",
        state: "SP",
      }),
    ).toEqual([
      "Rua das Acácias, 414, Pinheiros, São Paulo, SP, Brasil",
      "Pinheiros, São Paulo, SP, Brasil",
      "São Paulo, SP, Brasil",
    ]);
  });

  it("skips what is missing", () => {
    expect(searchesFor({ city: "Curitiba", state: "PR" })).toEqual(["Curitiba, PR, Brasil"]);
  });
});

describe("pointFromNominatim", () => {
  it("reads the first result", () => {
    expect(pointFromNominatim([{ lat: "-23.56", lon: "-46.69" }])).toEqual({
      lat: -23.56,
      lng: -46.69,
    });
  });

  it("is null when nothing was found", () => {
    expect(pointFromNominatim([])).toBeNull();
    expect(pointFromNominatim({ error: "x" })).toBeNull();
  });
});

describe("addressLine", () => {
  it("writes the address on one line", () => {
    expect(
      addressLine({
        cep: "05422001",
        street: "Rua dos Pinheiros",
        number: "500",
        complement: "Loja 2",
        district: "Pinheiros",
        city: "São Paulo",
        state: "SP",
      }),
    ).toBe("Rua dos Pinheiros, 500, Loja 2, Pinheiros, São Paulo - SP");
  });
});
