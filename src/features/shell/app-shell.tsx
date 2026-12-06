"use client";

import { Menu, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

import { Button } from "@/design-system/components/button";
import { Dialog, DialogTrigger, SheetContent } from "@/design-system/components/dialog";
import { ModeToggle } from "@/design-system/components/mode-toggle";
import { cn } from "@/lib/cn";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Matches only the exact address, for the first page of an area. */
  exact?: boolean;
  /** A small count beside the label, with the words a screen reader adds to it. */
  count?: { value: number; label: string };
};

const navLinkClassName =
  "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-body-sm focus-ring transition-colors duration-fast";
const idleClassName = "text-text-muted hover:bg-surface-sunken hover:text-text";

type NavProps = { label: string; items: NavItem[]; footer?: ReactNode; onNavigate?: () => void };

function Nav({ label, items, footer, onNavigate }: NavProps) {
  const pathname = usePathname();

  return (
    <nav aria-label={label} className="flex flex-1 flex-col gap-0.5">
      {items.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              navLinkClassName,
              active ? "bg-brand-subtle font-semibold text-brand-text" : idleClassName,
            )}
          >
            <item.icon className="size-4 shrink-0" aria-hidden />
            {item.label}
            {item.count && item.count.value > 0 ? (
              <span className="ml-auto rounded-full bg-accent px-1.5 text-caption font-semibold text-on-accent tabular-nums">
                {item.count.value}
                <span className="sr-only"> {item.count.label}</span>
              </span>
            ) : null}
          </Link>
        );
      })}
      {footer ? <div className="mt-auto flex flex-col gap-0.5">{footer}</div> : null}
    </nav>
  );
}

/** A secondary link at the bottom of the navigation, such as "see the storefront". */
export function NavFooterLink({
  href,
  icon: Icon,
  external,
  children,
}: {
  href: string;
  icon: LucideIcon;
  external?: boolean;
  children: ReactNode;
}) {
  const content = (
    <>
      <Icon className="size-4 shrink-0" aria-hidden />
      {children}
    </>
  );
  return external ? (
    <a href={href} target="_blank" rel="noreferrer" className={cn(navLinkClassName, idleClassName)}>
      {content}
    </a>
  ) : (
    <Link href={href} className={cn(navLinkClassName, idleClassName)}>
      {content}
    </Link>
  );
}

type AppShellProps = {
  /** Name of the navigation, for screen readers. */
  navLabel: string;
  /** What sits above the navigation: who or what this area belongs to. */
  identity: ReactNode;
  items: NavItem[];
  navFooter?: ReactNode;
  children: ReactNode;
};

/** Frame of the internal areas: side navigation on wide screens, a drawer on phones. */
export function AppShell({ navLabel, identity, items, navFooter, children }: AppShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-dvh">
      <a
        href="#conteudo"
        className="sr-only focus-ring focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-toast focus:rounded-md focus:bg-surface focus:px-4 focus:py-2"
      >
        Pular para o conteúdo
      </a>
      <aside className="sticky top-0 hidden h-dvh w-(--c-sidebar-width) shrink-0 flex-col gap-3 border-r border-border bg-surface p-3 lg:flex">
        {identity}
        <Nav label={navLabel} items={items} footer={navFooter} />
        <ModeToggle />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-sticky flex items-center gap-1 border-b border-border bg-surface px-2 py-1.5 lg:hidden">
          <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                className="w-(--c-control-height-md) px-0"
                aria-label="Abrir o menu"
              >
                <Menu aria-hidden />
              </Button>
            </DialogTrigger>
            <SheetContent title="Menu">
              <Nav
                label={navLabel}
                items={items}
                footer={navFooter}
                onNavigate={() => setMenuOpen(false)}
              />
            </SheetContent>
          </Dialog>
          <div className="min-w-0 flex-1">{identity}</div>
          <ModeToggle compact />
        </header>
        <main id="conteudo" className="flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
