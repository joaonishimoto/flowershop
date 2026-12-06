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
| `/design-system`                         | Tokens ao vivo, com troca de marca e de modo |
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

## Comandos

| Comando             | O que faz                                                                 |
| ------------------- | ------------------------------------------------------------------------- |
| `npm run lint`      | ESLint, incluindo a regra de tokens                                       |
| `npm run typecheck` | Gera os tipos de rota e checa o TypeScript                                |
| `npm test`          | Testes da regra de lint, dos temas (contraste AA) e das camadas de tokens |
| `npm run format`    | Prettier                                                                  |
| `npm run build`     | Build de produção                                                         |
