"use client";

import { Fragment, type ReactNode } from "react";

import Link from "next/link";

import type { AfterSection, OptionalSection } from "./page-sections";
import { usePageSections } from "./site-store";
import { useStorefront } from "./storefront-provider";

/** Shows a fold, or something that leads to it, only while the shop keeps it on. */
export function Fold({ id, children }: { id: OptionalSection; children: ReactNode }) {
  const { storeId } = useStorefront();
  const { hidden } = usePageSections(storeId);
  return hidden.includes(id) ? null : children;
}

/** The folds after the catalogue, in the shop's order, without the ones it switched off. */
export function FoldsAfter({ folds }: { folds: Record<AfterSection, ReactNode> }) {
  const { storeId } = useStorefront();
  const { hidden, order } = usePageSections(storeId);
  return order
    .filter((id) => !hidden.includes(id))
    .map((id) => <Fragment key={id}>{folds[id]}</Fragment>);
}

/** A link to a fold that goes away when the shop switches the fold off. */
export function FoldLink({
  id,
  href,
  className,
  children,
}: {
  id: OptionalSection;
  href: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Fold id={id}>
      <Link href={href} className={className}>
        {children}
      </Link>
    </Fold>
  );
}
