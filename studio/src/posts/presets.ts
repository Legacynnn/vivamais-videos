import { gradients } from "@/brand";
import type { Format } from "./formats";
import { uid, type ChipLayer, type Frame, type ImageLayer, type Layer, type LogoVariant, type RectLayer, type TextLayer } from "./model";

export function blankFrames(format: Format, base: { width: number; height: number }): Frame[] {
  const { width, height } = base;
  const pad = Math.round(Math.min(width, height) * 0.074);
  const size = Math.round(Math.min(width, height) * 0.09);
  return Array.from({ length: format.frames }, (_, i) => ({
    id: uid("f"),
    name: format.frames > 1 ? `Tela ${i + 1}` : "Capa",
    background: gradients.aurora,
    layers: [
      { id: uid(), type: "logo", name: "Logo", variant: "lockupWhite", x: pad, y: pad, h: Math.max(28, Math.round(size * 0.4)), anchor: "top" },
      {
        id: uid(),
        type: "text",
        name: "Título",
        slot: "Título",
        text: "Escreva o título aqui.",
        font: "display",
        size,
        color: "#FFFFFF",
        x: pad,
        y: height - pad - size * 2,
        w: Math.min(width - pad * 2, 900),
        anchor: "bottom",
      },
    ] satisfies Layer[],
  }));
}

export type Benefit = { label: string; chip: Omit<ChipLayer, "id" | "x" | "y" | "type" | "name"> };

export const BENEFITS: Benefit[] = [
  { label: "Plantão ao vivo", chip: { variant: "pill", title: "Plantão 24h · ao vivo" } },
  { label: "Sem fila", chip: { variant: "pill", title: "Sem sala de espera" } },
  { label: "CRM verificado", chip: { variant: "pill", title: "CRM e RQE no perfil" } },
  { label: "Receita digital", chip: { variant: "pill", title: "Receita digital assinada" } },
  { label: "Médica entrou", chip: { variant: "person", title: "Dra. Júlia entrou", subtitle: "Sua consulta começou", badge: "assets/posts/photos/avatar-julia.webp" } },
  { label: "Posição na fila", chip: { variant: "stat", badge: "Plantão 24h · ao vivo", title: "Você é o 3º", subtitle: "Espera estimada ~5 min" } },
  { label: "Consulta marcada", chip: { variant: "date", badge: "NOV 14", title: "Sexta, às 09:00", subtitle: "Clínica geral · vídeo" } },
  { label: "Pergunta do paciente", chip: { variant: "bubble", tone: "violet", title: "Posso tomar algo pra dor de cabeça?" } },
  { label: "Resposta da Viva", chip: { variant: "bubble", subtitle: "Viva", title: "Me conta há quanto tempo dói\ne se tem febre." } },
  { label: "Botão baixar", chip: { variant: "cta", tone: "violet", title: "Baixe o app" } },
];

export function benefitLayer(benefit: Benefit, x: number, y: number): ChipLayer {
  return { id: uid(), type: "chip", name: benefit.label, x, y, rotate: -3, anchor: "center", ...benefit.chip };
}

type Size = { width: number; height: number };

export type Texture = { label: string; src: string; opacity: number; blend?: ImageLayer["blend"]; light?: boolean };

export const TEXTURES: Texture[] = [
  { label: "Grão", src: "assets/posts/textures/grao.svg", opacity: 0.35, blend: "overlay" },
  { label: "Pontos", src: "assets/posts/textures/pontos.svg", opacity: 0.18 },
  { label: "Pontos violeta (fundo claro)", src: "assets/posts/textures/pontos-violeta.svg", opacity: 0.22, light: true },
  { label: "Cruzes", src: "assets/posts/patterns/cruzes.svg", opacity: 0.14 },
  { label: "Linhas diagonais", src: "assets/posts/textures/linhas.svg", opacity: 0.08 },
  { label: "Grade", src: "assets/posts/textures/grade.svg", opacity: 0.1 },
  { label: "Contornos", src: "assets/posts/textures/contornos.svg", opacity: 0.18 },
  { label: "Arcos", src: "assets/posts/textures/arcos.svg", opacity: 0.14 },
  { label: "Brilhos difusos", src: "assets/posts/textures/bolhas.svg", opacity: 0.7, blend: "screen" },
  { label: "Símbolos", src: "assets/posts/textures/simbolos.svg", opacity: 0.07 },
];

export function textureLayer(texture: Texture, size: Size): ImageLayer {
  return {
    id: uid(),
    type: "image",
    name: `Textura · ${texture.label}`,
    src: texture.src,
    x: 0,
    y: 0,
    w: size.width,
    h: size.height,
    fit: "cover",
    opacity: texture.opacity,
    blend: texture.blend,
    locked: true,
  };
}

const at = <T extends Layer>(layer: T, left: number, top: number, extra: Record<string, string | number> = {}): T =>
  ({ ...layer, x: 0, y: 0, style: { ...layer.style, position: "absolute", left, top, transformOrigin: "0 0", ...extra } }) as T;

const rect = (name: string, w: number | undefined, h: number | undefined, background: string, radius = 0, extra: Partial<RectLayer> = {}): RectLayer => ({ id: uid(), type: "rect", name, x: 0, y: 0, w, h, background, radius, ...extra });

const text = (name: string, value: string, size: number, color: string, extra: Partial<TextLayer> = {}): TextLayer => ({
  id: uid(),
  type: "text",
  name,
  text: value,
  font: "body",
  size,
  color,
  x: 0,
  y: 0,
  ...extra,
});

const photo = (name: string, w: number, h: number, extra: Partial<ImageLayer> = {}): ImageLayer => ({
  id: uid(),
  type: "image",
  name,
  src: "assets/posts/photos/retrato-janela.jpg",
  x: 0,
  y: 0,
  w,
  h,
  fit: "cover",
  ...extra,
});

const logo = (variant: LogoVariant, h: number): Layer => ({ id: uid(), type: "logo", name: "Logo", variant, x: 0, y: 0, h });

const group = (name: string, x: number, y: number, w: number | undefined, h: number | undefined, children: Layer[], extra: Partial<Layer> = {}): Layer =>
  ({ id: uid(), type: "group", name, x, y, w, h, anchor: "center", children, ...extra }) as Layer;

export type FramePreset = { label: string; preview: "dark" | "light"; sample?: Size; build: (size: Size) => Layer[] };

export const FRAME_PRESETS: FramePreset[] = [
  {
    label: "Foto · moldura branca",
    preview: "dark",
    build: ({ width, height }) => [
      group("Moldura · foto", Math.round((width - 560) / 2), Math.round(height * 0.3), 560, 700, [
        at(rect("Moldura", 560, 700, "{white}", 44, { dropShadow: { x: 0, y: 40, blur: 80, color: "{violet.950}/35" } }), 0, 0),
        at(photo("Foto", 532, 672, { radius: 32 }), 14, 14),
      ]),
    ],
  },
  {
    label: "Foto · contorno violeta",
    preview: "dark",
    build: ({ width, height }) => [
      group("Moldura · foto violeta", Math.round((width - 560) / 2), Math.round(height * 0.3), 560, 700, [
        at(rect("Contorno", 560, 700, "{violet.400}", 48), 0, 0),
        at(photo("Foto", 540, 680, { radius: 40 }), 10, 10),
      ]),
    ],
  },
  {
    label: "Polaroid",
    preview: "dark",
    build: ({ width, height }) => [
      group(
        "Moldura · polaroid",
        Math.round((width - 520) / 2),
        Math.round(height * 0.28),
        520,
        620,
        [
          at(rect("Papel", 520, 620, "{white}", 10, { dropShadow: { x: 0, y: 30, blur: 60, color: "{ink.950}/35" } }), 0, 0),
          at(photo("Foto", 472, 472, { radius: 4 }), 24, 24),
          at(text("Legenda", "Equipe cuidada em 2027", 30, "{ink.800}", { font: "display", w: 472, align: "center" }), 24, 534, { width: 472 }),
        ],
        { rotate: -4 },
      ),
    ],
  },
  {
    label: "Selo inclinado (gradiente)",
    preview: "light",
    build: ({ width, height }) => [
      group(
        "Selo",
        Math.round(width * 0.42),
        Math.round(height * 0.62),
        undefined,
        undefined,
        [
          at(rect("Selo · fundo", undefined, undefined, gradients.selo, 14), 0, 0, { inset: 0 }),
          text("Selo · texto", "Sem que a equipe precise\nesperar para ser atendida.", 28, "{white}", { weight: 500, leading: 34, style: { position: "relative" } }),
        ],
        { rotate: -6, style: { display: "flex", padding: "22px 28px", width: "max-content", maxWidth: "460px" } },
      ),
    ],
  },
  {
    label: "Etiqueta de destaque",
    preview: "light",
    build: ({ width, height }) => [
      group(
        "Etiqueta",
        Math.round(width * 0.1),
        Math.round(height * 0.5),
        undefined,
        undefined,
        [
          at(rect("Etiqueta · fundo", undefined, undefined, "{violet.500}", 14), 0, 0, { inset: 0 }),
          text("Etiqueta · texto", "aliviar", 64, "{white}", { font: "display", weight: 500, leading: 72, style: { position: "relative" } }),
        ],
        { rotate: -3, style: { display: "flex", padding: "6px 22px 10px", width: "max-content" } },
      ),
    ],
  },
  {
    label: "Navegador com tela",
    preview: "dark",
    build: ({ width, height }) => [
      group("Navegador", Math.round((width - 1000) / 2), Math.round(height * 0.32), 1000, 660, [
        at(rect("Navegador · moldura", 1000, 660, "{white}", 22, { dropShadow: { x: 0, y: 50, blur: 100, color: "{violet.950}/40" } }), 0, 0),
        at(rect("Navegador · barra", 1000, 46, "{ink.100}", 0, { corners: [22, 22, 0, 0] }), 0, 0),
        at(rect("Navegador · ponto", 12, 12, "{ink.300}", 99), 20, 17),
        at(rect("Navegador · ponto", 12, 12, "{ink.300}", 99), 42, 17),
        at(rect("Navegador · ponto", 12, 12, "{ink.300}", 99), 64, 17),
        at(rect("Navegador · endereço", 380, 28, "{white}", 8), 310, 9),
        at(text("Navegador · url", "app.vivamaisdoc.com.br", 15, "{ink.500}", { w: 380, align: "center" }), 310, 14, { width: 380 }),
        at(photo("Navegador · tela", 1000, 614, { src: "", screen: "painel-empresa--default", fit: "cover", position: "0% 0%", corners: [0, 0, 22, 22] }), 0, 46),
      ]),
    ],
  },
  ...(["escuro", "claro"] as const).map(
    (tone): FramePreset => ({
      label: `Série · topo e rodapé (${tone})`,
      preview: tone === "escuro" ? "dark" : "light",
      sample: { width: 1080, height: 280 },
      build: ({ width, height }) => {
        const ink = tone === "escuro" ? "{white}/70" : "{ink.500}";
        const pad = 60;
        const inner = width - pad * 2;
        return [
          group("Série · cabeçalho", pad, 48, inner, 32, [
            at(text("Série · título", "Viva Mais para empresas", 22, ink, { w: inner - 60 }), 0, 2, { width: inner - 60 }),
            at(logo(tone === "escuro" ? "symbolWhite" : "symbolViolet", 28), inner - 28, 0),
          ], { anchor: "top" }),
          group("Série · rodapé", pad, height - 48 - 28, inner, 28, [
            at(logo(tone === "escuro" ? "wordmarkWhite" : "wordmarkViolet", 22), 0, 3),
            at(logo(tone === "escuro" ? "symbolWhite" : "symbolViolet", 24), Math.round(inner / 2 - 12), 2),
            at(text("Série · assinatura", "Saúde no benefício da equipe", 22, ink, { w: 420, align: "right" }), inner - 420, 2, { width: 420 }),
          ], { anchor: "bottom" }),
        ];
      },
    }),
  ),
];
