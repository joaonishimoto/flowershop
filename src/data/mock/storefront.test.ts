import { existsSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { mockProducts } from "./products";
import { mockAddOns, mockDeliveryConfigs } from "./store-config";
import { mockStorefrontContent } from "./storefront";
import { mockStores } from "./stores";

const exists = (src: string) => existsSync(join(process.cwd(), "public", src));

describe("sample storefronts", () => {
  it.each(mockStores.map((store) => [store.slug, store.id]))(
    "%s has content, delivery rules and a product in every category",
    (_slug, storeId) => {
      const content = mockStorefrontContent.find((item) => item.storeId === storeId);
      const delivery = mockDeliveryConfigs.find((item) => item.storeId === storeId);
      const products = mockProducts.filter((item) => item.storeId === storeId);
      expect(content).toBeDefined();
      expect(delivery).toBeDefined();
      expect(content?.sample).toBe(true);

      for (const category of content?.categories ?? []) {
        const inCategory = products.filter((product) =>
          product.categoryId
            ? product.categoryId === category.id
            : (category.types?.includes(product.type) ?? false),
        );
        expect(inCategory.length, `category ${category.id}`).toBeGreaterThan(0);
      }
      // No product is left outside every category.
      for (const product of products) {
        const placed = (content?.categories ?? []).some((category) =>
          product.categoryId
            ? product.categoryId === category.id
            : (category.types?.includes(product.type) ?? false),
        );
        expect(placed, `product ${product.id}`).toBe(true);
      }
      for (const slide of content?.hero ?? []) {
        const target = slide.action.categoryId;
        if (target) expect(content?.categories.map((item) => item.id)).toContain(target);
      }
      for (const id of delivery?.freeDelivery?.neighborhoodIds ?? []) {
        expect(delivery?.neighborhoods.map((item) => item.id)).toContain(id);
      }
    },
  );

  it("points every photo at a file that exists", () => {
    const sources = [
      ...mockProducts.flatMap((product) => (product.image ? [product.image.src] : [])),
      ...mockAddOns.flatMap((addOn) => (addOn.image ? [addOn.image.src] : [])),
      ...mockStorefrontContent.flatMap((content) => [
        content.florist.avatar.src,
        content.florist.portrait.src,
        content.visit.storefrontPhoto.src,
        ...content.hero.map((slide) => slide.image.src),
        ...content.categories.map((category) => category.image.src),
        ...content.quizTeaser.images.map((image) => image.src),
        ...content.howItWorks.steps.flatMap((step) => (step.image ? [step.image.src] : [])),
        ...content.reviews.flatMap((review) => (review.photos ?? []).map((photo) => photo.src)),
      ]),
    ];
    const missing = [...new Set(sources)].filter((src) => !exists(src));
    expect(missing).toEqual([]);
  });

  it("gives every product a photo", () => {
    expect(mockProducts.filter((product) => !product.image)).toEqual([]);
  });
});
