import { storeSchema, type Store } from "@/data/schemas/store";

/** Sample stores. Content is illustrative until real stores are onboarded. */
export const mockStores: readonly Store[] = [
  {
    id: "store_amaryllis",
    slug: "amaryllis",
    name: "Amaryllis Arranjos",
    tagline: "Arranjos feitos à mão para os dias que importam",
    city: "São Paulo, SP",
    themeId: "amaryllis",
    plan: "profissional",
    status: "active",
  },
  {
    id: "store_jardim_aurora",
    slug: "jardim-aurora",
    name: "Jardim Aurora",
    tagline: "Flores frescas, entrega no mesmo dia",
    city: "Curitiba, PR",
    themeId: "jardim-aurora",
    plan: "essencial",
    status: "trial",
  },
].map((store) => storeSchema.parse(store));
