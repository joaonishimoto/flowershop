"use client";

import {
  ArrowDown,
  ArrowUp,
  CalendarPlus,
  Copy,
  ExternalLink,
  Eye,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import { useImperativeHandle, useState } from "react";

import type { Product } from "@/data/schemas/product";
import {
  emptyShowcaseSet,
  type Showcase,
  type ShowcaseSelection,
  type ShowcaseSet,
} from "@/data/schemas/showcase";
import { Badge } from "@/design-system/components/badge";
import { Button } from "@/design-system/components/button";
import { Chip } from "@/design-system/components/chip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/design-system/components/dropdown-menu";
import { ItemPhoto } from "@/design-system/components/item-photo";
import { dismissToasts, toast } from "@/design-system/components/toast";
import { cn } from "@/lib/cn";
import { upcomingCommemorativeDates } from "@/lib/commemorative-dates";
import { formatCount, formatDayMonth } from "@/lib/format";
import { routes } from "@/lib/routes";
import {
  liveShowcase,
  periodLabel,
  SHOWCASE_PREVIEW_PARAM,
  showcaseForDate,
  showcaseState,
  type ShowcaseState,
} from "@/lib/showcases";

import { useDashboard } from "./dashboard-provider";
import { useDashboardStore } from "./dashboard-store";
import { ShowcaseForm, type ShowcaseTarget } from "./showcase-form";
import { PreviewDock } from "./storefront-preview";
import type { TabHandleProps } from "./tab-handle";

const stateBadge: Record<ShowcaseState, { label: string; tone: "success" | "info" | "neutral" }> = {
  live: { label: "No ar", tone: "success" },
  scheduled: { label: "Agendada", tone: "info" },
  ended: { label: "Encerrada", tone: "neutral" },
  off: { label: "Desligada", tone: "neutral" },
};

/** "Todos os produtos · 3 em destaque", or "8 produtos". */
function productsLine(selection: ShowcaseSelection, products: Product[]): string {
  const count = selection.productIds.filter((id) =>
    products.some((product) => product.id === id),
  ).length;
  if (selection.scope === "picked") return formatCount(count, "produto", "produtos");
  return count > 0 ? `Todos os produtos · ${count} em destaque` : "Todos os produtos";
}

function whenLine(showcase: Showcase): string | null {
  if (showcase.schedule === "dates") return periodLabel(showcase);
  return showcase.schedule === "on" ? "Até desligar" : null;
}

/** The photo that stands for a showcase: its cover, else its first product. */
function thumbOf(showcase: ShowcaseSelection & { cover?: Showcase["cover"] }, products: Product[]) {
  if (showcase.cover) return showcase.cover;
  const first = showcase.productIds
    .map((id) => products.find((product) => product.id === id))
    .find((product) => product?.image);
  return first?.image ?? products.find((product) => product.image)?.image;
}

type RowProps = {
  title: string;
  meta: string;
  image?: { src: string; alt: string };
  badge: { label: string; tone: "success" | "info" | "neutral" };
  onOpen: () => void;
  trailing: React.ReactNode;
};

/** One line of the list: the whole line opens the showcase, the buttons on the right act on it. */
function Row({ title, meta, image, badge, onOpen, trailing }: RowProps) {
  return (
    <li className="flex items-center gap-3 px-3 py-2.5 transition-colors duration-fast hover:bg-surface-sunken sm:px-4">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Editar ${title}`}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-md text-left focus-ring"
      >
        <ItemPhoto image={image} size="sm" />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex min-w-0 items-center gap-2">
            <span className="truncate font-semibold">{title}</span>
            <Badge tone={badge.tone}>{badge.label}</Badge>
          </span>
          <span className="truncate text-body-sm text-text-muted">{meta}</span>
        </span>
      </button>
      <div className="flex shrink-0 items-center gap-0.5">{trailing}</div>
    </li>
  );
}

const iconButton = "w-(--c-control-height-sm) px-0";

/**
 * The storefront's showcases: the everyday one and the themed ones, which take
 * its place while they are on. The list order is the priority between them.
 */
export function ShowcasesTab({ ref }: TabHandleProps) {
  const { store, products, today } = useDashboard();
  const set = useDashboardStore((state) => state.showcaseEdits[store.id]) ?? emptyShowcaseSet;
  const saveShowcases = useDashboardStore((state) => state.saveShowcases);
  const [target, setTarget] = useState<ShowcaseTarget | null>(null);
  // The preview beside the list shows what is live, or the showcase picked with the eye.
  const [previewId, setPreviewId] = useState<string | null>(null);

  const save = (next: ShowcaseSet) => saveShowcases(store.id, next);
  const withUndo = (message: string, before: ShowcaseSet) =>
    toast(
      message,
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          save(before);
          dismissToasts();
        }}
      >
        Desfazer
      </Button>,
    );

  const live = today ? liveShowcase(set, today) : null;
  const upcoming = today
    ? upcomingCommemorativeDates(today, 4).filter(
        (date) => !set.themed.some((item) => item.name === date.name),
      )
    : [];
  const newId = () => `vitrine-${crypto.randomUUID().slice(0, 8)}`;

  const blank = (): Showcase => ({
    id: newId(),
    name: "",
    scope: "picked",
    productIds: [],
    schedule: "dates",
    startsOn: today,
  });

  useImperativeHandle(ref, () => ({
    create: () => setTarget({ kind: "themed", isNew: true, showcase: blank() }),
  }));

  const onSave = (saved: ShowcaseTarget) => {
    if (saved.kind === "main") {
      save({ ...set, main: saved.selection });
      toast("Vitrine de sempre salva");
    } else {
      const exists = set.themed.some((item) => item.id === saved.showcase.id);
      save({
        ...set,
        themed: exists
          ? set.themed.map((item) => (item.id === saved.showcase.id ? saved.showcase : item))
          : [...set.themed, saved.showcase],
      });
      const state = today ? showcaseState(saved.showcase, today) : "off";
      toast(
        state === "live"
          ? `${saved.showcase.name} está no ar`
          : state === "scheduled"
            ? `${saved.showcase.name} agendada para ${formatDayMonth(saved.showcase.startsOn ?? today)}`
            : `${saved.showcase.name} salva`,
      );
    }
    setTarget(null);
  };

  const move = (index: number, step: -1 | 1) => {
    const themed = [...set.themed];
    [themed[index], themed[index + step]] = [themed[index + step], themed[index]];
    save({ ...set, themed });
  };

  const duplicate = (showcase: Showcase) =>
    setTarget({
      kind: "themed",
      isNew: true,
      showcase: { ...showcase, id: newId(), name: `${showcase.name} (cópia)`, schedule: "off" },
    });

  const remove = (showcase: Showcase) => {
    save({ ...set, themed: set.themed.filter((item) => item.id !== showcase.id) });
    withUndo(`${showcase.name} excluída`, set);
  };

  const previewHref = (id?: string) =>
    id
      ? `${routes.storefront(store.slug)}?${SHOWCASE_PREVIEW_PARAM}=${id}#catalogo`
      : `${routes.storefront(store.slug)}#catalogo`;

  const previewing = set.themed.find((item) => item.id === previewId);
  const eye = (id: string | null, name: string) => (
    <Button
      variant="ghost"
      size="sm"
      className={cn(iconButton, "hidden xl:inline-flex", previewId === id && "text-brand-text")}
      aria-label={`Mostrar ${name} na prévia`}
      aria-pressed={previewId === id}
      title="Mostrar na prévia"
      onClick={() => setPreviewId(id)}
    >
      <Eye aria-hidden />
    </Button>
  );

  return (
    <PreviewDock
      slug={store.slug}
      hash="catalogo"
      query={previewing ? `${SHOWCASE_PREVIEW_PARAM}=${previewing.id}` : undefined}
    >
      <div className="flex flex-col gap-4">
        <p className="max-w-prose text-body-sm text-text-muted">
          A vitrine é o que aparece no catálogo da loja. Crie vitrines para datas e campanhas:
          enquanto uma estiver no ar, ela entra no lugar da de sempre. Se duas estiverem no ar, vale
          a de cima.
        </p>

        <ul
          aria-label="Vitrines"
          className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface"
        >
          <Row
            title="Vitrine de sempre"
            meta={productsLine(set.main, products)}
            image={thumbOf(set.main, products)}
            badge={live ? { label: "Em espera", tone: "neutral" } : stateBadge.live}
            onOpen={() => setTarget({ kind: "main", selection: set.main })}
            trailing={
              <>
                {eye(null, "a vitrine no ar")}
                <a
                  href={previewHref()}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Ver a vitrine de sempre na loja"
                  title="Ver na loja"
                  className="flex size-(--c-control-height-sm) items-center justify-center rounded-md text-text-muted focus-ring hover:bg-surface hover:text-text"
                >
                  <ExternalLink className="size-4" aria-hidden />
                </a>
              </>
            }
          />
          {set.themed.map((showcase, index) => {
            const state = today ? showcaseState(showcase, today) : "off";
            // Another themed showcase above it wins while both are on.
            const waiting = state === "live" && live?.id !== showcase.id;
            const when = whenLine(showcase);
            return (
              <Row
                key={showcase.id}
                title={showcase.name}
                meta={[productsLine(showcase, products), when].filter(Boolean).join(" · ")}
                image={thumbOf(showcase, products)}
                badge={waiting ? { label: "Na fila", tone: "neutral" } : stateBadge[state]}
                onOpen={() => setTarget({ kind: "themed", isNew: false, showcase })}
                trailing={
                  <>
                    {eye(showcase.id, showcase.name)}
                    <Button
                      variant="ghost"
                      size="sm"
                      className={iconButton}
                      aria-label={`Subir ${showcase.name}`}
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                    >
                      <ArrowUp aria-hidden />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={iconButton}
                      aria-label={`Descer ${showcase.name}`}
                      disabled={index === set.themed.length - 1}
                      onClick={() => move(index, 1)}
                    >
                      <ArrowDown aria-hidden />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className={iconButton}
                          aria-label={`Mais ações de ${showcase.name}`}
                        >
                          <MoreHorizontal aria-hidden />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onSelect={() => setTarget({ kind: "themed", isNew: false, showcase })}
                        >
                          <Pencil aria-hidden />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <a href={previewHref(showcase.id)} target="_blank" rel="noreferrer">
                            <ExternalLink aria-hidden />
                            Ver na loja
                          </a>
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => duplicate(showcase)}>
                          <Copy aria-hidden />
                          Duplicar
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem tone="danger" onSelect={() => remove(showcase)}>
                          <Trash2 aria-hidden />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </>
                }
              />
            );
          })}
        </ul>

        {upcoming.length > 0 ? (
          <section aria-labelledby="datas-chegando" className="flex flex-col gap-2">
            <h3 id="datas-chegando" className="text-body-sm font-semibold text-text-muted">
              Datas chegando
            </h3>
            <div className="flex flex-wrap gap-2">
              {upcoming.map((date) => (
                <Chip
                  key={date.name}
                  pressed={false}
                  onClick={() =>
                    setTarget({
                      kind: "themed",
                      isNew: true,
                      showcase: showcaseForDate(date, today, newId()),
                    })
                  }
                  className="gap-2"
                >
                  <CalendarPlus className="size-4" aria-hidden />
                  {date.name}
                  <span className="opacity-70">{formatDayMonth(date.date)}</span>
                </Chip>
              ))}
            </div>
            <p className="text-caption text-text-muted">
              Toque numa data para criar a vitrine dela, já agendada para duas semanas antes.
            </p>
          </section>
        ) : null}

        <ShowcaseForm
          target={target}
          products={products}
          onSave={onSave}
          onDone={() => setTarget(null)}
        />
      </div>
    </PreviewDock>
  );
}
