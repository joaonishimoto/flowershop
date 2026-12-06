import { RuleTester } from "eslint";
import { test } from "node:test";

import rule from "./no-hardcoded-design-values.mjs";

const tester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});

test("no-hardcoded-design-values", () => {
  tester.run("no-hardcoded-design-values", rule, {
    valid: [
      `<div className="bg-surface p-4 text-text-muted rounded-md" />`,
      `<div className="h-(--c-control-height-md) rounded-(--c-button-radius)" />`,
      `<div className="grid-cols-[1fr_auto] data-[state=open]:bg-surface" />`,
      `<div className="duration-fast z-sticky w-1/2 py-2.5" />`,
      `<a href="#cores">Cores</a>`,
      `<img sizes="(max-width: 768px) 100vw, 50vw" />`,
      `<div style={{ backgroundColor: "var(--s-color-brand)", opacity: 0.5 }} />`,
      `const id = "#1042";`,
      `const price = "R$ 189,00";`,
      `<Section lead="Uma única unidade de 4px" />`,
      { code: `const v = "var(--p-neutral-50)";`, options: [{ allowPrimitives: true }] },
    ],
    invalid: [
      { code: `<div style={{ color: "#fff" }} />`, errors: [{ messageId: "color" }] },
      { code: `const c = "#b4234a";`, errors: [{ messageId: "color" }] },
      { code: `const c = "rgb(0 0 0 / 0.5)";`, errors: [{ messageId: "color" }] },
      { code: `<div className="bg-[#fff]" />`, errors: [{ messageId: "color" }] },
      { code: `<div className="p-[13px]" />`, errors: [{ messageId: "size" }] },
      { code: `const x = cva("h-[2.5rem]");`, errors: [{ messageId: "size" }] },
      { code: `const row = { className: "gap-[3px]" };`, errors: [{ messageId: "size" }] },
      { code: `<div className="w-[37%]" />`, errors: [{ messageId: "arbitrary" }] },
      { code: `<div style={{ padding: "12px" }} />`, errors: [{ messageId: "size" }] },
      { code: `<div style={{ padding: 12 }} />`, errors: [{ messageId: "inlineNumber" }] },
      { code: `<div className="duration-150" />`, errors: [{ messageId: "numericUtility" }] },
      { code: `<div className="hover:z-50" />`, errors: [{ messageId: "numericUtility" }] },
      { code: `<div className="bg-(--p-neutral-50)" />`, errors: [{ messageId: "primitive" }] },
      { code: "const v = `var(--theme-brand)`;", errors: [{ messageId: "primitive" }] },
    ],
  });
});
