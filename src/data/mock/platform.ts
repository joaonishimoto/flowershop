import { mockStores } from "@/data/mock/stores";
import { accountSchema, planSchema, type Account, type Plan } from "@/data/schemas/platform";

/** Sample plans. Names follow the product plan; prices are placeholders. */
export const mockPlans: readonly Plan[] = [
  {
    id: "essencial",
    name: "Essencial",
    audience: "Para quem está começando a vender pela internet",
    price: 14900,
    features: [
      "Vitrine com a marca da loja",
      "Pedidos e pagamento por Pix e cartão",
      "Entrega por bairro, com dia e turno",
      "Até 50 produtos",
    ],
  },
  {
    id: "profissional",
    name: "Profissional",
    audience: "Para a loja que já tem movimento todo dia",
    price: 29900,
    features: [
      "Tudo do Essencial",
      "Produtos sem limite",
      "Quadro de produção e caixa",
      "Clientes com datas importantes",
      "Domínio próprio",
    ],
  },
  {
    id: "completo",
    name: "Completo",
    audience: "Para quem tem equipe ou mais de uma unidade",
    price: 49900,
    features: [
      "Tudo do Profissional",
      "Vários usuários com permissões",
      "Mais de uma unidade",
      "Relatórios de vendas",
      "Atendimento prioritário",
    ],
  },
].map((plan) => planSchema.parse(plan));

const owners: Record<string, { ownerName: string; since: string; ordersLast30Days: number }> = {
  store_amaryllis: { ownerName: "Camila Andrade", since: "2026-08-17", ordersLast30Days: 112 },
  store_jardim_aurora: { ownerName: "Rodrigo Kato", since: "2026-11-28", ordersLast30Days: 31 },
};

/** Sample subscriptions. The first two are the stores that can be opened in this demo. */
export const mockAccounts: readonly Account[] = [
  ...mockStores.map((store) => ({
    storeId: store.id,
    name: store.name,
    city: store.city,
    plan: store.plan,
    status: store.status,
    slug: store.slug,
    ...owners[store.id],
  })),
  {
    storeId: "store_flor_de_lis",
    name: "Flor de Lis",
    city: "Belo Horizonte, MG",
    ownerName: "Patrícia Moreira",
    plan: "completo",
    status: "active",
    since: "2026-06-03",
    ordersLast30Days: 286,
  },
  {
    storeId: "store_casa_das_rosas",
    name: "Casa das Rosas",
    city: "Campinas, SP",
    ownerName: "Marcelo Bastos",
    plan: "profissional",
    status: "active",
    since: "2026-07-21",
    ordersLast30Days: 148,
  },
  {
    storeId: "store_verde_vivo",
    name: "Verde Vivo Plantas",
    city: "Florianópolis, SC",
    ownerName: "Luana Schmitt",
    plan: "essencial",
    status: "active",
    since: "2026-09-09",
    ordersLast30Days: 64,
  },
  {
    storeId: "store_petala",
    name: "Pétala Ateliê Floral",
    city: "Recife, PE",
    ownerName: "Tiago Cavalcanti",
    plan: "profissional",
    status: "trial",
    since: "2026-12-01",
    ordersLast30Days: 7,
  },
  {
    storeId: "store_orquidario",
    name: "Orquidário Bela Vista",
    city: "Goiânia, GO",
    ownerName: "Sônia Ribeiro",
    plan: "essencial",
    status: "suspended",
    since: "2026-05-12",
    ordersLast30Days: 0,
  },
  {
    storeId: "store_girassol",
    name: "Girassol Flores e Presentes",
    city: "Porto Alegre, RS",
    ownerName: "Felipe Machado",
    plan: "essencial",
    status: "trial",
    since: "2026-12-04",
    ordersLast30Days: 2,
  },
].map((account) => accountSchema.parse(account));
