import { defineLead } from "@/lib/defineLead";
import type { Piece, Pricing, Tool } from "@/lib/types";

/**
 * Grupo GCT — duas peças, dois fluxos de unboxing:
 *  - A Roda (assemble): 4 setores do Método RODA encaixados em volta do centro.
 *  - Agenda cheia (antes "Raio-X da Agenda"): negatoscópio que acende e enche a agenda semanal.
 * Contato: Matheus. Fonte: docs/Peças para o Grupo GCT a Roda e o Raio-X da Agenda.pdf
 *
 * Regra de comunicação (CFM/OAB): nenhum texto mostra número de resultado ou promete resultado.
 * Dados de clientes da GCT só entram com autorização.
 */

// Flag de preço: mude para true quando os valores abaixo forem os reais.
// PROVISÓRIO: âncoras do PDF (lote de 20: Roda R$100, Raio-X ~R$180, custos [ESTIMATIVA]); o resto é placeholder.
// /p/gct?pricing=1 força a exibição (dev e produção).
const SHOW_PRICING = false;

// Black November: os preços abaixo são os PROMOCIONAIS (os do PDF); o preço "de" (riscado) é ~25% acima, arredondado a R$5.
// Assim a promo não derruba a margem: ela só mostra o desconto sobre uma tabela cheia.
const promo = { label: "Black November", reason: "Desconto de novembro, por tempo limitado.", endsAt: "2026-11-30T23:59:59-03:00" };
const off = (price: number) => Math.ceil((price * 1.25) / 5) * 5;
const tier = (min: number, max: number | undefined, price: number) => ({ min, ...(max ? { max } : {}), price, was: off(price) });

const roda: Tool[] = [
  { label: "Reconhecimento", icon: "eye", color: "#2BA08F",
    represents: "Etapa 1 de 4: o cliente passa a ser reconhecido.",
    meaning: "Etapa 1 do Método RODA: ser reconhecido por quem ainda não conhece o cliente." },
  { label: "Oportunidade", icon: "target", color: "#C96A4B",
    represents: "Etapa 2 de 4: o reconhecimento vira oportunidade.",
    meaning: "Etapa 2 do Método RODA: transformar o reconhecimento em oportunidades de conversa." },
  { label: "Decisão", icon: "check", color: "#F4C04E",
    represents: "Etapa 3 de 4: a decisão de marcar o atendimento.",
    meaning: "Etapa 3 do Método RODA: conduzir a oportunidade até a decisão de agendar." },
  { label: "Amplificação", icon: "megaphone", color: "#9BAE8C",
    represents: "Etapa 4 de 4: quem já é cliente amplifica o método.",
    meaning: "Etapa 4 do Método RODA: ampliar o resultado do método para além do primeiro atendimento." },
];

const rodaPricing: Pricing = {
  show: SHOW_PRICING,
  title: "Preço por Roda",
  tiers: [
    tier(1, 9, 125),
    tier(10, 19, 110),
    tier(20, undefined, 100),
  ],
  promo,
  onDemand: {
    label: "Sob demanda",
    description: "Sem estoque: a cada novo cliente seu, compramos 1 Roda e enviamos.",
    tiers: [tier(1, undefined, 140)],
  },
  note: "Preço por peça, com o nome ou a logo do cliente no centro.",
};

const raioxPricing: Pricing = {
  show: SHOW_PRICING,
  title: "Preço por Agenda",
  tiers: [
    tier(1, 9, 230),
    tier(10, 19, 200),
    tier(20, undefined, 180),
  ],
  promo,
  onDemand: {
    label: "Sob demanda",
    description: "Sem estoque: a cada novo cliente seu, compramos 1 Agenda e enviamos.",
    tiers: [tier(1, undefined, 250)],
  },
  note: "Preço por peça, com título e clipe personalizados.",
};

const pieces: Piece[] = [
  {
    id: "roda",
    name: "A Roda",
    kind: "assemble",
    model: "wheel",
    scene: {
      model: "roda",
      steps: [
        "Chega a roda: logo da GCT no alto, a chamada deles embaixo. Na janela, etapa 1 de 4: Reconhecimento.",
        "Um quarto de volta no disco: Oportunidade. O anel em volta da letra avança.",
        "Mais um quarto: Decisão.",
        "Mais um: Amplificação. O anel fecha. O G do centro fica sempre em pé.",
        "Com o celular encostado no G, o NFC abre a página de ideias para os clientes da GCT.",
      ],
      dur: [3200, 2600, 2400, 2400, 5200],
    },
    center: "G",
    teaser: "As quatro etapas do Método RODA numa roda, com o G da GCT no centro.",
    tools: roda as Piece["tools"],
    copy: {
      eyebrow: "A Roda",
      title: "Quatro etapas. Um método.",
      why: "Um método que só existe em apresentação some depois da reunião. Na mesa, ele fica à vista. Gire a roda e veja cada etapa.",
            headline: "Agenda cheia não é sorte. É método.",
      body: "A Roda já chega pronta e mostra uma etapa por vez: Reconhecimento, Oportunidade, Decisão e Amplificação. Com o celular encostado no G, o NFC abre a página de ideias da GCT.",
      legacyTitle: "Como a Roda será lembrada",
      legacy: [
        "Na mesa do cliente, o método deixa de ser um slide e vira um objeto.",
        "Quem passa pela mesa pergunta o que é, e o cliente explica o Método RODA por você.",
        "O G no centro guarda o NFC: encoste o celular e abre a página de ideias da GCT.",
      ],
      caseStudy: "",
    },
    pricing: rodaPricing,
  },
  {
    id: "raiox", // id mantido: rastreio e utm_content já usam
    name: "A Agenda",
    short: "Agenda",
    kind: "light",
    scene: {
      model: "agenda",
      steps: [
        "Chega a caixa e a placa da agenda vem separada.",
        "A placa entra por cima, como um filme no negatoscópio. Apagada, é uma agenda vazia (SEG a SEX, das 08 às 15).",
        "Um toque no botão acende a luz e a agenda aparece cheia.",
        "Com o celular encostado na barra, o NFC abre a página de ideias para os clientes da GCT.",
      ],
      dur: [2600, 2800, 3200, 5200],
    },
    teaser: "Um negatoscópio de mesa: a placa apagada é uma agenda vazia; acesa, é a agenda cheia.",
    light: {
      title: "AGENDA",
      month: "NOVEMBRO",
      startDay: 0, // 1º de novembro de 2026 cai num domingo
      days: 30,
      free: [27],
      clip: "GCT",
      card: "Acenda.",
      emptyLine: "Novembro, vazio. De frente, ele ainda não mostra nada.",
      litLine: "Horários em todos os dias úteis. E uma única vaga.",
      cardBack: "É isso que a GCT enxerga antes de todo mundo.",
      hintLight: "Arraste para acender",
      next: "Continuar",
    },
    copy: {
      eyebrow: "A Agenda",
      title: "Agenda cheia é método.",
      why: "Diagnóstico estratégico é o que a GCT faz. Por isso a peça é uma caixa de luz, e não um folheto.",
      hintClosed: "Toque na caixa para abrir",
      boxLine: "Dentro, um cartão com uma palavra só.",
      hintPlay: "Arraste a luz até o fim",
      headline: "Enxergar o que ainda não aparece.",
      body: "A placa entra por cima, como um filme no negatoscópio. Apagada, é uma agenda vazia. Um toque no botão acende a luz e mostra a agenda cheia. Com o celular na barra, o NFC abre a página de ideias da GCT.",
      legacyTitle: "Como a Agenda será lembrada",
      legacy: [
        "Fica na mesa do cliente, à vista todo dia.",
        "Quem vê a luz acender quer saber de onde veio, e o cliente conta a história da GCT.",
        "A placa sai pela fenda do topo e pode ser trocada.",
      ],
      caseStudy: "",
    },
    pricing: raioxPricing,
  },
];

export default defineLead({
  slug: "gct",
  name: "GCT",
  person: "Matheus",
  logo: { top: "GCT", bottom: "", bolt: false },
  tools: roda as [Tool, Tool, Tool, Tool],
  // Identidade GCT: fundo #0A070E, texto #F4F0F8, violeta #7B3FC4 → #9B5CE0 → #C9A3F0 (docs/2026-11-26-gct-identidade-visual.md)
  theme: {
    bg: "#0A070E", glow: "#7B3FC4", ink: "#F4F0F8", muted: "#A99FB8",
    accent: "#9B5CE0", onAccent: "#FFFFFF", bolt: "#C9A3F0",
    fontDisplay: "var(--font-gct-display)", fontBody: "var(--font-gct-body)",
  },
  copy: { caseStudy: "" },
  picker: {
    eyebrow: "Duas peças",
    title: "Duas caixas na mesa. Abra uma.",
    body: "Cada uma abre de um jeito. Dá para abrir as duas, na ordem que quiser.",
    hint: "Toque na caixa que quer abrir primeiro",
  },
  pieces,
  combo: {
    label: "Combo",
    description: "1 Roda + 1 Agenda por kit, com a marca do mesmo cliente.",
    pricing: {
      show: SHOW_PRICING,
      unit: "combo",
      title: "Preço por combo",
      tiers: [
        tier(1, 9, 330),
        tier(10, 19, 290),
        tier(20, undefined, 260),
      ],
      promo,
      onDemand: {
        label: "Sob demanda",
        description: "Sem estoque: a cada novo cliente seu, compramos 1 combo e enviamos.",
        tiers: [tier(1, undefined, 360)],
      },
      note: "Menos do que comprar as duas peças separadas.",
    },
  },
  meta: { title: "GCT · Unboxing", description: "Duas caixas. Abra uma. Leva menos de um minuto." },
  // Conversa de 15 min: Cal.com da Camu (src/lib/contact.ts). Pedido: WhatsApp da Camu com empresa + endereço (CEP via ViaCEP).
});
