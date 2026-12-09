import type { Customer } from "@/data/schemas/customer";
import type { Order } from "@/data/schemas/order";
import type { Product } from "@/data/schemas/product";

/** Lower case and without accents, so "peonia" finds "Peônia". */
export const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

type Page = { href: string; label: string };

export type SearchHits = {
  pages: Page[];
  orders: Order[];
  customers: Customer[];
  products: Product[];
};

/** How many of each kind the search shows, so the list stays one glance long. */
export const hitsPerGroup = 5;

/**
 * What a query finds among the panel's pages, orders, customers and products.
 * Every word must appear somewhere in the entry; "#1032" or "1032" finds an order by number.
 */
export function searchAll(
  query: string,
  data: { pages: Page[]; orders: Order[]; customers: Customer[]; products: Product[] },
): SearchHits {
  const words = fold(query).replace(/^#/, "").split(/\s+/).filter(Boolean);
  if (words.length === 0) return { pages: [], orders: [], customers: [], products: [] };
  const has = (...fields: (string | number | undefined)[]) => {
    const text = fold(fields.filter((field) => field !== undefined).join(" "));
    return words.every((word) => text.includes(word));
  };
  return {
    pages: data.pages.filter((page) => has(page.label)).slice(0, hitsPerGroup),
    orders: data.orders
      .filter((order) =>
        has(order.number, order.buyerName, order.recipientName, order.neighborhood),
      )
      .sort((a, b) => b.number - a.number)
      .slice(0, hitsPerGroup),
    customers: data.customers
      .filter((customer) => has(customer.name, customer.phone))
      .slice(0, hitsPerGroup),
    products: data.products.filter((product) => has(product.name)).slice(0, hitsPerGroup),
  };
}
