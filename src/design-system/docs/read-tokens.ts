import { cacheLife } from "next/cache";
import { readFile } from "node:fs/promises";
import path from "node:path";

export type Token = { name: string; value: string };

const TOKENS_DIR = path.join(process.cwd(), "src/design-system/tokens");
const DECLARATION = /^\s*(--[a-z0-9-]+)\s*:\s*([^;]+);/gm;

/**
 * Reads the tokens straight from the CSS files, so this documentation can
 * never drift from what the app really uses.
 */
export async function readTokens(file: "primitives" | "semantic" | "components"): Promise<Token[]> {
  "use cache";
  // The files only change with a deploy, so the result never needs refreshing.
  cacheLife("max");
  const css = await readFile(path.join(TOKENS_DIR, `${file}.css`), "utf8");
  return Array.from(css.matchAll(DECLARATION), ([, name, value]) => ({
    name,
    value: value.replace(/\s+/g, " ").trim(),
  }));
}

export function byPrefix(tokens: Token[], prefix: string): Token[] {
  return tokens.filter((token) => token.name.startsWith(prefix));
}
