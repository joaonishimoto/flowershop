import { customerSchema, type Customer } from "@/data/schemas/customer";

const people: [name: string, label: string | null, month: number, day: number][] = [
  ["Ana Martins", "Aniversário da mãe", 3, 14],
  ["Rafael Souza", "Aniversário de casamento", 9, 2],
  ["Beatriz Lima", "Aniversário da Júlia", 12, 18],
  ["Carlos Nunes", null, 0, 0],
  ["Daniela Prado", "Aniversário da avó", 6, 30],
  ["Eduardo Tavares", "Aniversário de namoro", 12, 22],
  ["Fernanda Rocha", null, 0, 0],
  ["Gustavo Almeida", "Aniversário da esposa", 1, 9],
  ["Helena Castro", "Aniversário da irmã", 5, 21],
  ["Igor Mendes", null, 0, 0],
  ["Juliana Farias", "Aniversário do pai", 8, 11],
  ["Leonardo Pires", "Aniversário de casamento", 12, 28],
  ["Mariana Duarte", "Aniversário da mãe", 10, 5],
  ["Nicolas Barros", null, 0, 0],
  ["Olívia Teixeira", "Aniversário da sogra", 2, 17],
];

const stores = [
  {
    id: "store_flor_de_lis",
    prefix: "lis",
    ddd: "31",
    hoods: ["Zona Sul de BH", "Demais regiões de BH", "Nova Lima"],
  },
  {
    id: "store_amaryllis",
    prefix: "ama",
    ddd: "11",
    hoods: ["Moema", "Pinheiros", "Vila Mariana", "Itaim Bibi"],
  },
  {
    id: "store_jardim_aurora",
    prefix: "aur",
    ddd: "41",
    hoods: ["Centro", "Batel", "Água Verde", "Cabral"],
  },
];

/** Sample customers. Names, phones and dates are invented. */
export const mockCustomers: readonly Customer[] = stores.flatMap((store) =>
  people.map(([name, label, month, day], index) =>
    customerSchema.parse({
      id: `${store.prefix}-cus-${String(index + 1).padStart(2, "0")}`,
      storeId: store.id,
      name,
      phone: `(${store.ddd}) 9${String(8000 + index * 37).padStart(4, "0")}-${String(1000 + index * 211).slice(0, 4)}`,
      neighborhood: store.hoods[index % store.hoods.length],
      importantDates: label ? [{ label, month, day }] : [],
    }),
  ),
);
