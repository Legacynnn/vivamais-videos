import { SAVED_PRESETS } from "@/toolkit/presets";
import { uid, type ChipLayer } from "./model";

export type ChipPreset = { id: string; group: string; label: string; chip: Omit<ChipLayer, "id" | "type" | "name" | "x" | "y"> };

type ChipEffect = NonNullable<ChipLayer["effect"]>;

const stack = (id: string): ChipEffect => {
  const p = SAVED_PRESETS.find((x) => x.id === id);
  return p?.stack ? { effect: "stack", params: {}, stack: structuredClone(p.stack) } : { effect: "meshGradient", params: { frame: 6000 } };
};

const live = "Plantão 24h · ao vivo";

export const CHIP_GROUPS = ["Ao vivo", "Com ícone", "Com foto", "Só texto", "Com efeito"] as const;

export const CHIP_PRESETS: ChipPreset[] = [
  { id: "vivo-branco", group: "Ao vivo", label: "Branco", chip: { variant: "pill", title: live } },
  { id: "vivo-branco-violeta", group: "Ao vivo", label: "Branco, ponto violeta", chip: { variant: "pill", title: live, dot: "violet" } },
  { id: "vivo-violeta", group: "Ao vivo", label: "Violeta", chip: { variant: "pill", title: live, tone: "violet", dot: "white" } },
  { id: "vivo-escuro", group: "Ao vivo", label: "Escuro", chip: { variant: "pill", title: live, tone: "deep", dot: "violet" } },
  { id: "vivo-vidro", group: "Ao vivo", label: "Vidro", chip: { variant: "pill", title: live, tone: "glass", dot: "white" } },
  { id: "vivo-grande", group: "Ao vivo", label: "Grande, com linha 2", chip: { variant: "pill", title: live, subtitle: "Médico online em 5 min", size: "lg", dot: "violet" } },
  { id: "vivo-pequeno", group: "Ao vivo", label: "Pequeno", chip: { variant: "pill", title: live, size: "sm", tone: "tint", dot: "violet" } },

  { id: "icone-video", group: "Com ícone", label: "Vídeo", chip: { variant: "pill", title: "Consulta por vídeo", icon: "VideoCamera" } },
  { id: "icone-relogio", group: "Com ícone", label: "Relógio, violeta", chip: { variant: "pill", title: "Médico online em 5 min", icon: "Clock", tone: "violet" } },
  { id: "icone-receita", group: "Com ícone", label: "Receita, escuro", chip: { variant: "pill", title: "Receita digital assinada", icon: "Prescription", tone: "deep" } },
  { id: "icone-crm", group: "Com ícone", label: "Verificado, tinta", chip: { variant: "pill", title: "CRM e RQE no perfil", icon: "UserCircleCheck", tone: "tint" } },
  { id: "icone-ia", group: "Com ícone", label: "IA, vidro", chip: { variant: "pill", title: "Assistente com IA 24h", icon: "Sparkle", tone: "glass" } },
  { id: "icone-lua", group: "Com ícone", label: "Madrugada, gradiente", chip: { variant: "pill", title: "Atende de madrugada", icon: "Moon", tone: "gradient" } },
  { id: "icone-familia", group: "Com ícone", label: "Família, contorno", chip: { variant: "pill", title: "Para toda a família", icon: "HandHeart", tone: "outline" } },
  { id: "icone-carteira", group: "Com ícone", label: "Desconto, grande", chip: { variant: "pill", title: "Desconto na farmácia", subtitle: "Mostre a receita no balcão", icon: "Wallet", size: "lg" } },

  { id: "foto-medica", group: "Com foto", label: "Médica entrou", chip: { variant: "pill", title: "Dra. Júlia entrou", subtitle: "Sua consulta começou", image: "assets/posts/photos/avatar-julia.webp", size: "lg" } },
  { id: "foto-medica-escuro", group: "Com foto", label: "Médica, escuro", chip: { variant: "pill", title: "Dra. Júlia · Clínica geral", image: "assets/posts/photos/avatar-julia.webp", tone: "deep" } },
  { id: "foto-medica-vidro", group: "Com foto", label: "Médica, vidro", chip: { variant: "pill", title: "Médica online agora", image: "assets/posts/photos/avatar-julia.webp", tone: "glass" } },

  { id: "texto-branco", group: "Só texto", label: "Branco", chip: { variant: "pill", title: "Sem sala de espera", dot: "none" } },
  { id: "texto-violeta", group: "Só texto", label: "Violeta", chip: { variant: "pill", title: "Sem sala de espera", dot: "none", tone: "violet" } },
  { id: "texto-tinta", group: "Só texto", label: "Tinta", chip: { variant: "pill", title: "Sem sala de espera", dot: "none", tone: "tint" } },
  { id: "texto-contorno", group: "Só texto", label: "Contorno violeta", chip: { variant: "pill", title: "Sem sala de espera", dot: "none", tone: "outline-violet" } },
  { id: "texto-contorno-branco", group: "Só texto", label: "Contorno branco", chip: { variant: "pill", title: "Sem sala de espera", dot: "none", tone: "outline" } },

  { id: "efeito-aurora", group: "Com efeito", label: "Aurora", chip: { variant: "pill", title: live, tone: "effect", dot: "white", effect: stack("fundo-aurora-violeta") } },
  { id: "efeito-dither", group: "Com efeito", label: "Dither", chip: { variant: "pill", title: live, tone: "effect", dot: "white", effect: stack("fundo-dither-noturno") } },
  { id: "efeito-malha", group: "Com efeito", label: "Malha, com ícone", chip: { variant: "pill", title: "Consulta por vídeo", icon: "VideoCamera", tone: "effect", effect: { effect: "meshGradient", params: { frame: 9000 } } } },
  { id: "efeito-granulado", group: "Com efeito", label: "Granulado, grande", chip: { variant: "pill", title: live, subtitle: "Médico online em 5 min", size: "lg", tone: "effect", dot: "white", effect: { effect: "grainGradient", params: {} } } },
];

export function chipLayer(preset: ChipPreset, x: number, y: number): ChipLayer {
  return { ...structuredClone(preset.chip), id: uid(), type: "chip", name: preset.chip.title.slice(0, 32), x, y };
}
