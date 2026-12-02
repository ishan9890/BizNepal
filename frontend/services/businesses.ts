import { apiFetch } from "@/lib/api";
import type { Business, BusinessWithRole } from "@/types/api";

export function listBusinesses() {
  return apiFetch<BusinessWithRole[]>("/businesses");
}

export function createBusiness(input: { name: string; industry: string }) {
  return apiFetch<Business>("/businesses", { method: "POST", body: input });
}