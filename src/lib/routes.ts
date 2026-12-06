/** Central list of addresses, so links never hard-code a path. */
export const routes = {
  home: "/",
  designSystem: "/design-system",
  dashboard: "/painel",
  admin: "/admin",
  storefront: (slug: string) => `/loja/${slug}`,
} as const;
