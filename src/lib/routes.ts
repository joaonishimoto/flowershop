/** Central list of addresses, so links never hard-code a path. */
export const routes = {
  home: "/",
  designSystem: "/design-system",
  designSystemComponents: "/design-system/componentes",
  dashboard: "/painel",
  admin: "/admin",
  storefront: (slug: string) => `/loja/${slug}`,
  catalog: (slug: string) => `/loja/${slug}/catalogo`,
  product: (slug: string, productId: string) => `/loja/${slug}/produto/${productId}`,
  cart: (slug: string) => `/loja/${slug}/cesta`,
  checkout: (slug: string) => `/loja/${slug}/checkout`,
  order: (slug: string, orderId: string) => `/loja/${slug}/pedido/${orderId}`,
} as const;
