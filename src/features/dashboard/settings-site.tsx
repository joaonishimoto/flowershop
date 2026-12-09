"use client";

import { ExternalLink, ImagePlus } from "lucide-react";
import Image from "next/image";
import { RadioGroup } from "radix-ui";
import { useEffect, useRef, useState } from "react";

import type { Store } from "@/data/schemas/store";
import type { HeroSlide } from "@/data/schemas/storefront";
import { getStorefrontContent } from "@/data/storefront";
import { Button, buttonVariants } from "@/design-system/components/button";
import { dismissToasts, toast } from "@/design-system/components/toast";
import {
  PREVIEW_PARAM,
  siteOptions,
  siteSectionLabel,
  siteSections,
  variantOf,
  type SiteOption,
  type SiteSection,
} from "@/features/storefront/site-options";
import type { OptionalSection } from "@/features/storefront/page-sections";
import {
  heroImageWasKept,
  useHeroImages,
  usePageSections,
  useSiteStore,
} from "@/features/storefront/site-store";
import { BANNER_SIDE, readPhoto } from "@/lib/read-photo";
import { routes } from "@/lib/routes";

import { CatalogLookForm, PageFoldsForm, SettingsBlock } from "./settings-catalog";

/** The fold each look belongs to, when the shop can switch that fold off. */
const foldOf: Partial<Record<SiteSection, OptionalSection>> = {
  categories: "categories",
  howItWorks: "howItWorks",
  reviews: "reviews",
  faq: "faq",
};

/** What each section is, for a shop owner who never heard the word "section". */
const sectionHint: Record<SiteSection, string> = {
  hero: "A primeira coisa que o cliente vê ao abrir a vitrine.",
  categories: "Os atalhos para cada tipo de produto, logo abaixo do banner.",
  howItWorks: "A explicação do pedido em passos.",
  reviews: "O que os clientes dizem da loja.",
  faq: "As perguntas mais comuns, no fim da página.",
};

function SectionChoice({ store, section }: { store: Store; section: SiteSection }) {
  const chosen = useSiteStore((state) => state.edits[store.id]?.variants[section]);
  const current = variantOf(section, chosen);
  const options: readonly SiteOption[] = siteOptions[section];

  const choose = (id: string) => {
    const next = variantOf(section, id);
    if (next === current) return;
    const { setVariant } = useSiteStore.getState();
    setVariant(store.id, section, next);
    toast(
      `${siteSectionLabel[section]}: ${options.find((option) => option.id === next)?.name}`,
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          setVariant(store.id, section, current);
          dismissToasts();
        }}
      >
        Desfazer
      </Button>,
    );
  };

  return (
    <section className="flex flex-col gap-3 border-t border-border pt-5 first:border-t-0 first:pt-0">
      <div>
        <h3 id={`dobra-${section}`} className="font-semibold">
          {siteSectionLabel[section]}
        </h3>
        <p className="text-body-sm text-text-muted">{sectionHint[section]}</p>
      </div>
      <RadioGroup.Root
        aria-labelledby={`dobra-${section}`}
        value={current}
        onValueChange={choose}
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
      >
        {options.map((option) => (
          <div key={option.id} className="flex min-w-0 flex-col gap-1.5">
            <RadioGroup.Item
              value={option.id}
              className="group flex flex-1 flex-col overflow-hidden rounded-lg border border-border bg-surface text-left focus-ring transition-colors duration-fast hover:border-border-strong data-[state=checked]:border-brand data-[state=checked]:ring-2 data-[state=checked]:ring-brand"
            >
              <span className="relative block aspect-video w-full overflow-hidden border-b border-border bg-surface-sunken">
                <Image
                  src={`/vitrine-opcoes/${section}-${option.id}.webp`}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 100vw, 360px"
                  className="object-cover object-top transition-[scale] duration-slower ease-soft group-hover:scale-105"
                />
              </span>
              <span className="flex flex-col gap-0.5 p-3">
                <span className="flex items-center justify-between gap-2 font-semibold">
                  {option.name}
                  <span className="hidden shrink-0 rounded-full bg-brand px-2 py-0.5 text-caption text-on-brand group-data-[state=checked]:block">
                    Em uso
                  </span>
                </span>
                <span className="text-body-sm text-text-muted">{option.text}</span>
              </span>
            </RadioGroup.Item>
            <a
              href={`${routes.storefront(store.slug)}?${PREVIEW_PARAM}=${section}:${option.id}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 self-start rounded-sm py-1 text-body-sm font-semibold underline underline-offset-4 focus-ring"
              aria-label={`Ver ${option.name} na vitrine, sem trocar`}
            >
              <ExternalLink className="size-4" aria-hidden />
              Ver na vitrine
            </a>
          </div>
        ))}
      </RadioGroup.Root>
    </section>
  );
}

function BannerPhoto({ store, slide }: { store: Store; slide: HeroSlide }) {
  const own = useHeroImages(store.id)[slide.id];
  const setHeroImage = useSiteStore((state) => state.setHeroImage);
  const fileInput = useRef<HTMLInputElement>(null);
  const src = own ?? slide.image.src;

  const pick = async (file: File) => {
    try {
      const photo = await readPhoto(file, BANNER_SIDE);
      setHeroImage(store.id, slide.id, photo);
      if (heroImageWasKept(photo)) {
        toast(`Imagem de "${slide.label}" trocada`);
      } else {
        setHeroImage(store.id, slide.id, own ?? null);
        toast("Esta foto é grande demais para guardar neste navegador. Tente uma menor.");
      }
    } catch {
      toast("Não deu para abrir esta foto. Tente outra.");
    }
  };

  return (
    <li className="flex items-center gap-3 px-3 py-2.5 sm:px-4">
      <span className="relative block aspect-video w-28 shrink-0 overflow-hidden rounded-md bg-surface-sunken sm:w-40">
        <Image
          src={src}
          alt={slide.image.alt}
          fill
          sizes="160px"
          unoptimized={src.startsWith("data:")}
          className="object-cover"
        />
      </span>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
        <p className="w-full truncate font-semibold">{slide.label}</p>
        <p className="w-full truncate text-body-sm text-text-muted">{slide.title}</p>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void pick(file);
          }}
        />
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            aria-label={`Trocar a imagem de ${slide.label}`}
            onClick={() => fileInput.current?.click()}
          >
            <ImagePlus aria-hidden />
            Trocar a imagem
          </Button>
          {own ? (
            <Button
              variant="ghost"
              size="sm"
              aria-label={`Voltar à imagem original de ${slide.label}`}
              onClick={() => {
                setHeroImage(store.id, slide.id, null);
                toast(
                  `"${slide.label}" voltou à imagem original`,
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setHeroImage(store.id, slide.id, own);
                      dismissToasts();
                    }}
                  >
                    Desfazer
                  </Button>,
                );
              }}
            >
              Voltar à original
            </Button>
          ) : null}
        </div>
      </div>
    </li>
  );
}

/** The look of the storefront: one choice per main section, and the banner's photos. */
export function SiteForm({ store }: { store: Store }) {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [catalogText, setCatalogText] = useState<{ title: string; text: string } | null>(null);
  const { hidden } = usePageSections(store.id);

  // The choices live in the browser, and the storefront reads the same place.
  useEffect(() => {
    void useSiteStore.persist.rehydrate();
  }, []);
  useEffect(() => {
    let cancelled = false;
    getStorefrontContent(store.id).then(
      (content) => {
        if (cancelled) return;
        setSlides(content.hero);
        setCatalogText(content.catalog);
      },
      () => undefined,
    );
    return () => {
      cancelled = true;
    };
  }, [store.id]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-prose text-body-sm text-text-muted">
          Escolha o que aparece na vitrine e o estilo de cada parte. A troca vale na hora e dá para
          desfazer.
        </p>
        <a
          href={routes.storefront(store.slug)}
          target="_blank"
          rel="noreferrer"
          className={buttonVariants({ variant: "secondary" })}
        >
          <ExternalLink aria-hidden />
          Abrir a vitrine
        </a>
      </div>
      <PageFoldsForm store={store} />
      {catalogText ? <CatalogLookForm store={store} defaults={catalogText} /> : null}
      <SettingsBlock
        id="estilos"
        title="Estilo de cada dobra"
        hint="As dobras desligadas não aparecem aqui."
      >
        <div className="flex flex-col gap-5">
          {siteSections
            .filter((section) => {
              const fold = foldOf[section];
              return !fold || !hidden.includes(fold);
            })
            .map((section) => (
              <SectionChoice key={section} store={store} section={section} />
            ))}
        </div>
      </SettingsBlock>
      {slides.length > 0 ? (
        <section className="flex flex-col gap-3 border-t border-border pt-5">
          <div>
            <h2 className="font-semibold">Imagens do banner</h2>
            <p className="text-body-sm text-text-muted">
              Troque a foto de cada destaque por uma sua. Fotos deitadas ficam melhores.
            </p>
          </div>
          <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
            {slides.map((slide) => (
              <BannerPhoto key={slide.id} store={store} slide={slide} />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
