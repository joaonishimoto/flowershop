import { Bell, BellOff, ClipboardList, Flower2, House, Inbox, Plus, Store } from "lucide-react";
import type { Metadata } from "next";

import { Alert } from "@/design-system/components/alert";
import { Avatar } from "@/design-system/components/avatar";
import { Badge, CountBadge } from "@/design-system/components/badge";
import { Button } from "@/design-system/components/button";
import { Card } from "@/design-system/components/card";
import { Rating } from "@/design-system/components/rating";
import { EmptyState } from "@/design-system/components/empty-state";
import { ItemPhoto } from "@/design-system/components/item-photo";
import { PageHeader as PanelPageHeader } from "@/design-system/components/page-header";
import { Skeleton } from "@/design-system/components/skeleton";
import { DrawnFlower } from "@/features/storefront/drawn-flower";
import { ShowcaseCover } from "@/features/storefront/showcase-cover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/design-system/components/table";
import {
  CardMessageDemo,
  CartFlightDemo,
  CatalogCardsDemo,
  ChipsDemo,
  MultiChipsDemo,
  DeliverySlotPickerDemo,
  FormDemo,
  FormSectionDemo,
  OverlaysDemo,
  SideTabsDemo,
  TabsDemo,
  OrderCardDemo,
  DrawerPartsDemo,
  MoneyDialogDemo,
  MoneyRowsDemo,
  StatTilesDemo,
  ColumnChartDemo,
  SegmentBarDemo,
  BarListDemo,
  InsightCardDemo,
} from "@/design-system/docs/demos";
import { CommandPaletteDemo } from "@/design-system/docs/command-demo";
import { NavSectionsDemo } from "@/design-system/docs/nav-demo";
import { SidePanelDemo } from "@/design-system/docs/side-panel-demo";
import { TopBarDemo } from "@/design-system/docs/top-bar-demo";
import { Demo, Section, SectionNav } from "@/design-system/docs/parts";
import {
  sampleDays,
  sampleItems,
  sampleOrders,
  sampleProducts,
  sampleSlots,
} from "@/design-system/docs/sample-data";
import { OrderCard } from "@/features/orders/order-card";
import { OrderTimeline } from "@/features/orders/order-timeline";
import { PageHeader } from "@/features/shell/page-header";
import { CartSummary } from "@/features/storefront/cart-summary";
import { ProductCard } from "@/features/storefront/product-card";
import { orderStatusLabel } from "@/data/schemas/order";
import { CountCard } from "@/design-system/components/count-card";
import { formatPrice } from "@/lib/format";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "Componentes" };

const sections = [
  { id: "acoes", label: "Ações e estados" },
  { id: "formularios", label: "Formulários" },
  { id: "dados", label: "Dados" },
  { id: "sobreposicoes", label: "Sobreposições" },
  { id: "retorno", label: "Retorno" },
  { id: "vitrine", label: "Vitrine" },
  { id: "pedidos", label: "Pedidos" },
  { id: "cabecalho", label: "Cabeçalho do painel" },
  { id: "catalogo", label: "Catálogo do painel" },
  { id: "dinheiro", label: "Dinheiro e gráficos" },
] as const;

export default function ComponentsPage() {
  return (
    <>
      <div className="flex flex-col gap-4">
        <PageHeader
          hideBackLink
          title="Componentes"
          description="As peças base e as do ramo de floricultura. Todas usam só tokens, então mudam junto com a marca e o modo escolhidos na barra acima."
        />
        <SectionNav sections={sections} />
      </div>

      <div className="flex flex-col gap-16">
        <Section
          id="acoes"
          title="Ações e estados"
          lead="Uma ação principal por tela. O resto é secundário ou discreto."
        >
          <Demo
            title="Botão"
            note="accent usa a segunda cor da marca, para a ação que espelha a principal. No Caixa, Saída usa danger (vermelho) ao lado de Entrada (verde): saída de dinheiro é sempre vermelha."
          >
            <div className="flex flex-wrap items-center gap-3">
              <Button>Primário</Button>
              <Button variant="accent">Acento</Button>
              <Button variant="secondary">Secundário</Button>
              <Button variant="ghost">Discreto</Button>
              <Button variant="outline">Contorno</Button>
              <Button variant="danger">Cancelar pedido</Button>
              <Button variant="whatsapp">Conversa</Button>
              <Button disabled>Desativado</Button>
              <Button size="sm">Pequeno</Button>
              <Button size="lg">Grande</Button>
            </div>
          </Demo>
          <Demo
            title="Botão só com ícone"
            note="Para ações de apoio, como ligar o som de pedido novo: o texto vai em aria-label e title, e a cor da marca indica ligado."
          >
            <div className="flex gap-2">
              <Button
                variant="ghost"
                className="w-(--c-control-height-md) px-0 text-brand-text"
                aria-label="Som de pedido novo: ligado"
                title="Som de pedido novo: ligado"
              >
                <Bell aria-hidden />
              </Button>
              <Button
                variant="ghost"
                className="w-(--c-control-height-md) px-0 text-text-muted"
                aria-label="Som de pedido novo: desligado"
                title="Som de pedido novo: desligado"
              >
                <BellOff aria-hidden />
              </Button>
            </div>
          </Demo>
          <Demo title="Etiqueta de status">
            <div className="flex flex-wrap gap-2">
              <Badge>Neutro</Badge>
              <Badge tone="brand">Marca</Badge>
              <Badge tone="accent">Destaque</Badge>
              <Badge tone="accentSoft">Cliente da casa</Badge>
              <Badge tone="info">Novo</Badge>
              <CountBadge value={7} label="novos" />
              <Badge tone="warning">Em produção</Badge>
              <Badge tone="success">Entregue</Badge>
              <Badge tone="danger">Cancelado</Badge>
            </div>
          </Demo>
          <Demo
            title="Filtro em pílula"
            note="Liga e desliga um filtro. Desligada é só o contorno, que aparece em qualquer cartão; ligada ganha a cor da marca. Altura de 32 px. A pílula de destaque abre outra ação, como o quiz."
          >
            <ChipsDemo />
          </Demo>
          <Demo
            title="Pílulas de várias escolhas"
            note="Quando dá para ligar várias (as ocasiões de um produto), use check: o + das desligadas vira ✓ no mesmo lugar, e a pílula não muda de largura."
          >
            <MultiChipsDemo />
          </Demo>
          <Demo title="Nota de avaliação" note="Estrelas com a nota e o número de avaliações.">
            <div className="flex flex-col gap-2">
              <Rating value={4.9} count={312} />
              <Rating value={3.6} />
            </div>
          </Demo>
          <Demo
            title="Avatar"
            note="Iniciais com a cor da marca. O nome completo é lido por leitores de tela."
          >
            <div className="flex items-center gap-3">
              <Avatar name="Ana Martins" size="sm" />
              <Avatar name="Rafael Souza" />
              <Avatar name="Beatriz" size="lg" />
            </div>
          </Demo>
        </Section>

        <Section
          id="formularios"
          title="Formulários"
          lead="Campo, seleção e caixa de marcar, com rótulo, dica e erro ligados para leitores de tela. Todo campo de texto tem placeholder com um exemplo do que escrever; um teste barra campo sem ele."
        >
          <Demo
            title="Formulário validado"
            note="React Hook Form com um esquema Zod, o padrão de todos os formulários do app."
          >
            <FormDemo />
          </Demo>
          <Demo
            title="Bloco de formulário"
            note="FormSection divide formulários longos: título e explicação à esquerda, campos à direita. Todo campo tem placeholder com um exemplo."
          >
            <FormSectionDemo />
          </Demo>
          <Demo
            title="Peças das gavetas longas"
            note="Usadas no novo pedido, no perfil do cliente e no produto. StepHeading numera as partes e vira um check quando a parte está pronta. ChoiceCards troca selects por cartões (com ícone) ou pílulas (horários, com contagem e aviso de lotado). SwitchField é uma configuração por linha. Segmented (período, cantos) é um trilho rebaixado com a opção escolhida em aba elevada, da altura de um botão (--c-segmented-item-height, --c-segmented-item-padding-x); na barra de ações fica do tamanho das opções, no formulário ocupa a largura toda. Kbd mostra o atalho ao lado da ação. Num formulário de saída de dinheiro, a classe tone-danger troca a cor da loja pelo vermelho forte (foco, cartão escolhido, chip marcado), como na Nova saída do Caixa. Medidas em --c-step-marker-size, --c-choice-card-min-height e --c-kbd-height."
          >
            <DrawerPartsDemo />
          </Demo>
        </Section>

        <Section
          id="dados"
          title="Dados"
          lead="Tabela e abas para o painel. Tabelas largas rolam para o lado sem quebrar a página."
        >
          <Demo title="Tabela">
            <Table>
              <TableHead>
                <tr>
                  <TableHeader>Pedido</TableHeader>
                  <TableHeader>Destinatário</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader className="text-right">Total</TableHeader>
                </tr>
              </TableHead>
              <TableBody>
                {sampleOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-text-muted">Nº {order.number}</TableCell>
                    <TableCell>
                      {order.recipientName} · {order.neighborhood}
                    </TableCell>
                    <TableCell>
                      <Badge tone={order.status === "new" ? "info" : "warning"}>
                        {orderStatusLabel[order.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap tabular-nums">
                      {formatPrice(order.total)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Demo>
          <Demo
            title="Abas"
            note="Quando não cabem, as abas rolam de lado sem mostrar barra de rolagem (utilitário scrollbar-none), como as listas de chips. Para cima e para baixo nunca rolam: a linha de base é uma sombra por dentro da faixa (--c-tabs-rule), e o sublinhado da aba ativa fica em cima dela sem vazar."
          >
            <TabsDemo />
          </Demo>
          <Demo
            title="Abas laterais"
            note='variant="side": no celular são abas comuns; no computador viram um menu ao lado do conteúdo, como nas Configurações. Largura: --c-settings-nav-width.'
          >
            <SideTabsDemo />
          </Demo>
        </Section>

        <Section
          id="sobreposicoes"
          title="Sobreposições"
          lead="Modal para decisões curtas, gaveta para detalhes, painel para conteúdo rico e menu para ações. Todos prendem o foco, fecham com Esc e mantêm a marca da loja."
        >
          <Demo
            title="Modal, gaveta, painel e menu"
            note='A gaveta tem dois tamanhos (size="lg" usa --c-sheet-width-lg, para formulários como o novo pedido), uma faixa abaixo do título (toolbar) e o rodapé "recibo" (footerTone="receipt"), com fundo rebaixado e borda picotada (utilitário edge-perforated, --c-perforation-size), para totais. No menu, todo item leva um ícone (em tom apagado) antes do texto, e o divisor e a borda usam --c-menu-line, que fica visível também no tema escuro.'
          >
            <OverlaysDemo />
          </Demo>
          <Demo
            title="Modal com ícone e valor"
            note='Todo modal do painel abre com um ícone redondo e uma faixa fina no tom do momento (tone: brand para dinheiro que entra e edições, accent para saídas e adicionais, warning para fechar o caixa, danger para cancelar). O rodapé fica numa faixa rebaixada, com uma nota à esquerda (footerNote) para atalho ou consequência. Quando a pergunta principal é "quanto", o valor vai em MoneyInput, grande e com R$ na frente, com valores rápidos em chips. Medidas em --c-dialog-icon-size, --c-dialog-accent-height e --c-money-input-height.'
          >
            <MoneyDialogDemo />
          </Demo>
        </Section>

        <Section
          id="retorno"
          title="Retorno"
          lead="Como o sistema responde: avisos, carregamento e listas vazias."
        >
          <Demo title="Aviso">
            <div className="flex flex-col gap-3">
              <Alert tone="info" title="Entregas até 14h saem hoje" />
              <Alert tone="success" title="Pedido confirmado">
                Enviamos os detalhes para o seu WhatsApp.
              </Alert>
              <Alert tone="warning" title="Poucas vagas para o Dia das Mães">
                Restam 6 entregas no turno da manhã.
              </Alert>
              <Alert tone="danger" title="Pagamento não aprovado">
                Confira os dados do cartão ou pague com Pix.
              </Alert>
            </div>
          </Demo>
          <div className="grid gap-6 lg:grid-cols-2">
            <Demo title="Esqueleto de carregamento">
              <div className="flex flex-col gap-3">
                <Skeleton className="aspect-video w-full" />
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            </Demo>
            <Demo
              title="Estado vazio"
              note="md ocupa uma página sem nada ainda; sm fica dentro de uma seção, como uma lista vazia ou uma busca sem resultado. Medidas em --c-empty-*."
            >
              <div className="flex flex-col gap-3">
                <EmptyState
                  icon={Inbox}
                  title="Nenhum pedido hoje"
                  description="Quando um pedido chegar, ele aparece aqui."
                  action={<Button variant="secondary">Criar pedido de balcão</Button>}
                />
                <EmptyState
                  size="sm"
                  icon={Inbox}
                  title="Nenhum pedido com esses filtros"
                  description="Tire um filtro ou confira o que foi digitado na busca."
                />
              </div>
            </Demo>
            <Demo
              title="Painel lateral"
              note="Mostra um item ao lado da lista, que continua visível e clicável (pedido ao lado do Kanban). Setas e J/K passam para o anterior e o próximo, Esc fecha. No celular vira gaveta. Largura em --c-side-panel-width."
            >
              <SidePanelDemo />
            </Demo>
            <Demo
              title="Barra do topo"
              note="Fica fixa no topo do painel: busca à esquerda; notificações, tema e configurações à direita. O sino ganha um ponto quando há pedido novo ou atrasado e abre a lista, com o som de pedido novo. No celular fica só com ícones. Altura em --c-topbar-height, busca em --c-topbar-search-width, menu em --c-notify-width; o que gruda ao rolar usa --c-sticky-top."
            >
              <TopBarDemo />
            </Demo>
            <Demo
              title="Busca rápida (⌘K)"
              note="Abre com ⌘K (Ctrl K) ou pelo campo de busca da barra do topo (ícone no celular). Acha páginas, pedidos (pelo número ou nome), clientes e produtos, sem ligar para acento; setas movem e Enter abre. Medidas em --c-command-*."
            >
              <CommandPaletteDemo />
            </Demo>
          </div>
        </Section>

        <Section
          id="vitrine"
          title="Vitrine"
          lead="Peças do caminho de compra: escolher, dizer quando entregar, escrever o cartão e conferir."
        >
          <Demo
            title="Cartão de produto"
            note="Com etiqueta, preço promocional, entrega hoje e esgotado. As fotos reais entram na fase 3."
          >
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {sampleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  href={routes.designSystemComponents}
                />
              ))}
            </div>
          </Demo>
          <Demo
            title="Voo até a cesta"
            note="Ao adicionar (cartão, painel do produto ou quiz), a foto faz um arco até a cesta do topo, que dá um pulinho; o número só muda quando a foto chega. Desligado para quem pede menos movimento. Tokens em Movimento: --c-flight-* e --c-cart-bump-*."
          >
            <CartFlightDemo />
          </Demo>
          <Demo
            title="Cartão de produto: Clássico, Etiqueta e Com descrição"
            note="A loja escolhe em Configurações › Vitrine › Catálogo, com ideias tiradas dos sites catálogo. Clássico: preço embaixo do nome e botão cheio. Etiqueta: o preço numa etiqueta tracejada sobre a foto (a partir de, quando há tamanhos) e botão leve (--c-price-tag-radius). Com descrição: uma frase do produto em duas linhas. O primeiro produto em destaque ocupa duas colunas e duas linhas, com a foto crescendo para preencher (--c-featured-photo-min-height). Também dá para escolher 3 ou 4 por linha, filtros por ocasião, categoria ou nenhum (com quantidade opcional), a ordem ao abrir, o bloco de ajuda na grade e o título e a frase do catálogo."
          >
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
              {(["classic", "tag", "story"] as const).map((look) => (
                <ProductCard
                  key={look}
                  look={look}
                  product={sampleProducts[0]}
                  href={routes.designSystemComponents}
                />
              ))}
            </div>
          </Demo>
          <Demo
            title="Dobras da página e prévia ao vivo"
            note="Configurações › Vitrine lista as dobras de cima para baixo. Banner, catálogo e rodapé têm cadeado e sempre aparecem; as outras têm um interruptor, e as que vêm depois do catálogo (Como funciona, Avaliações, A loja, Dúvidas) sobem e descem. Uma dobra desligada também some dos links do topo e do rodapé. Ao lado de Marca, Vitrine e Produtos › Vitrines fica a prévia ao vivo: a própria loja num quadro, reduzida, em computador ou celular, que muda sozinha quando o painel salva (evento storage). Em telas menores ela abre num botão Ver prévia. Medidas em --c-preview-* e --c-fold-row-height."
          >
            <p className="text-body-sm text-text-muted">
              Veja em Configurações › Vitrine e Configurações › Marca.
            </p>
          </Demo>
          <Demo
            title="Estilos de cada dobra"
            note="Configurações › Vitrine › Estilo de cada dobra. Banner (8): Carrossel, Vitrine de banca, Foto em arco, Capa de revista, Escuro de impacto, Cartão-postal (foto inclinada com selo e carimbo, --c-postcard-*, --c-stamp-*), Jardim desenhado (foto redonda com flores que balançam, animate-sway, --c-sway-*) e Tela de cinema (foto na tela toda com aproximação lenta, animate-ken-burns, --c-ken-burns-*). Categorias (5): Stories com anel (anel em gradiente que gira na escolhida, animate-spin-slow, --c-story-ring-width), Blocos com foto (nome sobre a foto), Janelas em arco (--c-arch-width), Polaroides (tortas, endireitam no hover, --c-polaroid-*) e Etiquetas de feira (balançam no hover, animate-swing, --c-label-hole). Como funciona (5): Passos com foto e conversa, Blocos numerados (número sobe), Linha do tempo (linha que se desenha, reveal-draw), Comanda da loja (papel picotado com carimbo de entregue, reveal-stamp, --c-receipt-width) e Flores que desabrocham (reveal-bloom, --c-flower-*). Avaliações (5): Google, Bilhetes (entram em sequência e endireitam no hover), Depoimento em destaque (aspas que surgem), Prints de conversa (balões e digitando, animate-typing, --c-typing-dot) e Cartas na mesa (pilha em que a carta passa voando, animate-deal-out, --c-deck-*). Dúvidas (4): Respondidas pela florista, Perguntas de balcão (numeradas, + vira ×), Cartões que viram (giro 3D, --c-flip-*) e Caderno da florista (papel pautado, paper-ruled, resposta escrita da esquerda para a direita, reveal-write, --c-notebook-*). Movimento: Reveal marca data-reveal (waiting, shown) e os filhos entram com reveal-rise, reveal-pop, reveal-draw, reveal-bloom e reveal-stamp, um depois do outro pelo --c-stagger-index e --c-reveal-step. Tudo fica parado para quem pede menos movimento. Miniaturas das opções em public/vitrine-opcoes."
          >
            <div className="flex flex-wrap items-end gap-6">
              <DrawnFlower className="size-12 animate-sway" />
              <DrawnFlower tone="accent" index={3} className="size-12 animate-sway" />
              <DrawnFlower stem index={5} className="h-20 w-10 animate-sway" />
              <p className="text-body-sm text-text-muted">
                DrawnFlower: a flor desenhada do Jardim, das Flores que desabrocham e do Caderno.
              </p>
            </div>
          </Demo>
          <Demo
            title="Marca"
            note="Paletas prontas (cor da marca, de apoio e fundo que combina), cores por código ou na paleta, fundo branco, quente ou frio, fonte dos títulos (Gloock, Playfair Display, Fraunces, Sora, Nunito, Inter) e dos textos (Figtree, Inter, Nunito, Sora), cantos e botões padrão ou pílula. Cada escolha vale na hora, com Desfazer, e a vitrine aberta neste navegador já usa a marca nova. Amostras em --c-swatch-size e --c-font-sample-height."
          >
            <p className="text-body-sm text-text-muted">Veja em Configurações › Marca.</p>
          </Demo>
          <Demo
            title="Capa de vitrine temática"
            note="Quando uma vitrine temática está no ar (Produtos › Vitrines), a capa entra no lugar do título do catálogo: nome e frase sobre a imagem, com uma sombra embaixo para o texto ler em qualquer foto, ou na cor da marca quando não há imagem. No computador é larga (--c-showcase-cover-ratio-lg); no celular ganha altura mínima (--c-showcase-cover-min-height). O formulário do painel mostra a mesma capa, menor (size preview, --c-showcase-cover-ratio). Sombra em --c-showcase-cover-shade."
          >
            <div className="flex flex-col gap-4">
              <ShowcaseCover
                name="Dia das Mães"
                text="Presentes para quem cuida de você, com entrega no dia."
                cover={{ src: "/photos/destaque-rosas.webp", alt: "Rosas" }}
              />
              <div className="grid gap-4 lg:grid-cols-2">
                <ShowcaseCover name="Natal" text="Arranjos para a mesa da ceia." size="preview" />
                <ShowcaseCover
                  name="Semana do cliente"
                  cover={{ src: "/photos/destaque-plantas.webp", alt: "Plantas" }}
                  size="preview"
                />
              </div>
            </div>
          </Demo>
          <Demo
            title="Lista de vitrines"
            note="Produtos › Vitrines: a vitrine de sempre fica no topo e as temáticas embaixo, numa lista no estilo Notion. A linha inteira abre a vitrine; à direita, subir, descer e o menu (Editar, Ver na loja, Duplicar, Excluir). A ordem é a prioridade: com duas no ar, vale a de cima e a outra fica Na fila. Cada vitrine escolhe Todos os produtos (os marcados vêm primeiro) ou Só os escolhidos, em ordem. Abaixo da lista, as datas comemorativas que estão chegando criam a vitrine já agendada para 14 dias antes. O seletor de produtos rola a partir de --c-showcase-picker-height e as escolhas do formulário têm largura --c-showcase-segmented-width."
          >
            <div className="flex flex-wrap gap-2">
              <Badge tone="success">No ar</Badge>
              <Badge tone="info">Agendada</Badge>
              <Badge>Na fila</Badge>
              <Badge>Em espera</Badge>
              <Badge>Encerrada</Badge>
              <Badge>Desligada</Badge>
            </div>
          </Demo>
          <div className="grid gap-6 lg:grid-cols-2">
            <Demo title="Data e turno de entrega" note="Dias e turnos esgotados ficam desativados.">
              <DeliverySlotPickerDemo days={sampleDays} slots={sampleSlots} />
            </Demo>
            <Demo title="Mensagem do cartão">
              <CardMessageDemo />
            </Demo>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Demo title="Resumo da cesta">
              <CartSummary
                items={sampleItems}
                deliveryFee={1500}
                action={<Button size="lg">Ir para o pagamento</Button>}
              />
            </Demo>
            <Demo title="Cesta vazia">
              <CartSummary items={[]} deliveryFee={null} action={<Button>Ver catálogo</Button>} />
            </Demo>
          </div>
        </Section>

        <Section
          id="pedidos"
          title="Pedidos"
          lead="Peças do painel: o cartão do quadro nos estilos que a loja escolhe, os cards de contagem do Início, a linha do tempo do pedido e os pinos do mapa de entregas."
        >
          <Demo
            title="Pinos do mapa de entregas"
            note="Mapa MapLibre + OpenFreeMap nas Entregas, igual ao da NishiStack. Loja na cor da marca, entrega a fazer na cor de apoio com o número da parada, entregue apagado; a parada escolhida na lista cresce e ganha contorno. A lista e o mapa mostram só o que falta entregar: entregues saem da tela. Zoom suave (roda, pinça) e botões próprios: aproximar, afastar e centralizar. Fundo limpo (Positron no claro, Dark no escuro), gratuito e sem chave. Pinos perto demais da loja ou entre si são afastados. Tokens: --c-map-pin-size, --c-map-height, --c-map-height-lg; na visão de mapa das Entregas, --c-deliveries-list-width e --c-deliveries-map-height."
          >
            <div className="flex items-center gap-10 p-4">
              {(
                [
                  ["delivery-pin-store", "Loja", Store],
                  ["delivery-pin-flower", "A entregar", Flower2],
                  ["delivery-pin-done", "Entregue", Flower2],
                ] as const
              ).map(([tone, label, Icon]) => (
                <div key={tone} className="flex flex-col items-center gap-3">
                  <span className="flex size-(--c-map-pin-size) items-center justify-center">
                    <span className={`delivery-pin ${tone}`}>
                      <Icon aria-hidden />
                      {tone === "delivery-pin-flower" ? (
                        <span className="delivery-pin-number">3</span>
                      ) : null}
                    </span>
                  </span>
                  <span className="text-caption text-text-muted">{label}</span>
                </div>
              ))}
            </div>
          </Demo>
          <div className="grid gap-6 lg:grid-cols-2">
            <Demo title="Cartão de pedido" note="O segundo está marcado como urgente.">
              <div className="flex flex-col gap-3">
                <OrderCard order={sampleOrders[0]} />
                <OrderCard order={sampleOrders[1]} urgent />
              </div>
            </Demo>
            <Demo
              title="Cartão do quadro"
              note="Estilo único, de etiqueta de floricultura. Mostra só o primeiro nome, e “a pagar” só quando falta pagar. O próximo passo é uma palavra (Iniciar, Pronto, Enviar, Entregue) e uma seta verde em círculo; o texto completo fica na dica. O card inteiro arrasta, sem ícone de arrastar (a alça aparece só no foco do teclado), e levanta de leve no hover. Ao arrastar, o card fica inclinado, a coluna de destino abre um espaço tracejado onde ele vai ficar, os outros deslizam (--c-kanban-move-*) e ele pousa com suavidade. O envelope indica mensagem de cartão. A miniatura (ItemPhoto sm) mostra o primeiro item ao lado do título. Medidas em --c-order-*. Cada coluna do quadro tem um fundo bem fraco da cor da etapa (--c-kanban-tint-*), misturado ao fundo rebaixado, que funciona no claro e no escuro."
            >
              <OrderCardDemo />
            </Demo>
            <Demo
              title="Barra lateral em seções"
              note="Cada item pode dizer a que seção pertence (section). Itens vizinhos da mesma seção ficam juntos sob um título pequeno e apagado; item sem seção, como Início, fica solto no topo. No painel: Dia a dia (Pedidos, Entregas; a Bancada é uma visão dentro de Pedidos), Finanças (Caixa para a operação do dia, Financeiro para a análise) e Loja (Produtos, Clientes, Configurações). O espaço entre seções é --c-nav-section-gap. As etapas do quadro têm um ponto da sua cor (--c-kanban-dot-*) no título da coluna e nas abas do celular, e a lista do celular usa o mesmo fundo leve das colunas. O Pedidos lembra o último filtro e a visão de cada loja. A barra de baixo do celular não muda."
            >
              <NavSectionsDemo />
            </Demo>
            <Demo
              title="Card de contagem"
              note="Sem borda. Novos usa a cor do badge da barra lateral e Atrasados um vermelho sólido (danger-solid, igual no claro e no escuro, texto branco), só com número acima de zero; zerado fica apagado."
            >
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <CountCard count={6} label="Novos para confirmar" tone="accent" href="#pedidos" />
                <CountCard count={1} label="Atrasados" tone="danger" href="#pedidos" />
                <CountCard count={2} label="Aguardando pagamento" href="#pedidos" />
                <CountCard count={0} label="Prontos para sair" href="#pedidos" />
              </div>
            </Demo>
            <Demo title="Linha do tempo do pedido">
              <Card>
                <OrderTimeline
                  status="out_for_delivery"
                  times={{
                    new: "09:12",
                    in_production: "10:40",
                    ready: "12:05",
                    out_for_delivery: "13:20",
                  }}
                />
              </Card>
            </Demo>
          </div>
        </Section>

        <Section
          id="cabecalho"
          title="Cabeçalho do painel"
          lead="Toda página do painel abre igual, como uma página do Notion: ícone, grupo, título e uma linha de contexto à esquerda, e as ações à direita, com a principal por último."
        >
          <Demo
            title="PageHeader"
            note="O ícone e o grupo vêm do menu (dashboard-nav.ts), então a página se reconhece pelo mesmo desenho da barra lateral. Rosa para o trabalho do dia (Pedidos, Entregas), como o selo de pedido novo; verde para a loja. Altura fixa em --c-page-header-min-height, para nada pular entre páginas e abas. Ícone em --c-page-header-icon-size. A descrição é contexto vivo, como a data, e fica de fora quando o título basta."
          >
            <div className="flex flex-col gap-8">
              <PanelPageHeader
                title="Início"
                icon={House}
                eyebrow="Boa tarde"
                description="Terça-feira, 8 de dezembro"
              />
              <PanelPageHeader
                title="Pedidos"
                icon={ClipboardList}
                tone="accent"
                eyebrow="Dia a dia"
                actions={
                  <Button>
                    <Plus aria-hidden />
                    Novo pedido
                  </Button>
                }
              />
              <PanelPageHeader
                title="Produtos"
                icon={Flower2}
                eyebrow="Loja"
                actions={
                  <Button>
                    <Plus aria-hidden />
                    Novo produto
                  </Button>
                }
              />
            </div>
          </Demo>
        </Section>

        <Section
          id="catalogo"
          title="Catálogo do painel"
          lead="Produtos e adicionais usam o mesmo cartão com foto. Só o que está fora de venda ganha selo rosa e foto em cinza; o que pede atenção aparece em amarelo."
        >
          <Demo
            title="Foto do item"
            note="ItemPhoto: miniatura na proporção 4:5 do cartão da vitrine, em pedidos, produção e listas. Tamanhos sm, md e lg em --c-item-photo-*."
          >
            <div className="flex items-end gap-4">
              <ItemPhoto size="sm" image={{ src: "/photos/produto-rose.webp", alt: "Buquê" }} />
              <ItemPhoto size="md" image={{ src: "/photos/produto-rose.webp", alt: "Buquê" }} />
              <ItemPhoto size="lg" image={{ src: "/photos/produto-rose.webp", alt: "Buquê" }} />
              <ItemPhoto size="md" />
            </div>
          </Demo>
          <Demo
            title="Cartão do catálogo"
            note="Grade fluida: cabem quantos cartões der com largura mínima --c-catalog-card-min-width, e texto e espaçamento acompanham a largura do cartão (cqi), então tudo diminui junto. Estrela de mais vendido no canto superior esquerdo e menu de ações no direito. Foto na proporção da vitrine. À venda, volta amanhã, sem foto, adicional sem botão de venda e o cartão de novo item. Medidas em --c-product-* e --c-catalog-*."
          >
            <CatalogCardsDemo />
          </Demo>
        </Section>

        <Section
          id="dinheiro"
          title="Dinheiro e gráficos"
          lead="Caixa e Financeiro falam a mesma língua: o que entra é verde, o que sai é vermelho, em toda loja e nos dois modos. Os gráficos seguem regras fixas: barras finas com ponta arredondada, grade de linha fina, legenda quando há mais de uma série, dica ao passar o mouse ou focar e os mesmos números numa tabela."
        >
          <Demo
            title="Cores do dinheiro"
            note="--s-color-money-in (verde) e --s-color-money-out (vermelho, o mesmo tom de --s-color-danger), com versões suaves (-subtle) para o fundo da marca redonda. Categorias de gráfico em ordem fixa: --s-color-chart-1 (Pix, verde), chart-2 (Cartão, violeta), chart-3 (Dinheiro, rosa próprio, para não parecer saída). As três foram conferidas para daltonismo no claro (fundo branco) e no escuro (--p-neutral-900). O texto nunca usa a cor do dado: o valor fica na cor do texto e a cor vai na marca ao lado."
          >
            <MoneyRowsDemo />
          </Demo>
          <Demo
            title="Número com comparação"
            note="StatTile: rótulo, valor e a variação contra o período anterior. goodWhen diz qual direção é boa notícia (Saídas caindo fica verde). mark põe o quadradinho da cor do lado do dinheiro. O número principal da tela, um só, usa --c-hero-figure-size."
          >
            <StatTilesDemo />
          </Demo>
          <Demo
            title="Colunas por dia"
            note="ColumnChart: uma ou mais séries lado a lado, coluna de no máximo --c-chart-bar-max, ponta com --c-chart-bar-radius, vão de --c-chart-gap, altura --c-chart-height. Eixo em valores redondos (niceCeiling). Cada dia é focável e mostra a dica; Ver em tabela abre os números."
          >
            <ColumnChartDemo />
          </Demo>
          <Demo
            title="Partes de um todo"
            note="SegmentBar com SliceLegend: a barra só mostra as proporções (altura --c-segment-bar-height, ou thin com --c-segment-bar-height-thin) e a lista ao lado dá nome, porcentagem e valor, que leem igual no claro e no escuro."
          >
            <SegmentBarDemo />
          </Demo>
          <Demo
            title="Ranking"
            note="BarList: nome em cima, valor na ponta e uma barra fina (--c-bar-list-height) proporcional ao maior. Cada linha pode levar uma foto ou ícone na frente (leading), como a foto do produto nos Mais vendidos do Início. Verde para o que vendeu, vermelho para onde foi o dinheiro."
          >
            <BarListDemo />
          </Demo>
          <Demo
            title="Bloco de análise"
            note="InsightCard: título pequeno, uma frase com a conclusão (o que o número quer dizer) e o gráfico logo abaixo. Usado em Análise, onde cada bloco responde a uma decisão: compra de flores, escala, entregadores, bairros, clientes."
          >
            <InsightCardDemo />
          </Demo>
        </Section>
      </div>
    </>
  );
}
