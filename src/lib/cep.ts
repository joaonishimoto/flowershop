import type { Place } from "./delivery-area";

/** The eight digits of a postcode, whatever was typed around them. */
export function cepDigits(text: string): string {
  return text.replace(/\D/g, "").slice(0, 8);
}

/** A postcode as people write it: 30140-071. */
export function formatCep(text: string): string {
  const digits = cepDigits(text);
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
}

export type CepResult =
  | { status: "found"; place: Place }
  /** The postcode does not exist. */
  | { status: "unknown" }
  /** The lookup could not be reached. */
  | { status: "offline" };

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/** Reads the answer of ViaCEP. Null when the postcode does not exist. */
export function placeFromViaCep(cep: string, body: unknown): Place | null {
  if (typeof body !== "object" || body === null) return null;
  const data = body as Record<string, unknown>;
  if (data.erro === true || data.erro === "true" || !text(data.localidade)) return null;
  return {
    cep,
    street: text(data.logradouro),
    district: text(data.bairro),
    city: text(data.localidade),
    state: text(data.uf),
  };
}

/** Reads the answer of BrasilAPI, the second source. */
export function placeFromBrasilApi(cep: string, body: unknown): Place | null {
  if (typeof body !== "object" || body === null) return null;
  const data = body as Record<string, unknown>;
  if (!text(data.city)) return null;
  return {
    cep,
    street: text(data.street),
    district: text(data.neighborhood),
    city: text(data.city),
    state: text(data.state),
  };
}

const TIMEOUT_MS = 6000;

async function ask(url: string, signal: AbortSignal | undefined): Promise<Response> {
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  return fetch(url, { signal: signal ? AbortSignal.any([signal, timeout]) : timeout });
}

/**
 * Finds the street, district and city of a postcode. Only the postcode leaves
 * the browser. A second public source answers when the first one is down.
 */
export async function lookupCep(input: string, signal?: AbortSignal): Promise<CepResult> {
  const cep = cepDigits(input);
  if (cep.length !== 8) return { status: "unknown" };
  try {
    const response = await ask(`https://viacep.com.br/ws/${cep}/json/`, signal);
    if (response.ok) {
      const place = placeFromViaCep(cep, await response.json());
      return place ? { status: "found", place } : { status: "unknown" };
    }
    if (response.status === 400) return { status: "unknown" };
  } catch {
    if (signal?.aborted) return { status: "offline" };
  }
  try {
    const response = await ask(`https://brasilapi.com.br/api/cep/v1/${cep}`, signal);
    if (response.status === 404) return { status: "unknown" };
    if (response.ok) {
      const place = placeFromBrasilApi(cep, await response.json());
      return place ? { status: "found", place } : { status: "unknown" };
    }
  } catch {
    // Both sources failed: the customer picks the area by hand.
  }
  return { status: "offline" };
}
