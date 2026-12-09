import type { ReactNode } from "react";

import type { Token } from "./read-tokens";

export function Section({
  id,
  title,
  lead,
  children,
}: {
  id: string;
  title: string;
  lead: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-28 flex-col gap-6">
      <div className="flex max-w-prose flex-col gap-1">
        <h2 id={`${id}-title`} className="font-heading text-title font-semibold">
          {title}
        </h2>
        <p className="text-text-muted">{lead}</p>
      </div>
      {children}
    </section>
  );
}

export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-subheading font-semibold">{title}</h3>
      {children}
    </div>
  );
}

function TokenName({ children }: { children: ReactNode }) {
  return <code className="font-mono text-body-sm break-all">{children}</code>;
}

export function Swatch({ token }: { token: Token }) {
  return (
    <figure className="flex flex-col overflow-hidden rounded-md border border-border bg-surface">
      <div
        className="h-(--c-swatch-height) border-b border-border"
        style={{ backgroundColor: `var(${token.name})` }}
      />
      <figcaption className="flex flex-col gap-0.5 p-3">
        <TokenName>{token.name}</TokenName>
        <span className="truncate font-mono text-caption text-text-muted" title={token.value}>
          {token.value}
        </span>
      </figcaption>
    </figure>
  );
}

export function SwatchGrid({ tokens }: { tokens: Token[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
      {tokens.map((token) => (
        <Swatch key={token.name} token={token} />
      ))}
    </div>
  );
}

/** A compact strip for a primitive colour ramp. */
export function Ramp({ tokens }: { tokens: Token[] }) {
  return (
    <ul className="flex overflow-hidden rounded-md border border-border">
      {tokens.map((token) => (
        <li key={token.name} className="min-w-0 flex-1" title={`${token.name}: ${token.value}`}>
          <div className="h-10" style={{ backgroundColor: `var(${token.name})` }} />
          <span className="block truncate bg-surface px-1 py-1 text-center font-mono text-caption text-text-muted">
            {token.name.split("-").at(-1)}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function TokenTable({ tokens }: { tokens: Token[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-surface">
      <table className="w-full text-left text-body-sm">
        <thead className="border-b border-border text-text-muted">
          <tr>
            <th scope="col" className="px-4 py-2 font-semibold">
              Token
            </th>
            <th scope="col" className="px-4 py-2 font-semibold">
              Valor
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {tokens.map((token) => (
            <tr key={token.name}>
              <td className="px-4 py-2 whitespace-nowrap">
                <TokenName>{token.name}</TokenName>
              </td>
              <td className="px-4 py-2 font-mono text-text-muted">{token.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Row of links to the sections of a documentation page. */
export function SectionNav({ sections }: { sections: readonly { id: string; label: string }[] }) {
  return (
    <nav aria-label="Seções" className="-mx-1 scrollbar-none flex gap-1 overflow-x-auto px-1 py-1">
      {sections.map((section) => (
        <a
          key={section.id}
          href={`#${section.id}`}
          className="rounded-pill border border-border px-3 py-1 text-body-sm whitespace-nowrap text-text-muted focus-ring transition-colors duration-fast hover:bg-surface-sunken hover:text-text"
        >
          {section.label}
        </a>
      ))}
    </nav>
  );
}

/** Frame around a live component example. */
export function Demo({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-col">
        <h3 className="text-subheading font-semibold">{title}</h3>
        {note ? <p className="text-body-sm text-text-muted">{note}</p> : null}
      </div>
      <div className="min-w-0 rounded-lg border border-border bg-surface p-4 sm:p-6">
        {children}
      </div>
    </div>
  );
}
