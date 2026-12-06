/**
 * Blocks design values written by hand outside the token files.
 *
 * Components must style themselves with semantic (--s-*) or component (--c-*)
 * tokens, through the Tailwind utilities generated from them. This rule
 * reports anything that bypasses that: raw colours, raw sizes, Tailwind
 * arbitrary values, numeric motion/layer utilities and direct use of
 * primitive (--p-*) or theme-input (--theme-*) variables.
 */

const CHECKS = [
  {
    id: "color",
    // #fff, #ffff, #ffffff, #ffffffff (not URL fragments such as "#secao")
    pattern: /(?:^|[\s"'(:,[])#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})(?![\w-])/i,
  },
  { id: "color", pattern: /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/i },
  // Raw sizes are only checked where styling is written (see isStylingContext),
  // so prose such as "unidade de 4px" is left alone.
  { id: "size", stylingOnly: true, pattern: /(?:^|[^\w.-])-?\d*\.?\d+(?:px|rem|em)\b/ },
  {
    id: "arbitrary",
    // Tailwind arbitrary value holding a raw number, unit or colour: p-[13px], bg-[#fff]
    pattern: /[a-z]-\[(?!var\()[^\]]*(?:#|\d(?:px|rem|em|%|vh|vw|ms|s)?\b)[^\]]*\](?![:/])/,
  },
  {
    id: "numericUtility",
    // Motion and layers have named utilities: duration-fast, z-modal
    pattern: /(?:^|[\s:])(?:duration|delay|z)-\d+\b/,
  },
];

const PRIMITIVE = /--(?:p|theme)-[a-z0-9-]+/;

/** JSX attributes whose value is not styling, even if it holds a size. */
const IGNORED_ATTRIBUTES = new Set(["sizes", "media", "d", "viewBox", "points", "href", "src"]);

/** Inline style keys where a bare number is not a design value. */
const UNITLESS_STYLE_KEYS = new Set(["flex", "flexGrow", "flexShrink", "order", "opacity"]);

const STYLING_ATTRIBUTES = new Set(["className", "class", "style"]);
const STYLING_FUNCTIONS = new Set(["cn", "cva", "clsx", "twMerge"]);

/** True when the string is a class list or an inline style value. */
function isStylingContext(node) {
  for (let current = node.parent; current; current = current.parent) {
    if (current.type === "JSXAttribute") return STYLING_ATTRIBUTES.has(current.name.name);
    if (current.type === "Property" && current.key.type === "Identifier") {
      if (STYLING_ATTRIBUTES.has(current.key.name)) return true;
    }
    if (current.type === "CallExpression" && current.callee.type === "Identifier") {
      if (STYLING_FUNCTIONS.has(current.callee.name)) return true;
    }
  }
  return false;
}

/** "#1042" is far more likely an order number than a colour with alpha. */
function looksLikeReference(value) {
  return /^#\d{4,5}$/.test(value);
}

function isInsideIgnoredAttribute(node) {
  for (let current = node.parent; current; current = current.parent) {
    if (current.type === "JSXAttribute") {
      return IGNORED_ATTRIBUTES.has(current.name.name);
    }
    if (current.type === "ImportDeclaration" || current.type === "ExportAllDeclaration") {
      return true;
    }
  }
  return false;
}

/** @type {import("eslint").Rule.RuleModule} */
const rule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow colours, sizes and other design values written outside the tokens",
    },
    schema: [
      {
        type: "object",
        properties: { allowPrimitives: { type: "boolean" } },
        additionalProperties: false,
      },
    ],
    messages: {
      color:
        "Cor escrita à mão ({{value}}). Use um token semântico, como bg-surface ou text-brand.",
      size: "Medida escrita à mão ({{value}}). Use a escala de espaçamento ou um token --c-*.",
      arbitrary:
        "Valor arbitrário do Tailwind ({{value}}). Use uma classe da escala ou um token: h-(--c-control-height-md).",
      numericUtility:
        "Classe numérica ({{value}}). Use a versão nomeada: duration-fast, duration-base, z-sticky, z-modal.",
      primitive:
        "Token primitivo ou de tema ({{value}}) fora do design system. Componentes usam apenas --s-* e --c-*.",
      inlineNumber: "Número solto no style ({{value}}). Use uma classe da escala ou um token.",
    },
  },

  create(context) {
    const { allowPrimitives = false } = context.options[0] ?? {};

    function check(node, text) {
      if (typeof text !== "string" || text.length < 2) return;
      if (isInsideIgnoredAttribute(node)) return;

      for (const { id, pattern, stylingOnly } of CHECKS) {
        const match = pattern.exec(text);
        if (!match) continue;
        if (stylingOnly && !isStylingContext(node)) continue;
        if (id === "color" && looksLikeReference(match[0].trim())) continue;
        {
          context.report({ node, messageId: id, data: { value: match[0].trim() } });
          return;
        }
      }

      if (!allowPrimitives) {
        const match = PRIMITIVE.exec(text);
        if (match) context.report({ node, messageId: "primitive", data: { value: match[0] } });
      }
    }

    return {
      Literal(node) {
        check(node, node.value);
      },
      TemplateElement(node) {
        check(node, node.value.cooked);
      },
      // style={{ padding: 12 }}
      "JSXAttribute[name.name='style'] Property > Literal"(node) {
        if (typeof node.value !== "number" || node.value === 0) return;
        const key = node.parent.key;
        const name = key.type === "Identifier" ? key.name : String(key.value);
        if (UNITLESS_STYLE_KEYS.has(name)) return;
        context.report({ node, messageId: "inlineNumber", data: { value: String(node.value) } });
      },
    };
  },
};

export default rule;
