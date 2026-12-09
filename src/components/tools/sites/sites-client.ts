"use client";

export interface Verification {
  type: string;
  domain: string;
  value: string;
}

export interface DomainRow {
  id: string;
  site_id: string;
  domain: string;
  status: "pending" | "active" | "error";
  verification: Verification[];
  message: string | null;
}

export interface SiteRow {
  id: string;
  name: string;
  slug: string;
  title: string | null;
  published: boolean;
  version: number;
  updated_at: string;
  url: string;
  domains: DomainRow[];
}

export interface SitesList {
  sites: SiteRow[];
  rootDomain: string;
  domainsEnabled: boolean;
  limit: number;
}

export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...init?.headers }, cache: "no-store" });
  const json = (await res.json().catch(() => ({}))) as { error?: { code?: string; message?: string } } & T;
  if (!res.ok) throw new ApiError(json.error?.code ?? "error", json.error?.message ?? "Something went wrong.", res.status);
  return json;
}

export const sitesApi = {
  list: () => request<SitesList>("/api/sites"),
  publish: (input: { id?: string; name: string; slug: string; title?: string; html: string }) =>
    request<{ site: Omit<SiteRow, "domains"> }>("/api/sites", { method: "POST", body: JSON.stringify(input) }),
  setPublished: (id: string, published: boolean) => request<unknown>(`/api/sites/${id}`, { method: "PATCH", body: JSON.stringify({ published }) }),
  remove: (id: string) => request<unknown>(`/api/sites/${id}`, { method: "DELETE" }),
  addDomain: (id: string, domain: string) => request<{ domain: DomainRow }>(`/api/sites/${id}/domains`, { method: "POST", body: JSON.stringify({ domain }) }),
  checkDomains: (id: string) => request<{ domains: DomainRow[] }>(`/api/sites/${id}/domains`),
  removeDomain: (id: string, domain: string) => request<unknown>(`/api/sites/${id}/domains?domain=${encodeURIComponent(domain)}`, { method: "DELETE" }),
};
