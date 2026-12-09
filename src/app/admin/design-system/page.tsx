import type { Metadata } from "next";

import { CartFlightDemo } from "@/design-system/docs/demos";
import {
  Group,
  Ramp,
  Section,
  SectionNav,
  SwatchGrid,
  TokenTable,
} from "@/design-system/docs/parts";
import { byPrefix, readTokens } from "@/design-system/docs/read-tokens";
import { Sample } from "@/design-system/docs/sample";
import { ThemeInputs } from "@/design-system/docs/theme-inputs";
import { PageHeader } from "@/features/shell/page-header";

export const metadata: Metadata = { title: "Design system" };

const sections = [
  { id: "previa", label: "Prévia" },
  { id: "tema", label: "Tema da loja" },
  { id: "cores", label: "Cores" },
  { id: "tipografia", label: "Tipografia" },
  { id: "espacamento", label: "Espaçamento" },
  { id: "forma", label: "Forma" },
  { id: "movimento", label: "Movimento" },
  { id: "componentes", label: "Tokens de componente" },
] as const;

const typeRoles = [
  {
    className: "font-heading text-display font-semibold",
    token: "--s-text-display",
    sample: "Flores para hoje",
  },
  {
    className: "font-heading text-title font-semibold",
    token: "--s-text-title",
    sample: "Mais vendidos da semana",
  },
  {
    className: "font-heading text-heading font-semibold",
    token: "--s-text-heading",
    sample: "Buquê Primavera",
  },
  {
    className: "text-subheading",
    token: "--s-text-subheading",
    sample: "Entrega no mesmo dia para pedidos até 14h",
  },
  {
    className: "text-body",
    token: "--s-text-body",
    sample: "Rosas, lisianthus e eucalipto, com cartão escrito à mão.",
  },
  {
    className: "text-body-sm text-text-muted",
    token: "--s-text-body-sm",
    sample: "Pedido #1042 · Ana Martins · Moema",
  },
  {
    className: "text-caption text-text-muted",
    token: "--s-text-caption",
    sample: "Atualizado há 2 minutos",
  },
] as const;

const spacingSteps = [
  { step: "1", className: "w-1" },
  { step: "2", className: "w-2" },
  { step: "3", className: "w-3" },
  { step: "4", className: "w-4" },
  { step: "6", className: "w-6" },
  { step: "8", className: "w-8" },
  { step: "12", className: "w-12" },
  { step: "16", className: "w-16" },
  { step: "24", className: "w-24" },
  { step: "32", className: "w-32" },
] as const;

const radii = [
  { className: "rounded-sm", token: "--s-radius-sm" },
  { className: "rounded-md", token: "--s-radius-md" },
  { className: "rounded-lg", token: "--s-radius-lg" },
  { className: "rounded-pill", token: "--s-radius-pill" },
  { className: "rounded-full", token: "--s-radius-full" },
] as const;

const shadows = [
  { className: "shadow-sm", token: "--s-shadow-sm" },
  { className: "shadow-md", token: "--s-shadow-md" },
  { className: "shadow-lg", token: "--s-shadow-lg" },
] as const;

const durations = [
  { className: "duration-fast", token: "--s-duration-fast", use: "Hover e foco" },
  { className: "duration-base", token: "--s-duration-base", use: "Abrir menus e avisos" },
  { className: "duration-slow", token: "--s-duration-slow", use: "Gavetas e modais" },
] as const;

export default async function DesignSystemPage() {
  const [primitives, semantic, components] = await Promise.all([
    readTokens("primitives"),
    readTokens("semantic"),
    readTokens("components"),
  ]);

  const color = (prefix: string) => byPrefix(semantic, `--s-color-${prefix}`);

  return (
    <>
      <div className="flex flex-col gap-4">
        <PageHeader
          hideBackLink
          title="Design system"
          description="Todos os tokens da plataforma, ao vivo. Troque a marca e o modo na barra acima: a página inteira muda sem que nenhum componente seja reescrito."
        />
        <SectionNav sections={sections} />
      </div>
      <div className="flex flex-col gap-16">
        <Section
          id="previa"
          title="Prévia"
          lead="Um trecho da vitrine e um do painel, feitos só com tokens."
        >
          <Sample />
        </Section>

        <Section
          id="tema"
          title="Tema da loja"
          lead="A loja escolhe quatro valores. O sistema calcula o resto, já com contraste AA nos dois modos."
        >
          <ThemeInputs />
        </Section>

        <Section
          id="cores"
          title="Cores"
          lead="Componentes usam apenas as cores semânticas. As primitivas existem só para alimentá-las."
        >
          <Group title="Superfícies">
            <SwatchGrid tokens={[...color("bg"), ...color("surface")]} />
          </Group>
          <Group title="Texto e bordas">
            <SwatchGrid tokens={[...color("text"), ...color("border")]} />
          </Group>
          <Group title="Marca e apoio">
            <SwatchGrid
              tokens={[
                ...color("brand"),
                ...color("on-brand"),
                ...color("accent"),
                ...color("on-accent"),
                ...color("accent-solid"),
                ...color("on-accent-solid"),
              ]}
            />
          </Group>
          <Group title="Estados">
            <SwatchGrid
              tokens={[
                ...color("success"),
                ...color("warning"),
                ...color("danger"),
                ...color("on-danger-solid"),
                ...color("info"),
              ]}
            />
          </Group>
          <Group title="Foco, véu e sombra">
            <SwatchGrid
              tokens={[...color("focus-ring"), ...color("overlay"), ...color("shadow")]}
            />
          </Group>
          <Group title="Primitivas">
            <div className="grid gap-3 lg:grid-cols-2">
              {["neutral", "green", "amber", "red", "blue"].map((hue) => (
                <Ramp key={hue} tokens={byPrefix(primitives, `--p-${hue}-`)} />
              ))}
            </div>
          </Group>
        </Section>

        <Section
          id="tipografia"
          title="Tipografia"
          lead="Sete papéis de texto. A fonte dos títulos vem do tema da loja, e o corpo é igual em todas."
        >
          <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
            {typeRoles.map((role) => (
              <li key={role.token} className="flex flex-col gap-1 px-4 py-4">
                <code className="font-mono text-caption text-text-muted">{role.token}</code>
                <span className={role.className}>{role.sample}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          id="espacamento"
          title="Espaçamento"
          lead="Uma única unidade de 4px. Todo espaço é um múltiplo dela."
        >
          <ul className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4">
            {spacingSteps.map(({ step, className }) => (
              <li key={step} className="flex items-center gap-4 text-body-sm">
                <code className="w-10 font-mono">{step}</code>
                <span className="w-12 text-text-muted">{Number(step) * 4}px</span>
                <span className={`${className} h-3 rounded-sm bg-brand`} />
              </li>
            ))}
          </ul>
        </Section>

        <Section
          id="forma"
          title="Forma"
          lead="Cantos e sombras. Os cantos escalam todos juntos a partir do tema da loja. Chips, selos, barras de progresso e botões redondos usam rounded-pill: redondos em Suaves e Arredondados, retos em Retos. rounded-full fica só para o que é círculo de verdade: pontos, amostras de cor e fotos de pessoas."
        >
          <Group title="Cantos">
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {radii.map((radius) => (
                <li key={radius.token} className="flex flex-col items-start gap-2">
                  <span
                    className={`${radius.className} h-20 w-full border border-border-strong bg-brand-subtle`}
                  />
                  <code className="font-mono text-body-sm">{radius.token}</code>
                </li>
              ))}
            </ul>
          </Group>
          <Group title="Sombras">
            <ul className="grid gap-6 rounded-lg bg-surface-sunken p-6 md:grid-cols-3">
              {shadows.map((shadow) => (
                <li
                  key={shadow.token}
                  className={`${shadow.className} flex h-24 items-center justify-center rounded-lg bg-surface-raised`}
                >
                  <code className="font-mono text-body-sm">{shadow.token}</code>
                </li>
              ))}
            </ul>
          </Group>
          <Group title="Camadas e larguras">
            <TokenTable
              tokens={[...byPrefix(semantic, "--s-z-"), ...byPrefix(semantic, "--s-width-")]}
            />
          </Group>
        </Section>

        <Section
          id="movimento"
          title="Movimento"
          lead="Três durações. Passe o mouse ou navegue com Tab para ver cada uma. Tudo é desligado para quem pede menos movimento."
        >
          <ul className="grid gap-3 md:grid-cols-3">
            {durations.map((duration) => (
              <li key={duration.token}>
                <button
                  type="button"
                  className={`${duration.className} group flex w-full flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-left focus-ring ease-standard`}
                >
                  <span className="h-2 w-full overflow-hidden rounded-full bg-surface-sunken">
                    <span
                      className={`${duration.className} block h-full w-1/4 rounded-full bg-brand transition-[width] ease-standard group-hover:w-full group-focus-visible:w-full`}
                    />
                  </span>
                  <code className="font-mono text-body-sm">{duration.token}</code>
                  <span className="text-body-sm text-text-muted">{duration.use}</span>
                </button>
              </li>
            ))}
          </ul>
          <TokenTable
            tokens={[...byPrefix(semantic, "--s-duration-"), ...byPrefix(semantic, "--s-ease-")]}
          />
          <Group title="Voo até a cesta">
            <p className="max-w-prose text-body-sm text-text-muted">
              Ao adicionar um produto na vitrine, uma cópia da foto faz um arco até a cesta, que dá
              um pulinho quando ela chega; o número da cesta só muda nesse momento. O arco vem das
              duas curvas: sobe rápido (y desacelera) enquanto ganha velocidade para o lado (x
              acelera). Quem pede menos movimento não vê o voo, só o número mudar.
            </p>
            <CartFlightDemo />
            <TokenTable
              tokens={[
                ...byPrefix(components, "--c-flight-"),
                ...byPrefix(components, "--c-cart-bump-"),
              ]}
            />
          </Group>
        </Section>

        <Section
          id="componentes"
          title="Tokens de componente"
          lead="Ajustes finos de cada componente. Os componentes em si estão na página Componentes."
        >
          <TokenTable tokens={components} />
        </Section>
      </div>
    </>
  );
}
