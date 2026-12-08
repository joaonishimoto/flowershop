import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.join(import.meta.dirname, "..");

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return files(full);
    return /\.tsx$/.test(entry.name) && !/\.test\./.test(entry.name) ? [full] : [];
  });

/** The base controls themselves and the usage line in a comment. */
const skipped = [
  "design-system/components/input.tsx",
  "design-system/components/field.tsx",
  "design-system/components/money-input.tsx",
];
/** Inputs with no text to hint at. */
const noText = /type="(checkbox|radio|file|hidden|color|range|date|time)"/;

/** Every text field opening tag in a file, braces balanced so arrow functions do not end it. */
function fieldTags(source: string): string[] {
  const tags: string[] = [];
  for (const match of source.matchAll(/<(Input|Textarea|input|textarea)\b/g)) {
    let depth = 0;
    let end = match.index + match[0].length;
    for (; end < source.length; end++) {
      const char = source[end];
      if (char === "{") depth++;
      else if (char === "}") depth--;
      else if (char === ">" && depth === 0 && source[end - 1] !== "=") break;
    }
    tags.push(source.slice(match.index, end + 1));
  }
  return tags;
}

describe("text fields", () => {
  it("always carry a placeholder", () => {
    const missing = files(root)
      .filter((file) => !skipped.some((name) => file.endsWith(name)))
      .flatMap((file) =>
        fieldTags(readFileSync(file, "utf8"))
          .filter((tag) => !noText.test(tag) && !tag.includes("placeholder"))
          .map((tag) => `${path.relative(root, file)}: ${tag.replace(/\s+/g, " ").slice(0, 80)}`),
      );
    expect(missing).toEqual([]);
  });
});
