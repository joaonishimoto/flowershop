import { describe, expect, it } from "vitest";

import { cepDigits, formatCep, placeFromBrasilApi, placeFromViaCep } from "./cep";

describe("formatCep", () => {
  it("writes the hyphen as the customer types", () => {
    expect(formatCep("3014")).toBe("3014");
    expect(formatCep("30140071")).toBe("30140-071");
    expect(formatCep("30.140-071 extra 9")).toBe("30140-071");
  });

  it("keeps only eight digits", () => {
    expect(cepDigits("30140-0719")).toBe("30140071");
  });
});

describe("placeFromViaCep", () => {
  it("reads the street, district and city", () => {
    expect(
      placeFromViaCep("30140071", {
        logradouro: "Rua Pernambuco",
        bairro: "Savassi",
        localidade: "Belo Horizonte",
        uf: "MG",
      }),
    ).toEqual({
      cep: "30140071",
      street: "Rua Pernambuco",
      district: "Savassi",
      city: "Belo Horizonte",
      state: "MG",
    });
  });

  it("returns nothing for a postcode that does not exist", () => {
    expect(placeFromViaCep("00000000", { erro: true })).toBeNull();
    expect(placeFromViaCep("00000000", { erro: "true" })).toBeNull();
    expect(placeFromViaCep("00000000", null)).toBeNull();
  });
});

describe("placeFromBrasilApi", () => {
  it("reads the same place from the second source", () => {
    expect(
      placeFromBrasilApi("80420090", {
        street: "Rua Comendador Araújo",
        neighborhood: "Batel",
        city: "Curitiba",
        state: "PR",
      })?.district,
    ).toBe("Batel");
  });
});
