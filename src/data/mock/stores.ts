import { storeSchema, type Store } from "@/data/schemas/store";

/** Sample stores. Content is illustrative until real stores are onboarded. */
export const mockStores: readonly Store[] = [
  {
    id: "store_flor_de_lis",
    slug: "flor-de-lis",
    name: "Ateliê Flor de Lis",
    tagline: "Flores frescas na porta de quem você ama",
    city: "Belo Horizonte, MG",
    whatsapp: "(31) 93000-1001",
    themeId: "flor-de-lis",
    plan: "completo",
    status: "active",
  },
  {
    id: "store_amaryllis",
    slug: "amaryllis",
    name: "Amaryllis Arranjos",
    tagline: "Arranjos feitos à mão para os dias que importam",
    city: "São Paulo, SP",
    whatsapp: "(11) 93000-1002",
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
    whatsapp: "(41) 93000-1003",
    themeId: "jardim-aurora",
    plan: "essencial",
    status: "trial",
  },
].map((store) => storeSchema.parse(store));
