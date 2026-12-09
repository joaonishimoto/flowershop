# Flowershop

Plataforma para floriculturas da NishiStack: um sistema só, em que cada loja tem marca, cores e domínio próprios.

Este repositório está na fase de MVP **somente frontend**. Não há backend, login nem pagamento reais. Os dados são de exemplo e ficam atrás de funções de acesso em `src/data`, prontas para serem trocadas pelo Supabase.

## Rodando

```bash
npm install
npm run dev
```

| Endereço                                 | O que é                                      |
| ---------------------------------------- | -------------------------------------------- |
| `/`                                      | Mapa das áreas                               |
| `/admin/design-system`                   | Tokens ao vivo, com troca de marca e de modo |
| `/loja/amaryllis`, `/loja/jardim-aurora` | Vitrines de exemplo, do início ao pedido     |
| `/painel`                                | Painel da floricultura                       |
| `/entrar`                                | Tela de entrada (visual, sem conta real)     |
| `/admin`                                 | Super admin: lojas e planos                  |

## Design system

Nenhuma cor, medida, raio ou sombra é escrita direto num componente. Tudo passa por três camadas em `src/design-system/tokens`:

| Camada        | Prefixo | Arquivo          | Quem usa                                                                 |
| ------------- | ------- | ---------------- | ------------------------------------------------------------------------ |
| Primitivos    | `--p-*` | `primitives.css` | Só a camada semântica                                                    |
| Semânticos    | `--s-*` | `semantic.css`   | Componentes, pelas classes do Tailwind (`bg-surface`, `text-brand-text`) |
| De componente | `--c-*` | `components.css` | O componente dono do token (`h-(--c-control-height-md)`)                 |

A paleta padrão do Tailwind foi removida em `tailwind.css`: classes como `bg-red-500` ou `rounded-xl` não existem.

### Tema por loja

Uma loja escolhe quatro valores (`src/design-system/themes`): cor da marca, cor de apoio, fonte dos títulos e estilo dos cantos. `deriveThemeVariables` calcula o resto, incluindo as variantes de modo escuro com contraste AA, e `ThemeScope` aplica o resultado como variáveis `--theme-*`. A camada semântica lê essas variáveis, então nenhum componente sabe em qual loja está.

A loja atual é resolvida em um único lugar: `src/lib/current-store.ts`.

### Regra de lint

`eslint-rules/no-hardcoded-design-values.mjs` reprova cores e medidas escritas à mão, valores arbitrários do Tailwind, classes numéricas de duração e camada, e o uso de tokens primitivos fora do design system.

### Regras de formulário

- Todo campo de texto (`Input`, `Textarea`) tem `placeholder` com um exemplo real, como "Como Caixa de bombons" ou "129,90".
- Medida que se repete ou que define a cara de um componente vira token `--c-*` em `components.css`, em vez de classe numérica solta.

### Histórico de alterações

Toda mudança no design system entra aqui, com a data e o PR. A página `/admin/design-system/componentes` mostra a peça ao vivo.

| Data       | O que mudou                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | PR  |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --- |
| 2026-12-09 | Link do entregador (`/entrega/[loja]/[pedido]`): página sem login, numa coluna da largura do celular (`--c-courier-width`), com quando e onde entregar, o que levar, Abrir no mapa, Ligar e Falar com a loja. Barra fixa embaixo com "Quem recebeu" e os botões Saí para entrega e Marcar como entregue; o espaço dela fica reservado no fim da página (`--c-courier-bar-space`). Entregue vira um aviso verde com "Marquei sem querer", em vez de toast, para não cobrir a barra. No painel: Copiar link do entregador no pedido aberto e em Entregas, e a lista enviada ao entregador leva o link de cada parada.                                                                                                                  | —   |
| 2026-12-08 | Novo `PageHeader` no design system, usado por todas as páginas do painel: ícone da página (o mesmo do menu, em `dashboard-nav.ts`), grupo acima do título, uma linha de contexto e as ações à direita. Rosa para o trabalho do dia (Pedidos, Entregas), verde para a loja. Início cumprimenta pela hora (Bom dia, Boa tarde, Boa noite). Tokens `--c-page-header-min-height`, `--c-page-header-icon-size` e `--c-page-header-glyph-size`.                                                                                                                                                                                                                                                                                            | #57 |
| 2026-12-08 | Abas de Produtos padronizadas: a ação principal fica sempre no cabeçalho (Novo produto, Novo adicional, Nova categoria, Nova vitrine), o cabeçalho tem altura fixa (`--c-control-height-md`), a página reserva o espaço da barra de rolagem (`scrollbar-gutter: stable`) e o foco das abas é desenhado por dentro com o token `--c-tab-focus-offset`.                                                                                                                                                                                                                                                                                                                                                                                | #55 |
| 08/12/2026 | Hover do cartão de produto (vitrine e painel): só a foto aproxima; o cartão não sobe nem ganha sombra.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | #54 |
| 08/12/2026 | Grade do catálogo do painel fluida: `--c-catalog-grid-columns` passa a `auto-fill` com mínimo `--c-catalog-card-min-width`, então tela larga ganha mais cartões menores em vez de espaço vazio. O `CatalogCard` virou container: título, preço, detalhe e espaçamento escalam com a largura do cartão (`--c-catalog-title-size`, `--c-catalog-meta-size`, `--c-catalog-body-padding`, em `cqi`). Estrela de mais vendido no canto superior esquerdo e menu no direito.                                                                                                                                                                                                                                                               | —   |
| 08/12/2026 | Novo `ItemPhoto` (`src/design-system/components/item-photo.tsx`): foto pequena do item na proporção 4:5 do cartão da vitrine, com tokens `--c-item-photo-sm`, `--c-item-photo-md` e `--c-item-photo-lg`. Entra nos itens do pedido aberto e na produção; `ProductThumb` passa a usar ele. Categorias de produto agora são da loja (aba Produtos › Categorias), no lugar dos tipos fixos de floricultura.                                                                                                                                                                                                                                                                                                                             | #42 |
| 08/12/2026 | Cartão do catálogo do painel com a mesma largura e foto do cartão da vitrine: tokens `--c-product-card-width` (largura do cartão da vitrine com a tela cheia), `--c-product-photo-ratio` (4:5, usado também pelo `ProductCard` da vitrine) e `--c-catalog-grid-columns`. Outros tokens: `--c-catalog-photo-ratio`, `--c-catalog-action-size`, `--c-catalog-new-min-height`, `--c-catalog-search-width`, `--c-catalog-price-width`. Hover igual ao da vitrine (cartão sobe, foto aproxima) mais a dica "Editar" na foto; ações rápidas `cardActionClass` e `hiddenUntilHover`, com estrela de mais vendido em um toque. Seção "Catálogo do painel" na página de componentes. Placeholders nos campos de produto, adicional e ofertas. | #34 |
| 08/12/2026 | Novo `CatalogCard` (cartão com foto para produtos e adicionais), `NewCard` (cartão tracejado de novo item) e `CatalogGrid`. Selo rosa só no que está fora de venda; filtros em pílula com ponto de cor e contagem.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | #30 |

## Comandos

| Comando             | O que faz                                                                 |
| ------------------- | ------------------------------------------------------------------------- |
| `npm run lint`      | ESLint, incluindo a regra de tokens                                       |
| `npm run typecheck` | Gera os tipos de rota e checa o TypeScript                                |
| `npm test`          | Testes da regra de lint, dos temas (contraste AA) e das camadas de tokens |
| `npm run format`    | Prettier                                                                  |
| `npm run build`     | Build de produção                                                         |
