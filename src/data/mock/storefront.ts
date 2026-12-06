import {
  storefrontContentSchema,
  type StorefrontContent,
  type StorefrontImage,
} from "@/data/schemas/storefront";

/*
 * Sample storefront content. Reviews, scores, people and addresses are
 * invented: every store here is marked `sample: true`, and the page says so.
 */

const product = (name: string, alt: string): StorefrontImage => ({
  src: `/photos/produto-${name}.webp`,
  alt,
});
const picture = (name: string, alt: string): StorefrontImage => ({
  src: `/photos/${name}.webp`,
  alt,
});

const florDeLis: StorefrontContent = {
  storeId: "store_flor_de_lis",
  sample: true,
  brandLine: "Floricultura na Savassi",
  foundedYear: 2012,
  contact: {
    whatsapp: "5531999999999",
    phone: "(31) 3456-7890",
    instagram: "atelieflordelis",
    street: "Rua Antônio de Albuquerque, 420",
    district: "Savassi",
    cityLine: "Savassi, Belo Horizonte, MG · CEP 30112-010",
    directions: "A duas quadras da Praça da Savassi. Retirada grátis.",
    landmark: "5 minutos a pé da Praça da Savassi",
    mapStreets: [
      "Rua Antônio de Albuquerque",
      "Rua Pernambuco",
      "Av. Getúlio Vargas",
      "Rua Tomé de Souza",
      "Praça da Savassi",
    ],
  },
  florist: {
    name: "Lis",
    avatar: picture("florista", "Lis, florista e dona do ateliê"),
    portrait: picture("florista-retrato", "Lis, florista do ateliê, segurando rosas na loja"),
    intro:
      "Sou a Lis, florista e dona do ateliê desde 2012. Se a sua dúvida não estiver aqui, me chama.",
    replyTime: "Respondo em até 10 minutos, das 8h às 19h",
    nudge: "Ficou em dúvida entre dois buquês? Me chama que eu te ajudo a escolher.",
  },
  reviewsSummary: { score: 4.9, count: 812, distribution: [91, 6, 2, 0.5, 0.8] },
  deliveryArea: "em BH e Nova Lima",
  openingHours: [
    { label: "Segunda a sexta", weekdays: [1, 2, 3, 4, 5], opens: 8, closes: 19 },
    { label: "Sábado", weekdays: [6], opens: 8, closes: 17 },
    { label: "Domingo e feriados", weekdays: [0], opens: 8, closes: 12 },
  ],
  hero: [
    {
      id: "buques",
      label: "Buquês do dia",
      title: "Flores frescas na porta de quem você ama.",
      text: "Cada buquê é montado na hora, aqui na Savassi, e pedindo até as 15h chega no mesmo dia. Você escolhe no site e acompanha o pedido até a entrega.",
      image: picture(
        "destaque-buques",
        "Florista amarrando um buquê de rosas cor-de-rosa e lisianthus brancos em papel kraft, na bancada do ateliê",
      ),
      focus: { wide: "72% 50%", narrow: "86% 55%" },
      action: { label: "Ver os buquês" },
      whatsappMessage: "Olá! Vim pelo site e quero ajuda para escolher um presente.",
    },
    {
      id: "cafe",
      label: "Cestas de café da manhã",
      title: "Um café da manhã com flores para começar o dia junto.",
      text: "Croissants, frutas, suco, geleia e um buquê pequeno, numa cesta de palha que fica de presente. É só escolher o turno da manhã na cesta.",
      image: picture(
        "destaque-cafe",
        "Cesta de palha com croissants, geleias, suco de laranja, frutas, café e um pequeno buquê de flores",
      ),
      focus: { wide: "70% 55%", narrow: "80% 60%" },
      action: { label: "Ver cestas e kits", categoryId: "cestas" },
      whatsappMessage: "Olá! Vim pelo site e quero saber das cestas de café da manhã.",
    },
    {
      id: "rosas",
      label: "Rosas vermelhas",
      title: "Rosas vermelhas para dizer o que não cabe numa mensagem.",
      text: "Buquês de rosas em vários tamanhos, com o cartão escrito à mão pela florista. Dá para juntar bombons, vinho ou um ursinho na hora de pedir.",
      image: picture(
        "destaque-rosas",
        "Buquê de rosas vermelhas embrulhado em papel kraft, com um cartão e pétalas soltas sobre a mesa",
      ),
      focus: { wide: "70% 50%", narrow: "80% 50%" },
      action: { label: "Ver as rosas", categoryId: "rosas" },
      whatsappMessage: "Olá! Vim pelo site e quero um buquê de rosas vermelhas.",
    },
    {
      id: "plantas",
      label: "Plantas e orquídeas",
      title: "Plantas e orquídeas que continuam bonitas por meses.",
      text: "Para quem prefere um presente que dura, ou para deixar a mesa do escritório mais viva. Cada vaso vai com instruções simples de cuidado.",
      image: picture(
        "destaque-plantas",
        "Orquídea branca, samambaia e suculentas em vasos de cerâmica numa prateleira perto da janela",
      ),
      focus: { wide: "75% 50%", narrow: "88% 55%" },
      action: { label: "Ver as plantas", categoryId: "plantas" },
      whatsappMessage: "Olá! Vim pelo site e quero ajuda para escolher uma planta.",
    },
  ],
  perks: [
    { icon: "camera", title: "Foto antes", text: "Você aprova o buquê pronto" },
    { icon: "pen", title: "Cartão à mão", text: "Escrito pela florista, grátis" },
    { icon: "card", title: "3x sem juros", text: "Pix ou cartão no pedido" },
    { icon: "shield", title: "Entrega anônima", text: "Se você quiser surpresa" },
  ],
  quizTeaser: {
    title: "Não sabe o que escolher?",
    text: "Responda 4 perguntas sobre a ocasião, a pessoa e o orçamento, e a gente indica os presentes certos.",
    action: "Descobrir o presente ideal",
    images: [
      product("girassois", "Buquê de girassóis"),
      product("rose", "Buquê de rosas rosé"),
      product("cafe", "Cesta de café da manhã"),
    ],
  },
  categories: [
    { id: "rosas", name: "Rosas", image: product("rosas24", "Buquê de rosas vermelhas") },
    { id: "campo", name: "Do campo", image: product("cosmos", "Buquê de flores do campo") },
    { id: "cestas", name: "Cestas e kits", image: product("cafe", "Cesta de café da manhã") },
    { id: "plantas", name: "Plantas", image: product("orquidea", "Orquídea branca") },
    { id: "arranjos", name: "Arranjos", image: product("tulipas", "Tulipas em vaso de vidro") },
    {
      id: "condolencias",
      name: "Condolências",
      image: product("coroa", "Coroa de flores brancas"),
    },
  ],
  catalog: {
    title: "Escolha o presente",
    text: "O preço mostrado é o do tamanho indicado. Ao abrir o produto você troca o tamanho, junta bombons, vinho ou ursinho e escreve o cartão.",
  },
  howItWorks: {
    title: "Do seu celular até a porta de quem você ama",
    text: "Sem cadastro e sem complicação. Do outro lado do pedido sou eu, a Lis, ou a Bia aqui da bancada.",
    steps: [
      {
        title: "Você escolhe aqui",
        text: "Monte a cesta com calma: tamanho, extras e o recado do cartão, antes de falar com a gente.",
        image: product("rose", "Buquê de rosas rosé no papel kraft"),
        note: {
          heading: "Sua cesta",
          text: "1x Buquê Rosé, tamanho M\nCartão: “Feliz aniversário, mãe!”",
        },
      },
      {
        title: "A gente confirma",
        text: "O pedido chega na bancada na hora. A gente costuma responder em menos de 10 minutos.",
        note: { text: "" },
        chat: [
          { from: "customer", text: "Oi! Pedi o Buquê Rosé M para hoje à tarde 🌷", time: "13:58" },
          {
            from: "store",
            text: "Oi, Ana! Anotado. Tenho rosas lindas que chegaram hoje cedo. Já começo a montar 😊",
            time: "14:03",
          },
        ],
      },
      {
        title: "Você vê antes",
        text: "Monto na bancada e te mando a foto do buquê pronto antes de sair para a entrega.",
        image: picture("passo-bancada", "Florista amarrando um buquê com barbante na bancada"),
        note: { text: "Ficou assim! Já está saindo para a entrega 💚", time: "14:31" },
      },
      {
        title: "Chega no mesmo dia",
        text: "O Zé leva de carro e te avisa na hora em que a pessoa recebe.",
        image: picture("passo-entrega", "Buquê sendo entregue na porta"),
        note: { text: "Entregue para a Helena às 16:05. Ela amou! 🥹", time: "16:06" },
      },
    ],
  },
  reviews: [
    {
      id: "lis-rev-1",
      author: "Mariana Andrade",
      meta: "Local Guide · 38 avaliações · 112 fotos",
      when: "há 4 dias",
      stars: 5,
      isNew: true,
      text: "Pedi às 14h pro aniversário da minha mãe e às 17h ela me ligou chorando kkk. O buquê veio ainda mais bonito que a foto que a Lis me mandou. Já virei cliente.",
      photos: [product("rose", "Foto do buquê recebido")],
      reply: "Mariana, que alegria! Manda um beijo pra sua mãe. Até a próxima 🌷",
    },
    {
      id: "lis-rev-2",
      author: "Ricardo Fonseca",
      meta: "12 avaliações",
      when: "há 2 semanas",
      stars: 5,
      text: "Precisei de uma coroa às pressas para o velório do meu tio no Bonfim. Chegou no horário, faixa certinha, e me trataram com muito cuidado num dia bem difícil. Obrigado.",
    },
    {
      id: "lis-rev-3",
      author: "Lucas Carvalho",
      meta: "Local Guide · 64 avaliações",
      when: "há 3 semanas",
      stars: 5,
      text: "Montei o kit com vinho pelo site em dois minutos. Pedi entrega anônima e minha namorada passou o dia tentando descobrir quem mandou 😂",
      photos: [product("vinho", "Foto do kit recebido")],
    },
    {
      id: "lis-rev-4",
      author: "Fernanda Lima",
      meta: "5 avaliações",
      when: "há 1 mês",
      stars: 4,
      text: "Flores lindas e duraram mais de uma semana. Só tirei uma estrela porque a entrega atrasou uns 40 minutos, mas me avisaram antes.",
      reply:
        "Oi, Fernanda! Obrigada pelo retorno sincero. Naquele dia o trânsito na Contorno travou tudo, já ajustamos as rotas da tarde. Conta com a gente 💚",
    },
    {
      id: "lis-rev-5",
      author: "Clínica Vértice",
      meta: "3 avaliações",
      when: "há 2 meses",
      stars: 5,
      text: "Temos a assinatura quinzenal na recepção há dois anos. Toda segunda chega algo diferente e os pacientes sempre comentam.",
      photos: [
        product("tulipas", "Tulipas na recepção"),
        product("orquidea", "Orquídea na recepção"),
      ],
    },
    {
      id: "lis-rev-6",
      author: "Thiago M.",
      meta: "Local Guide · 21 avaliações",
      when: "há 2 meses",
      stars: 5,
      text: "Fui buscar na loja e a Lis me deixou escolher flor por flor. Atendimento de floricultura de bairro mesmo, do jeito que quase não existe mais.",
    },
  ],
  visit: {
    eyebrow: "Visite a loja",
    storefrontPhoto: picture("fachada", "Fachada do ateliê com flores na porta"),
  },
  faq: {
    title: "Perguntas que eu mais ouço no balcão",
    topics: [
      {
        id: "entrega",
        label: "Entrega",
        items: [
          {
            question: "Pedi agora, chega hoje?",
            answer:
              "Se o pedido fechar até as 15h, chega sim. Passou do horário? Vai amanhã cedinho, no primeiro carro.",
          },
          {
            question: "Vocês entregam no meu bairro?",
            answer:
              "Em toda BH e Nova Lima. Na Zona Sul custa R$ 15 e sai de graça acima de R$ 200. No resto de BH é R$ 25 e em Nova Lima, R$ 35. Se preferir buscar, a loja fica a duas quadras da Praça da Savassi.",
          },
          {
            question: "E se a pessoa não estiver em casa?",
            answer:
              "A gente te liga antes de voltar com as flores. Dá para deixar na portaria, com um vizinho, ou eu tento de novo no mesmo dia sem cobrar nada a mais.",
          },
          {
            question: "Dá para mandar sem a pessoa saber que fui eu?",
            answer:
              "Dá, e eu adoro esses pedidos. Marque “entrega anônima” na cesta e o cartão vai sem o seu nome. Se perguntarem, eu não conto.",
          },
        ],
      },
      {
        id: "pagamento",
        label: "Pagamento",
        items: [
          {
            question: "Como eu pago?",
            answer:
              "No Pix ou no cartão, na hora de fechar o pedido. Assim que o buquê fica pronto eu te mando a foto.",
          },
          {
            question: "Dá para parcelar?",
            answer: "No cartão, em até 3x sem juros. Na loja eu também aceito dinheiro.",
          },
          {
            question: "Empresa pode pedir com nota fiscal?",
            answer:
              "Pode. A gente emite nota e faz pedidos mensais para recepção e presentes de cliente. Me chama no WhatsApp que eu monto o orçamento.",
          },
        ],
      },
      {
        id: "cuidados",
        label: "Flores e cuidados",
        items: [
          {
            question: "Quanto tempo as flores duram?",
            answer:
              "Rosas e lírios ficam bonitos de 5 a 7 dias. Cravos passam de 10. Vai um sachê de nutriente junto: coloque na água e corte a ponta dos cabos a cada dois dias.",
          },
          {
            question: "O buquê vai ser igual à foto do site?",
            answer:
              "Bem parecido, mas nunca idêntico. Eu uso o que chegou de mais bonito do Ceasa naquela manhã. Se faltar alguma flor, te aviso antes e sugiro a troca.",
          },
          {
            question: "Posso escolher as cores?",
            answer:
              "Pode. Me diga a cor preferida da pessoa, ou a que ela não gosta, que também ajuda muito.",
          },
        ],
      },
      {
        id: "especiais",
        label: "Pedidos especiais",
        items: [
          {
            question: "Vocês fazem coroa para velório?",
            answer:
              "Fazemos, com todo o cuidado. As coroas saem em até 3 horas para os velórios de BH, com a faixa escrita do jeito que você pedir.",
          },
          {
            question: "Fazem casamento e evento?",
            answer:
              "Faço buquê de noiva, arranjos de mesa e decoração pequena. Para datas assim, me chame com umas três semanas de antecedência.",
          },
          {
            question: "Tem assinatura de flores?",
            answer:
              "Tem, mensal ou quinzenal, com flores da estação e o vaso de vidro de presente na primeira entrega. Dá para pausar quando quiser.",
          },
        ],
      },
    ],
  },
  cardSuggestions: [
    {
      label: "Aniversário",
      text: "Feliz aniversário! Que seu dia seja tão bonito quanto essas flores.",
    },
    { label: "Amor", text: "Só pra lembrar que eu te amo." },
    { label: "Desculpas", text: "Desculpa. Você é importante demais pra mim." },
    { label: "Melhoras", text: "Melhoras! Estou torcendo por você." },
    { label: "Agradecer", text: "Obrigada por tudo, de coração." },
  ],
  paymentNote: "Pix ou cartão em até 3x sem juros",
  legalLine: "© 2026 Ateliê Flor de Lis · CNPJ 00.000.000/0001-00",
};

/**
 * The two older sample stores share the structure of the reference and
 * change what a real store would: name, place, people, photos and texts.
 */
const amaryllis: StorefrontContent = {
  ...florDeLis,
  storeId: "store_amaryllis",
  brandLine: "Arranjos em Moema",
  foundedYear: 2016,
  contact: {
    whatsapp: "5511988887777",
    phone: "(11) 3051-2040",
    instagram: "amaryllisarranjos",
    street: "Alameda dos Arapanés, 318",
    district: "Moema",
    cityLine: "Moema, São Paulo, SP · CEP 04524-001",
    directions: "A três quadras do Parque Ibirapuera. Retirada grátis.",
    landmark: "8 minutos a pé do metrô Moema",
    mapStreets: [
      "Alameda dos Arapanés",
      "Av. Ibirapuera",
      "Alameda Jauaperi",
      "Av. Moema",
      "Praça Nossa Senhora Aparecida",
    ],
  },
  florist: {
    name: "Camila",
    avatar: picture("florista", "Camila, florista da Amaryllis"),
    portrait: picture("florista-retrato", "Camila, florista da Amaryllis, segurando rosas"),
    intro:
      "Sou a Camila, florista e dona da Amaryllis desde 2016. Se a sua dúvida não estiver aqui, me chama.",
    replyTime: "Respondo em até 15 minutos, das 8h às 18h",
    nudge: "Ficou em dúvida entre dois arranjos? Me chama que eu te ajudo a escolher.",
  },
  reviewsSummary: { score: 4.8, count: 436, distribution: [86, 9, 3, 1, 1] },
  deliveryArea: "em São Paulo",
  openingHours: [
    { label: "Segunda a sexta", weekdays: [1, 2, 3, 4, 5], opens: 8, closes: 18 },
    { label: "Sábado", weekdays: [6], opens: 8, closes: 14 },
  ],
  hero: [
    {
      id: "arranjos",
      label: "Arranjos do dia",
      title: "Arranjos feitos à mão para os dias que importam.",
      text: "Flores frescas montadas na hora, em Moema, e pedindo até as 14h a entrega sai no mesmo dia. Você escolhe o dia e o turno.",
      image: picture(
        "destaque-rosas",
        "Buquê de rosas vermelhas embrulhado em papel kraft, com um cartão e pétalas soltas sobre a mesa",
      ),
      focus: { wide: "70% 50%", narrow: "80% 50%" },
      action: { label: "Ver os buquês", categoryId: "buques" },
      whatsappMessage: "Olá! Vim pelo site e quero ajuda para escolher um arranjo.",
    },
    {
      id: "plantas",
      label: "Plantas e orquídeas",
      title: "Orquídeas e plantas que duram muito além da data.",
      text: "Vasos de cerâmica prontos para presentear, com guia de cuidados e cartão escrito à mão.",
      image: picture(
        "destaque-plantas",
        "Orquídea branca, samambaia e suculentas em vasos de cerâmica numa prateleira perto da janela",
      ),
      focus: { wide: "75% 50%", narrow: "88% 55%" },
      action: { label: "Ver as plantas", categoryId: "plantas" },
      whatsappMessage: "Olá! Vim pelo site e quero ajuda para escolher uma planta.",
    },
    {
      id: "bancada",
      label: "Feito na bancada",
      title: "Cada pedido passa pelas mãos de uma florista.",
      text: "Nada de buquê pronto na geladeira. A gente monta o seu com o que chegou de mais bonito no dia.",
      image: picture(
        "destaque-buques",
        "Florista amarrando um buquê de rosas cor-de-rosa e lisianthus brancos em papel kraft",
      ),
      focus: { wide: "72% 50%", narrow: "86% 55%" },
      action: { label: "Ver o catálogo" },
      whatsappMessage: "Olá! Vim pelo site e quero fazer um pedido.",
    },
  ],
  quizTeaser: {
    ...florDeLis.quizTeaser,
    images: [
      product("paixao", "Buquê de rosas e lírios"),
      product("orquidea", "Orquídea branca"),
      product("vinho", "Caixa com flores e espumante"),
    ],
  },
  categories: [
    {
      id: "buques",
      name: "Buquês",
      image: product("paixao", "Buquê de rosas e lírios"),
      types: ["bouquet"],
    },
    {
      id: "arranjos",
      name: "Arranjos",
      image: product("lavanda", "Arranjo em pote de vidro"),
      types: ["arrangement"],
    },
    {
      id: "plantas",
      name: "Plantas",
      image: product("orquidea", "Orquídea branca"),
      types: ["plant"],
    },
    {
      id: "presentes",
      name: "Cestas e presentes",
      image: product("pelucia", "Cesta com ursinho e flores"),
      types: ["gift"],
    },
  ],
  catalog: {
    title: "Escolha o presente",
    text: "O preço mostrado é o do menor tamanho. Ao abrir o produto você troca o tamanho, junta bombons ou espumante e escreve o cartão.",
  },
  howItWorks: {
    title: "Do seu celular até a porta de quem você ama",
    text: "Sem cadastro e sem complicação. Do outro lado do pedido sou eu, a Camila, ou alguém da nossa bancada.",
    steps: florDeLis.howItWorks.steps.map((step, index) =>
      index === 0
        ? {
            ...step,
            image: product("paixao", "Buquê de rosas e lírios no papel kraft"),
            note: {
              heading: "Sua cesta",
              text: "1x Buquê Amaryllis, tamanho Médio\nCartão: “Feliz aniversário, mãe!”",
            },
          }
        : index === 1
          ? {
              ...step,
              chat: [
                { from: "customer" as const, text: "Oi! Pedi o Buquê Amaryllis 🌺", time: "10:12" },
                {
                  from: "store" as const,
                  text: "Oi, Ana! Anotado. As amarílis chegaram hoje cedo. Já começo a montar 😊",
                  time: "10:20",
                },
              ],
            }
          : index === 3
            ? { ...step, text: "Nosso entregador leva e te avisa na hora em que a pessoa recebe." }
            : step,
    ),
  },
  reviews: [
    {
      id: "ama-rev-1",
      author: "Juliana Prado",
      meta: "Local Guide · 22 avaliações",
      when: "há 1 semana",
      stars: 5,
      isNew: true,
      text: "Pedi de manhã para o aniversário de casamento e chegou antes do almoço. O arranjo era ainda mais bonito ao vivo.",
      photos: [product("paixao", "Foto do buquê recebido")],
      reply: "Juliana, obrigada pelo carinho! Parabéns ao casal 🌺",
    },
    {
      id: "ama-rev-2",
      author: "Marcos Vieira",
      meta: "8 avaliações",
      when: "há 3 semanas",
      stars: 5,
      text: "Atendimento atencioso do começo ao fim. Mandaram a foto antes de sair para a entrega, como prometido.",
    },
    {
      id: "ama-rev-3",
      author: "Escritório Brandão",
      meta: "4 avaliações",
      when: "há 1 mês",
      stars: 5,
      text: "Compramos orquídeas para a recepção todo mês. Sempre chegam impecáveis e com o guia de cuidados.",
      photos: [product("orquidea", "Orquídea na recepção")],
    },
    {
      id: "ama-rev-4",
      author: "Renata S.",
      meta: "15 avaliações",
      when: "há 2 meses",
      stars: 4,
      text: "Flores muito frescas. A entrega chegou no fim do turno, mas dentro do combinado.",
      reply: "Oi, Renata! Obrigada pelo retorno. Estamos reforçando as rotas da tarde 💚",
    },
  ],
  faq: {
    title: "Perguntas que eu mais ouço no balcão",
    topics: [
      {
        id: "entrega",
        label: "Entrega",
        items: [
          {
            question: "Pedi agora, chega hoje?",
            answer:
              "Se o pedido fechar até as 14h, chega sim, de segunda a sábado. Depois disso, vai no primeiro turno do dia seguinte.",
          },
          {
            question: "Vocês entregam no meu bairro?",
            answer:
              "Entregamos em Moema, Vila Mariana, Itaim Bibi, Pinheiros e Santana. A taxa aparece na cesta assim que você escolhe o bairro.",
          },
          {
            question: "E se a pessoa não estiver em casa?",
            answer:
              "A gente te liga antes de voltar com as flores. Dá para deixar na portaria ou tentar de novo no mesmo dia.",
          },
        ],
      },
      {
        id: "pagamento",
        label: "Pagamento",
        items: [
          {
            question: "Como eu pago?",
            answer: "No Pix ou no cartão, na hora de fechar o pedido, em até 3x sem juros.",
          },
          {
            question: "Empresa pode pedir com nota fiscal?",
            answer: "Pode. Emitimos nota e fazemos pedidos mensais para recepção e eventos.",
          },
        ],
      },
      {
        id: "cuidados",
        label: "Flores e cuidados",
        items: [
          {
            question: "Quanto tempo as flores duram?",
            answer:
              "De 5 a 7 dias, trocando a água e cortando a ponta dos cabos a cada dois dias. Vai um sachê de nutriente junto.",
          },
          {
            question: "O arranjo vai ser igual à foto do site?",
            answer:
              "Bem parecido, mas nunca idêntico. Usamos as flores mais bonitas do dia e avisamos antes se precisar trocar alguma.",
          },
        ],
      },
    ],
  },
  legalLine: "© 2026 Amaryllis Arranjos · CNPJ 00.000.000/0001-00",
};

const jardimAurora: StorefrontContent = {
  ...amaryllis,
  storeId: "store_jardim_aurora",
  brandLine: "Flores no Batel",
  foundedYear: 2021,
  contact: {
    whatsapp: "5541977776666",
    phone: "(41) 3222-1090",
    instagram: "jardimaurora",
    street: "Rua Coronel Dulcídio, 775",
    district: "Batel",
    cityLine: "Batel, Curitiba, PR · CEP 80420-170",
    directions: "Ao lado da Praça da Espanha. Retirada grátis.",
    landmark: "2 minutos a pé da Praça da Espanha",
    mapStreets: [
      "Rua Coronel Dulcídio",
      "Av. do Batel",
      "Rua Bispo Dom José",
      "Al. Dom Pedro II",
      "Praça da Espanha",
    ],
  },
  florist: {
    name: "Rodrigo",
    avatar: picture("florista", "Rodrigo, florista do Jardim Aurora"),
    portrait: picture("florista-retrato", "Florista do Jardim Aurora segurando rosas na loja"),
    intro:
      "Sou o Rodrigo, e abri o Jardim Aurora em 2021. Se a sua dúvida não estiver aqui, me chama.",
    replyTime: "Respondo em até 10 minutos, das 9h às 20h",
    nudge: "Ficou em dúvida entre dois buquês? Me chama que eu te ajudo a escolher.",
  },
  reviewsSummary: { score: 4.8, count: 127, distribution: [88, 8, 2, 1, 1] },
  deliveryArea: "em Curitiba",
  openingHours: [
    { label: "Segunda a sábado", weekdays: [1, 2, 3, 4, 5, 6], opens: 9, closes: 20 },
    { label: "Domingo", weekdays: [0], opens: 9, closes: 14 },
  ],
  hero: [
    {
      id: "girassois",
      label: "Flores do dia",
      title: "Flores frescas, entrega no mesmo dia.",
      text: "Buquês alegres montados na hora, no Batel. Pedindo até as 17h, chega hoje em Curitiba.",
      image: picture(
        "destaque-buques",
        "Florista amarrando um buquê de rosas cor-de-rosa e lisianthus brancos em papel kraft",
      ),
      focus: { wide: "72% 50%", narrow: "86% 55%" },
      action: { label: "Ver os buquês", categoryId: "buques" },
      whatsappMessage: "Olá! Vim pelo site e quero ajuda para escolher um buquê.",
    },
    {
      id: "cafe",
      label: "Cestas e kits",
      title: "Um presente completo para começar o dia sorrindo.",
      text: "Kits com flores, doces e pelúcia, prontos para entregar com cartão escrito à mão.",
      image: picture(
        "destaque-cafe",
        "Cesta de palha com croissants, geleias, suco de laranja, frutas, café e um pequeno buquê de flores",
      ),
      focus: { wide: "70% 55%", narrow: "80% 60%" },
      action: { label: "Ver cestas e kits", categoryId: "presentes" },
      whatsappMessage: "Olá! Vim pelo site e quero saber dos kits.",
    },
    {
      id: "plantas",
      label: "Plantas",
      title: "Plantas fáceis de cuidar para quem está começando.",
      text: "Vasos prontos para a mesa de trabalho ou a sala, com instruções simples de rega.",
      image: picture(
        "destaque-plantas",
        "Orquídea branca, samambaia e suculentas em vasos de cerâmica numa prateleira perto da janela",
      ),
      focus: { wide: "75% 50%", narrow: "88% 55%" },
      action: { label: "Ver as plantas", categoryId: "plantas" },
      whatsappMessage: "Olá! Vim pelo site e quero ajuda para escolher uma planta.",
    },
  ],
  quizTeaser: {
    ...florDeLis.quizTeaser,
    images: [
      product("tulipas", "Tulipas amarelas"),
      product("girassois", "Buquê de girassóis"),
      product("chocolates", "Kit com flores e doces"),
    ],
  },
  categories: [
    {
      id: "buques",
      name: "Buquês",
      image: product("girassois", "Buquê de girassóis"),
      types: ["bouquet"],
    },
    {
      id: "arranjos",
      name: "Arranjos",
      image: product("cravina", "Arranjo colorido"),
      types: ["arrangement"],
    },
    {
      id: "plantas",
      name: "Plantas",
      image: product("suculentas", "Vasos de suculentas"),
      types: ["plant"],
    },
    {
      id: "presentes",
      name: "Cestas e kits",
      image: product("chocolates", "Kit com flores e doces"),
      types: ["gift"],
    },
  ],
  catalog: {
    title: "Escolha o presente",
    text: "O preço mostrado é o do menor tamanho. Ao abrir o produto você troca o tamanho, junta brigadeiros ou pelúcia e escreve o cartão.",
  },
  howItWorks: {
    title: "Do seu celular até a porta de quem você ama",
    text: "Sem cadastro e sem complicação. Do outro lado do pedido sou eu, o Rodrigo, ou alguém da nossa bancada.",
    steps: amaryllis.howItWorks.steps.map((step, index) =>
      index === 0
        ? {
            ...step,
            image: product("girassois", "Buquê de girassóis no papel kraft"),
            note: {
              heading: "Sua cesta",
              text: "1x Girassóis do Dia, tamanho Médio\nCartão: “Parabéns pela conquista!”",
            },
          }
        : index === 1
          ? {
              ...step,
              chat: [
                {
                  from: "customer" as const,
                  text: "Oi! Pedi os Girassóis do Dia 🌻",
                  time: "15:40",
                },
                {
                  from: "store" as const,
                  text: "Oi, Ana! Anotado. Já começo a montar e sai ainda hoje 😊",
                  time: "15:46",
                },
              ],
            }
          : step,
    ),
  },
  reviews: [
    {
      id: "aur-rev-1",
      author: "Bianca Nogueira",
      meta: "Local Guide · 17 avaliações",
      when: "há 5 dias",
      stars: 5,
      isNew: true,
      text: "Pedi às 16h e chegou antes das 19h. Os girassóis estavam enormes e a minha amiga amou.",
      photos: [product("girassois", "Foto do buquê recebido")],
      reply: "Bianca, que bom! Volte sempre 🌻",
    },
    {
      id: "aur-rev-2",
      author: "Felipe Antunes",
      meta: "6 avaliações",
      when: "há 2 semanas",
      stars: 5,
      text: "Site simples, escolhi tudo em poucos minutos e ainda mandaram a foto antes de entregar.",
    },
    {
      id: "aur-rev-3",
      author: "Carol M.",
      meta: "11 avaliações",
      when: "há 1 mês",
      stars: 5,
      text: "O kit com brigadeiros é uma graça. Já pedi três vezes para datas diferentes.",
      photos: [product("chocolates", "Foto do kit recebido")],
    },
  ],
  faq: {
    title: "Perguntas que eu mais ouço no balcão",
    topics: [
      {
        id: "entrega",
        label: "Entrega",
        items: [
          {
            question: "Pedi agora, chega hoje?",
            answer:
              "Se o pedido fechar até as 17h, chega sim, todos os dias. Depois disso, vai no primeiro turno do dia seguinte.",
          },
          {
            question: "Vocês entregam no meu bairro?",
            answer:
              "Entregamos no Centro, Batel, Água Verde e Cabral. A taxa aparece na cesta assim que você escolhe o bairro.",
          },
        ],
      },
      {
        id: "pagamento",
        label: "Pagamento",
        items: [
          {
            question: "Como eu pago?",
            answer: "No Pix ou no cartão, na hora de fechar o pedido, em até 3x sem juros.",
          },
        ],
      },
      {
        id: "cuidados",
        label: "Flores e cuidados",
        items: [
          {
            question: "Quanto tempo as flores duram?",
            answer:
              "De 5 a 7 dias, trocando a água a cada dois dias. Girassóis gostam de vaso alto e pouca água.",
          },
        ],
      },
    ],
  },
  legalLine: "© 2026 Jardim Aurora · CNPJ 00.000.000/0001-00",
};

export const mockStorefrontContent: readonly StorefrontContent[] = [
  florDeLis,
  amaryllis,
  jardimAurora,
].map((content) => storefrontContentSchema.parse(content));
