import { mockCustomers } from "@/data/mock/customers";
import type { Customer } from "@/data/schemas/customer";

export async function listCustomers(storeId: string): Promise<Customer[]> {
  return mockCustomers.filter((customer) => customer.storeId === storeId);
}
