import type { StoreAddress } from "@/data/schemas/store";

import { cityName } from "./delivery-area";

export type Point = { lat: number; lng: number };

/** The shop's address on one line: "Rua dos Pinheiros, 500, Pinheiros, São Paulo - SP". */
export function addressLine(address: StoreAddress): string {
  const street = [address.street, address.number].filter(Boolean).join(", ");
  const city = [address.city, address.state].filter(Boolean).join(" - ");
  return [street, address.complement, address.district, city].filter(Boolean).join(", ");
}

/**
 * What to search for an address, most precise first. When the street is not
 * found, the district still puts the pin in the right part of town.
 */
export function searchesFor(parts: {
  street?: string;
  district?: string;
  city: string;
  state?: string;
}): string[] {
  const city = [cityName(parts.city), parts.state].filter(Boolean).join(", ");
  const searches = [
    parts.street ? [parts.street, parts.district, city].filter(Boolean).join(", ") : "",
    parts.district ? `${parts.district}, ${city}` : "",
    city,
  ];
  return [...new Set(searches.filter(Boolean).map((search) => `${search}, Brasil`))];
}

/** Reads one answer of Nominatim (OpenStreetMap). Null when nothing was found. */
export function pointFromNominatim(body: unknown): Point | null {
  if (!Array.isArray(body) || body.length === 0) return null;
  const first = body[0] as Record<string, unknown>;
  const lat = Number(first.lat);
  const lng = Number(first.lon);
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
}

const CACHE_KEY = "flowershop:geocode";
let memory: Record<string, Point | null> | null = null;

function cache(): Record<string, Point | null> {
  if (memory) return memory;
  try {
    memory = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "{}") as Record<string, Point | null>;
  } catch {
    memory = {};
  }
  return memory;
}

function remember(search: string, point: Point | null) {
  const all = cache();
  all[search] = point;
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(all));
  } catch {
    // Full or private storage: the answer just lasts for this visit.
  }
}

// OpenStreetMap's free search asks for at most one request a second.
const GAP_MS = 1100;
let queue: Promise<unknown> = Promise.resolve();

function inTurn<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.then(
    () => new Promise((done) => setTimeout(done, GAP_MS)),
    () => new Promise((done) => setTimeout(done, GAP_MS)),
  );
  return run;
}

async function search(text: string): Promise<Point | null | "offline"> {
  const known = cache();
  if (text in known) return known[text] ?? null;
  return inTurn(async () => {
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=br&accept-language=pt-BR&q=${encodeURIComponent(text)}`;
      const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (!response.ok) return "offline";
      const point = pointFromNominatim(await response.json());
      remember(text, point);
      return point;
    } catch {
      return "offline";
    }
  });
}

/**
 * Finds where an address is on the map, with OpenStreetMap's free search.
 * Answers are kept in the browser, so each address is searched once.
 */
export async function geocode(searches: string[]): Promise<Point | null> {
  for (const text of searches) {
    const point = await search(text);
    if (point === "offline") return null;
    if (point) return point;
  }
  return null;
}
