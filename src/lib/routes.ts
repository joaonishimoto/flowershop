/** Central list of addresses, so links never hard-code a path. */
export const routes = {
  home: "/",
  designSystem: "/design-system",
  designSystemComponents: "/design-system/componentes",
  dashboard: "/painel",
  admin: "/admin",
  storefront: (slug: string) => `/loja/${slug}`,
} as const;
