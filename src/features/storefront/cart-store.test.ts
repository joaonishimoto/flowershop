import { beforeEach, describe, expect, it } from "vitest";

import { lineKey } from "@/lib/pricing";

import { useCartStore } from "./cart-store";

const store = "s1";
const lines = () => useCartStore.getState().carts[store] ?? [];

describe("cart", () => {
  beforeEach(() => useCartStore.setState({ carts: {}, drafts: {}, couponCodes: {} }));

  it("adds an extra to a line already in the cart", () => {
    const line = { productId: "p1", sizeId: "m", addOnIds: [], quantity: 2 };
    useCartStore.getState().add(store, line);
    useCartStore.getState().addAddOn(store, lineKey(line), "bombons");
    expect(lines()).toEqual([{ ...line, addOnIds: ["bombons"] }]);
  });

  it("merges the line with its twin when the extra makes them the same choice", () => {
    const plain = { productId: "p1", sizeId: "m", addOnIds: [], quantity: 1 };
    const withExtra = { ...plain, addOnIds: ["bombons"], quantity: 2 };
    useCartStore.getState().add(store, plain);
    useCartStore.getState().add(store, withExtra);
    useCartStore.getState().addAddOn(store, lineKey(plain), "bombons");
    expect(lines()).toEqual([{ ...withExtra, quantity: 3 }]);
  });

  it("keeps what the customer typed until the order is placed", () => {
    useCartStore.getState().saveDraft(store, { recipientName: "Helena" });
    useCartStore.getState().saveDraft(store, { anonymous: true });
    expect(useCartStore.getState().drafts[store]).toMatchObject({
      recipientName: "Helena",
      anonymous: true,
      street: "",
    });
    useCartStore.getState().clear(store);
    expect(useCartStore.getState().drafts[store]).toBeUndefined();
  });
});
