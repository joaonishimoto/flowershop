"use client";

import { Ellipsis, Menu, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

import { CountBadge } from "@/design-system/components/badge";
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
  /** Title of the group this item belongs to. Items with the same title sit together. */
  section?: string;
};

type NavGroup = { title?: string; items: NavItem[] };

/** Groups neighbouring items that share a section, keeping the order they came in. */
export function groupNavItems(items: NavItem[]): NavGroup[] {
  const groups: NavGroup[] = [];
  for (const item of items) {
    const last = groups.at(-1);
    if (last && last.title === item.section) last.items.push(item);
    else groups.push({ title: item.section, items: [item] });
  }
  return groups;
}

const navLinkClassName =
  "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-body-sm focus-ring transition-colors duration-fast";
const idleClassName = "text-text-muted hover:bg-surface-sunken hover:text-text";

type NavProps = { label: string; items: NavItem[]; footer?: ReactNode; onNavigate?: () => void };

/** Side navigation: links in order, split into titled sections when the items name one. */
export function Nav({ label, items, footer, onNavigate }: NavProps) {
  const pathname = usePathname();

  return (
    <nav aria-label={label} className="flex flex-1 flex-col gap-(--c-nav-section-gap)">
      {groupNavItems(items).map((group) => (
        <div
          key={group.title ?? group.items[0].href}
          role={group.title ? "group" : undefined}
          aria-label={group.title}
          className="flex flex-col gap-0.5"
        >
          {group.title ? (
            <p aria-hidden className="px-2.5 pb-1 text-caption font-medium text-text-muted">
              {group.title}
            </p>
          ) : null}
          {group.items.map((item) => {
            const active = isActive(item, pathname);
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
                  <span className="ml-auto flex">
                    <CountBadge value={item.count.value} label={item.count.label} />
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      ))}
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

const isActive = (item: NavItem, pathname: string) =>
  item.exact ? pathname === item.href : pathname.startsWith(item.href);

const barItemClassName =
  "relative flex h-(--c-mobile-bar-height) min-w-0 flex-col items-center justify-center gap-1 text-caption focus-ring transition-colors duration-fast";

type MobileBarProps = { label: string; items: NavItem[]; more: ReactNode; moreActive: boolean };

/** The phone's navigation: the screens used all day, one thumb away, and the rest under "Mais". */
function MobileBar({ label, items, more, moreActive }: MobileBarProps) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <nav
      aria-label={label}
      className="fixed inset-x-0 bottom-0 z-sticky grid auto-cols-fr grid-flow-col border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {items.map((item) => {
        const active = isActive(item, pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              barItemClassName,
              active ? "font-semibold text-brand-text" : "text-text-muted",
            )}
          >
            <span className="relative">
              <item.icon className="size-5" aria-hidden />
              {item.count && item.count.value > 0 ? (
                <span className="absolute -top-2 left-3 flex">
                  <CountBadge value={item.count.value} label={item.count.label} />
                </span>
              ) : null}
            </span>
            <span className="max-w-full truncate px-1">{item.label}</span>
          </Link>
        );
      })}
      <Dialog open={moreOpen} onOpenChange={setMoreOpen}>
        <DialogTrigger
          className={cn(
            barItemClassName,
            moreActive ? "font-semibold text-brand-text" : "text-text-muted",
          )}
        >
          <Ellipsis className="size-5" aria-hidden />
          Mais
        </DialogTrigger>
        <SheetContent title="Mais">
          <div onClick={() => setMoreOpen(false)} className="flex flex-1 flex-col">
            {more}
          </div>
        </SheetContent>
      </Dialog>
    </nav>
  );
}

type AppShellProps = {
  /** Name of the navigation, for screen readers. */
  navLabel: string;
  /** What sits above the navigation: who or what this area belongs to. */
  identity: ReactNode;
  items: NavItem[];
  navFooter?: ReactNode;
  /**
   * Addresses that stay on a bar at the bottom of the phone, at most four.
   * The other items go under "Mais". Without it, the phone gets a menu button.
   */
  mobileBar?: string[];
  /**
   * A bar fixed at the top of the page, such as search on the left and the
   * account's buttons on the right. `compact` is the phone's version, beside
   * the identity. Without it, the theme switch stays in the side menu.
   */
  topBar?: (compact: boolean) => ReactNode;
  children: ReactNode;
};

/** Frame of the internal areas: side navigation on wide screens, a drawer on phones. */
export function AppShell({
  navLabel,
  identity,
  items,
  navFooter,
  mobileBar,
  topBar,
  children,
}: AppShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const onBar = mobileBar ? items.filter((item) => mobileBar.includes(item.href)) : [];
  const underMore = mobileBar ? items.filter((item) => !mobileBar.includes(item.href)) : [];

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
        {topBar ? null : <ModeToggle />}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-sticky flex h-(--c-topbar-height) items-center gap-1 border-b border-border bg-surface px-2 lg:hidden">
          {mobileBar ? null : (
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
          )}
          <div className="min-w-0 flex-1">{identity}</div>
          {topBar ? topBar(true) : <ModeToggle compact />}
        </header>
        {topBar ? (
          <header className="sticky top-0 z-sticky hidden h-(--c-topbar-height) items-center gap-3 border-b border-border bg-surface px-4 lg:flex lg:px-8">
            {topBar(false)}
          </header>
        ) : null}
        <main
          id="conteudo"
          className={cn("flex-1", mobileBar && "pb-(--c-mobile-bar-height) lg:pb-0")}
        >
          {children}
        </main>
        {mobileBar ? (
          <MobileBar
            label={navLabel}
            items={onBar}
            moreActive={underMore.some((item) => isActive(item, pathname))}
            more={<Nav label={`${navLabel}: mais`} items={underMore} footer={navFooter} />}
          />
        ) : null}
      </div>
    </div>
  );
}
