import type * as React from "react";
import * as S from "@paper-design/shaders-react";
import type { BlendMode } from "@/posts/model";

export type ParamValue = number | string | boolean | string[];
export type EffectParams = Record<string, ParamValue>;

type Base = { key: string; label: string };
export type ParamDef =
  | (Base & { kind: "number"; min: number; max: number; step?: number })
  | (Base & { kind: "color" })
  | (Base & { kind: "colors"; max?: number })
  | (Base & { kind: "stops" })
  | (Base & { kind: "enum"; options: { value: string; label: string }[] })
  | (Base & { kind: "bool" })
  | (Base & { kind: "image" })
  | (Base & { kind: "text" });

export type EffectGroup = "gradiente" | "textura" | "imagem" | "camada";

export const GROUPS: { id: EffectGroup; label: string; note: string }[] = [
  { id: "gradiente", label: "Gradientes", note: "Fundos de cor: malha, radial, granulado e gradiente próprio" },
  { id: "textura", label: "Texturas e padrões", note: "Ruído, dither, pontos, ondas, luz" },
  { id: "imagem", label: "Imagem", note: "Dither, meio-tom, ASCII e vidro sobre foto ou logo" },
  { id: "camada", label: "Camadas", note: "Cor, brilho, grão, vinheta, linhas e padrão de símbolo pra empilhar" },
];

export type EffectDef = {
  id: string;
  label: string;
  group: EffectGroup;
  note: string;
  Component?: React.ComponentType<Record<string, unknown>>;
  presets?: { name: string; params: Record<string, unknown> }[];
  params: ParamDef[];
  brand: EffectParams;
  animated: boolean;
  sizing: boolean;
  css?: boolean;
  blend?: BlendMode;
};

const n = (key: string, label: string, min: number, max: number, step = 0.01): ParamDef => ({ key, label, kind: "number", min, max, step });
const c = (key: string, label: string): ParamDef => ({ key, label, kind: "color" });
const cs = (label = "Cores", max = 10): ParamDef => ({ key: "colors", label, kind: "colors", max });
const e = (key: string, label: string, values: string[] | Record<string, string>): ParamDef => ({
  key,
  label,
  kind: "enum",
  options: Array.isArray(values) ? values.map((v) => ({ value: v, label: v })) : Object.entries(values).map(([value, label]) => ({ value, label })),
});
const b = (key: string, label: string): ParamDef => ({ key, label, kind: "bool" });
const img = (label = "Imagem"): ParamDef => ({ key: "image", label, kind: "image" });

const grain = [n("grainMixer", "Grão (mistura)", 0, 1), n("grainOverlay", "Grão (sobreposto)", 0, 1)];

const DITHER_TYPES = { random: "Aleatório", "2x2": "Bayer 2×2", "4x4": "Bayer 4×4", "8x8": "Bayer 8×8" };
const SHAPES_OBJ = { none: "Nenhuma", circle: "Círculo", daisy: "Flor", diamond: "Losango", metaballs: "Metaballs" };

const ui = <T,>(v: T) => v as unknown as React.ComponentType<Record<string, unknown>>;

export const SIZING_PARAMS: ParamDef[] = [
  e("fit", "Encaixe", { cover: "Preencher", contain: "Caber", none: "Original" }),
  n("scale", "Escala", 0.05, 4),
  n("rotation", "Rotação", 0, 360, 1),
  n("offsetX", "Deslocar X", -1, 1),
  n("offsetY", "Deslocar Y", -1, 1),
];

export const MOTION_PARAMS: ParamDef[] = [n("speed", "Velocidade", 0, 3), n("frame", "Quadro (ms)", 0, 60000, 10)];

export const ASCII_SETS: Record<string, { label: string; chars: string }> = {
  classico: { label: "Clássico", chars: " .:-=+*#%@" },
  blocos: { label: "Blocos", chars: " ░▒▓█" },
  pontos: { label: "Pontos", chars: " ·•●" },
  binario: { label: "Binário", chars: " 01" },
  cruz: { label: "Cruzes", chars: " ·+✚" },
  marca: { label: "Viva", chars: " .viva+" },
};

export const EFFECTS: EffectDef[] = [
  {
    id: "gradient",
    label: "Gradiente próprio",
    group: "gradiente",
    note: "Linear, radial ou cônico, paradas com cores da marca, grão opcional",
    params: [
      e("type", "Tipo", { linear: "Linear", radial: "Radial", conic: "Cônico" }),
      n("angle", "Ângulo", 0, 360, 1),
      n("cx", "Centro X", 0, 100, 1),
      n("cy", "Centro Y", 0, 100, 1),
      { key: "stops", label: "Paradas", kind: "stops" },
      n("grain", "Grão", 0, 1),
    ],
    brand: { type: "linear", angle: 150, cx: 80, cy: 10, stops: ["{violet.950} 0%", "{violet.700} 55%", "{violet.400} 100%"], grain: 0.18 },
    animated: false,
    sizing: false,
  },
  {
    id: "meshGradient",
    label: "Malha",
    group: "gradiente",
    note: "Gradiente de malha fluido, até 10 cores",
    Component: ui(S.MeshGradient),
    presets: S.meshGradientPresets,
    params: [cs(), n("distortion", "Distorção", 0, 1), n("swirl", "Redemoinho", 0, 1), ...grain],
    brand: { colors: ["{violet.950}", "{violet.600}", "{iris.400}", "{violet.300}"], distortion: 0.8, swirl: 0.15, grainMixer: 0, grainOverlay: 0.12, speed: 0.4 },
    animated: true,
    sizing: true,
  },
  {
    id: "staticMeshGradient",
    label: "Malha estática",
    group: "gradiente",
    note: "Malha com ondas controladas, sem movimento",
    Component: ui(S.StaticMeshGradient),
    presets: S.staticMeshGradientPresets,
    params: [cs(), n("positions", "Posições", 0, 100, 1), n("waveX", "Onda X", 0, 1), n("waveXShift", "Fase X", 0, 1), n("waveY", "Onda Y", 0, 1), n("waveYShift", "Fase Y", 0, 1), n("mixing", "Mistura", 0, 1), ...grain],
    brand: { colors: ["{violet.900}", "{violet.500}", "{iris.300}", "{violet.950}"], positions: 42, waveX: 0.45, waveY: 0.3, mixing: 0.8, grainOverlay: 0.1 },
    animated: false,
    sizing: true,
  },
  {
    id: "staticRadialGradient",
    label: "Radial focal",
    group: "gradiente",
    note: "Radial com foco deslocado e falloff",
    Component: ui(S.StaticRadialGradient),
    presets: S.staticRadialGradientPresets,
    params: [
      c("colorBack", "Fundo"),
      cs(),
      n("radius", "Raio", 0, 3),
      n("focalDistance", "Distância do foco", 0, 3),
      n("focalAngle", "Ângulo do foco", 0, 360, 1),
      n("falloff", "Falloff", -1, 1),
      n("mixing", "Mistura", 0, 1),
      n("distortion", "Distorção", 0, 1),
      n("distortionShift", "Fase da distorção", -1, 1),
      n("distortionFreq", "Frequência", 0, 20, 1),
      ...grain,
    ],
    brand: { colorBack: "{violet.950}", colors: ["{violet.400}", "{violet.700}", "{violet.950}"], radius: 0.9, focalDistance: 0.9, focalAngle: 220, falloff: 0.2, mixing: 0.7, grainOverlay: 0.12 },
    animated: false,
    sizing: true,
  },
  {
    id: "grainGradient",
    label: "Granulado",
    group: "gradiente",
    note: "Gradiente com grão e formas (onda, blob, esfera…)",
    Component: ui(S.GrainGradient),
    presets: S.grainGradientPresets,
    params: [
      c("colorBack", "Fundo"),
      cs("Cores", 7),
      e("shape", "Forma", { wave: "Onda", dots: "Pontos", truchet: "Truchet", corners: "Cantos", ripple: "Ondulação", blob: "Blob", sphere: "Esfera" }),
      n("softness", "Suavidade", 0, 1),
      n("intensity", "Intensidade", 0, 1),
      n("noise", "Ruído", 0, 1),
    ],
    brand: { colorBack: "{violet.900}", colors: ["{violet.500}", "{iris.400}", "{violet.300}"], shape: "corners", softness: 0.5, intensity: 0.5, noise: 0.35, speed: 0.6 },
    animated: true,
    sizing: true,
  },
  {
    id: "colorPanels",
    label: "Painéis de cor",
    group: "gradiente",
    note: "Lâminas de cor em perspectiva",
    Component: ui(S.ColorPanels),
    presets: S.colorPanelsPresets,
    params: [c("colorBack", "Fundo"), cs("Cores", 7), n("angle1", "Ângulo 1", -1, 1), n("angle2", "Ângulo 2", -1, 1), n("length", "Comprimento", 0, 3), b("edges", "Bordas"), n("blur", "Desfoque", 0, 0.5), n("fadeIn", "Entrada", 0, 1), n("fadeOut", "Saída", 0, 1), n("density", "Densidade", 0.25, 7), n("gradient", "Gradiente", 0, 1)],
    brand: { colorBack: "{violet.950}", colors: ["{violet.500}", "{iris.400}", "{violet.300}", "{azure.400}"], speed: 0.5 },
    animated: true,
    sizing: true,
  },
  {
    id: "dithering",
    label: "Dither",
    group: "textura",
    note: "Formas animadas em dither de 2 cores (Bayer ou aleatório)",
    Component: ui(S.Dithering),
    presets: S.ditheringPresets,
    params: [
      c("colorBack", "Fundo"),
      c("colorFront", "Frente"),
      e("shape", "Forma", { simplex: "Ruído", warp: "Warp", dots: "Pontos", wave: "Onda", ripple: "Ondulação", swirl: "Redemoinho", sphere: "Esfera" }),
      e("type", "Padrão", DITHER_TYPES),
      n("size", "Pixel", 0.5, 20, 0.5),
    ],
    brand: { colorBack: "{violet.950}", colorFront: "{violet.400}", shape: "sphere", type: "4x4", size: 3, speed: 0.6 },
    animated: true,
    sizing: true,
  },
  {
    id: "dotGrid",
    label: "Grade de pontos",
    group: "textura",
    note: "Padrão de pontos, losangos ou triângulos",
    Component: ui(S.DotGrid),
    presets: S.dotGridPresets,
    params: [
      c("colorBack", "Fundo"),
      c("colorFill", "Preenchimento"),
      c("colorStroke", "Contorno"),
      e("shape", "Forma", { circle: "Círculo", diamond: "Losango", square: "Quadrado", triangle: "Triângulo" }),
      n("size", "Tamanho", 1, 100, 0.5),
      n("gapX", "Espaço X", 2, 500, 1),
      n("gapY", "Espaço Y", 2, 500, 1),
      n("strokeWidth", "Contorno", 0, 50, 0.5),
      n("sizeRange", "Variação de tamanho", 0, 1),
      n("opacityRange", "Variação de opacidade", 0, 2),
    ],
    brand: { colorBack: "{violet.950}", colorFill: "{violet.400}", colorStroke: "{violet.400}/0", shape: "circle", size: 2, gapX: 32, gapY: 32, sizeRange: 0.4, opacityRange: 0.6 },
    animated: false,
    sizing: true,
  },
  {
    id: "waves",
    label: "Ondas",
    group: "textura",
    note: "Linhas onduladas de 2 cores",
    Component: ui(S.Waves),
    presets: S.wavesPresets,
    params: [c("colorBack", "Fundo"), c("colorFront", "Frente"), n("shape", "Forma", 0, 3), n("frequency", "Frequência", 0, 2), n("amplitude", "Amplitude", 0, 1), n("spacing", "Espaçamento", 0, 2), n("proportion", "Proporção", 0, 1), n("softness", "Suavidade", 0, 1)],
    brand: { colorBack: "{violet.950}", colorFront: "{violet.500}", shape: 1, frequency: 0.5, amplitude: 0.5, spacing: 1.2, proportion: 0.1, softness: 0 },
    animated: false,
    sizing: true,
  },
  {
    id: "perlinNoise",
    label: "Ruído Perlin",
    group: "textura",
    note: "Ruído orgânico tipo topografia",
    Component: ui(S.PerlinNoise),
    presets: S.perlinNoisePresets,
    params: [c("colorBack", "Fundo"), c("colorFront", "Frente"), n("proportion", "Proporção", 0, 1), n("softness", "Suavidade", 0, 1), n("octaveCount", "Oitavas", 1, 8, 1), n("persistence", "Persistência", 0.3, 1), n("lacunarity", "Lacunaridade", 1.5, 10, 0.1)],
    brand: { colorBack: "{violet.950}", colorFront: "{violet.500}", proportion: 0.35, softness: 0.1, octaveCount: 2, persistence: 1, lacunarity: 1.5, speed: 0.4 },
    animated: true,
    sizing: true,
  },
  {
    id: "simplexNoise",
    label: "Manchas",
    group: "textura",
    note: "Ruído simplex em faixas de cor",
    Component: ui(S.SimplexNoise),
    presets: S.simplexNoisePresets,
    params: [cs(), n("stepsPerColor", "Passos por cor", 1, 10, 1), n("softness", "Suavidade", 0, 1)],
    brand: { colors: ["{violet.950}", "{violet.700}", "{violet.500}", "{iris.400}"], stepsPerColor: 2, softness: 0.4, speed: 0.4 },
    animated: true,
    sizing: true,
  },
  {
    id: "neuroNoise",
    label: "Neuro",
    group: "textura",
    note: "Filamentos luminosos tipo rede neural",
    Component: ui(S.NeuroNoise),
    presets: S.neuroNoisePresets,
    params: [c("colorBack", "Fundo"), c("colorMid", "Meio"), c("colorFront", "Frente"), n("brightness", "Brilho", 0, 1), n("contrast", "Contraste", 0, 1)],
    brand: { colorBack: "{violet.950}", colorMid: "{violet.500}", colorFront: "{violet.100}", brightness: 0.1, contrast: 0.35, speed: 0.6 },
    animated: true,
    sizing: true,
  },
  {
    id: "warp",
    label: "Warp",
    group: "textura",
    note: "Xadrez, listras ou bordas deformadas",
    Component: ui(S.Warp),
    presets: S.warpPresets,
    params: [cs(), e("shape", "Padrão", { checks: "Xadrez", stripes: "Listras", edge: "Borda" }), n("shapeScale", "Escala do padrão", 0, 1), n("proportion", "Proporção", 0, 1), n("softness", "Suavidade", 0, 1), n("distortion", "Distorção", 0, 1), n("swirl", "Redemoinho", 0, 1), n("swirlIterations", "Iterações", 0, 20, 1)],
    brand: { colors: ["{violet.950}", "{violet.600}", "{iris.300}", "{violet.200}"], shape: "stripes", shapeScale: 0.1, proportion: 0.45, softness: 1, distortion: 0.25, swirl: 0.8, swirlIterations: 10, speed: 0.3 },
    animated: true,
    sizing: true,
  },
  {
    id: "swirl",
    label: "Redemoinho",
    group: "textura",
    note: "Faixas em espiral",
    Component: ui(S.Swirl),
    presets: S.swirlPresets,
    params: [c("colorBack", "Fundo"), cs(), n("bandCount", "Faixas", 0, 15, 1), n("twist", "Torção", 0, 1), n("center", "Centro", 0, 1), n("proportion", "Proporção", 0, 1), n("softness", "Suavidade", 0, 1), n("noiseFrequency", "Frequência do ruído", 0, 1), n("noise", "Ruído", 0, 1)],
    brand: { colorBack: "{violet.950}", colors: ["{violet.300}", "{violet.600}", "{iris.400}"], bandCount: 4, twist: 0.3, softness: 0.6, speed: 0.4 },
    animated: true,
    sizing: true,
  },
  {
    id: "voronoi",
    label: "Células",
    group: "textura",
    note: "Voronoi com brilho e vãos",
    Component: ui(S.Voronoi),
    presets: S.voronoiPresets,
    params: [cs(), c("colorGap", "Vão"), c("colorGlow", "Brilho"), n("stepsPerColor", "Passos por cor", 1, 3, 1), n("distortion", "Distorção", 0, 0.5), n("gap", "Vão", 0, 0.1, 0.001), n("glow", "Brilho", 0, 1)],
    brand: { colors: ["{violet.700}", "{violet.500}", "{iris.400}"], colorGap: "{violet.950}", colorGlow: "{violet.200}", gap: 0.03, glow: 0.4, distortion: 0.4, speed: 0.4 },
    animated: true,
    sizing: true,
  },
  {
    id: "godRays",
    label: "Raios de luz",
    group: "textura",
    note: "Feixes de luz saindo do centro",
    Component: ui(S.GodRays),
    presets: S.godRaysPresets,
    params: [c("colorBack", "Fundo"), c("colorBloom", "Bloom"), cs("Cores", 5), n("density", "Densidade", 0, 1), n("spotty", "Manchas", 0, 1), n("midSize", "Centro (tamanho)", 0, 1), n("midIntensity", "Centro (intensidade)", 0, 1), n("intensity", "Intensidade", 0, 1), n("bloom", "Bloom", 0, 1)],
    brand: { colorBack: "{violet.950}", colorBloom: "{violet.400}", colors: ["{violet.300}/60", "{iris.300}/50", "{violet.100}/40"], density: 0.3, spotty: 0.3, midSize: 0.2, midIntensity: 0.4, intensity: 0.8, bloom: 0.4, speed: 0.6 },
    animated: true,
    sizing: true,
  },
  {
    id: "metaballs",
    label: "Metaballs",
    group: "textura",
    note: "Bolhas líquidas que se fundem",
    Component: ui(S.Metaballs),
    presets: S.metaballsPresets,
    params: [c("colorBack", "Fundo"), cs("Cores", 8), n("count", "Quantidade", 1, 20, 1), n("size", "Tamanho", 0, 1)],
    brand: { colorBack: "{violet.950}", colors: ["{violet.400}", "{iris.300}", "{violet.200}"], count: 8, size: 0.8, speed: 0.6 },
    animated: true,
    sizing: true,
  },
  {
    id: "smokeRing",
    label: "Anel de fumaça",
    group: "textura",
    note: "Anel luminoso com ruído",
    Component: ui(S.SmokeRing),
    presets: S.smokeRingPresets,
    params: [c("colorBack", "Fundo"), cs(), n("noiseScale", "Escala do ruído", 0.01, 5), n("noiseIterations", "Iterações", 1, 8, 1), n("radius", "Raio", 0, 1), n("thickness", "Espessura", 0.01, 1), n("innerShape", "Forma interna", 0, 4)],
    brand: { colorBack: "{violet.950}", colors: ["{violet.200}", "{violet.500}", "{iris.400}"], noiseScale: 3, noiseIterations: 8, radius: 0.25, thickness: 0.65, innerShape: 0.7, speed: 0.5 },
    animated: true,
    sizing: true,
  },
  {
    id: "pulsingBorder",
    label: "Borda viva",
    group: "textura",
    note: "Contorno luminoso pulsante, ótimo em cards",
    Component: ui(S.PulsingBorder),
    presets: S.pulsingBorderPresets,
    params: [c("colorBack", "Fundo"), cs("Cores", 5), n("roundness", "Arredondamento", 0, 1), n("thickness", "Espessura", 0, 1), n("margin", "Margem", 0, 0.5), n("softness", "Suavidade", 0, 1), n("intensity", "Intensidade", 0, 1), n("bloom", "Bloom", 0, 1), n("spots", "Pontos", 1, 20, 1), n("spotSize", "Tamanho do ponto", 0, 1), n("pulse", "Pulso", 0, 1), n("smoke", "Fumaça", 0, 1), n("smokeSize", "Tamanho da fumaça", 0, 1)],
    brand: { colorBack: "{violet.950}", colors: ["{violet.300}", "{iris.400}", "{violet.500}"], roundness: 0.25, thickness: 0.1, margin: 0.05, softness: 0.75, intensity: 0.2, bloom: 0.25, spots: 5, spotSize: 0.5, pulse: 0.25, smoke: 0.3, smokeSize: 0.6, speed: 1 },
    animated: true,
    sizing: true,
  },
  {
    id: "spiral",
    label: "Espiral",
    group: "textura",
    note: "Espiral de traços",
    Component: ui(S.Spiral),
    presets: S.spiralPresets,
    params: [c("colorBack", "Fundo"), c("colorFront", "Frente"), n("density", "Densidade", 0, 1), n("distortion", "Distorção", 0, 1), n("strokeWidth", "Traço", 0, 1), n("strokeTaper", "Afinar", 0, 1), n("strokeCap", "Ponta", 0, 1), n("noise", "Ruído", 0, 1), n("noiseFrequency", "Frequência", 0, 1), n("softness", "Suavidade", 0, 1)],
    brand: { colorBack: "{violet.950}", colorFront: "{violet.400}", density: 0.6, strokeWidth: 0.5, speed: 0.4 },
    animated: true,
    sizing: true,
  },
  {
    id: "imageDithering",
    label: "Dither na foto",
    group: "imagem",
    note: "Foto em dither com 2 ou 3 cores da marca",
    Component: ui(S.ImageDithering),
    presets: S.imageDitheringPresets,
    params: [img(), c("colorBack", "Fundo"), c("colorFront", "Frente"), c("colorHighlight", "Destaque"), e("type", "Padrão", DITHER_TYPES), n("size", "Pixel", 0.5, 20, 0.5), n("colorSteps", "Níveis", 1, 7, 1), b("originalColors", "Cores originais"), b("inverted", "Inverter")],
    brand: { colorBack: "{violet.950}", colorFront: "{violet.300}", colorHighlight: "{white}", type: "8x8", size: 2, colorSteps: 2 },
    animated: false,
    sizing: true,
  },
  {
    id: "halftoneDots",
    label: "Meio-tom",
    group: "imagem",
    note: "Retícula de pontos sobre foto",
    Component: ui(S.HalftoneDots),
    presets: S.halftoneDotsPresets,
    params: [img(), c("colorBack", "Fundo"), c("colorFront", "Frente"), e("type", "Tipo", { classic: "Clássico", gooey: "Líquido", holes: "Furos", soft: "Suave" }), e("grid", "Grade", { square: "Quadrada", hex: "Hexagonal" }), n("size", "Tamanho", 0, 1), n("radius", "Raio", 0, 2), n("contrast", "Contraste", 0, 1), b("originalColors", "Cores originais"), b("inverted", "Inverter"), ...grain, n("grainSize", "Tamanho do grão", 0, 1)],
    brand: { colorBack: "{violet.950}", colorFront: "{violet.300}", type: "classic", grid: "hex", size: 0.4, radius: 1.25, contrast: 0.5 },
    animated: false,
    sizing: true,
  },
  {
    id: "halftoneCmyk",
    label: "Meio-tom CMYK",
    group: "imagem",
    note: "Impressão CMYK com tintas trocáveis",
    Component: ui(S.HalftoneCmyk),
    presets: S.halftoneCmykPresets,
    params: [img(), c("colorBack", "Papel"), c("colorC", "Tinta C"), c("colorM", "Tinta M"), c("colorY", "Tinta Y"), c("colorK", "Tinta K"), e("type", "Tipo", { dots: "Pontos", ink: "Tinta", sharp: "Nítido" }), n("size", "Tamanho", 0, 1), n("contrast", "Contraste", 0, 2), n("softness", "Suavidade", 0, 1), n("gridNoise", "Ruído da grade", 0, 1), ...grain],
    brand: { colorBack: "{white}", colorC: "{iris.400}", colorM: "{violet.500}", colorY: "{violet.200}", colorK: "{violet.950}", type: "ink", size: 0.2, contrast: 1 },
    animated: false,
    sizing: true,
  },
  {
    id: "ascii",
    label: "ASCII",
    group: "imagem",
    note: "Foto, logo ou gradiente desenhados com caracteres",
    params: [
      img("Fonte"),
      c("colorBack", "Fundo"),
      c("colorFront", "Caracteres"),
      e("charset", "Caracteres", Object.fromEntries(Object.entries(ASCII_SETS).map(([k, v]) => [k, v.label]))),
      { key: "custom", label: "Caracteres próprios", kind: "text" },
      n("cell", "Célula", 4, 64, 1),
      n("contrast", "Contraste", 0, 3),
      n("brightness", "Brilho", -1, 1),
      b("originalColors", "Cores originais"),
      b("inverted", "Inverter"),
    ],
    brand: { image: "logo:symbolWhite", colorBack: "{violet.950}", colorFront: "{violet.300}", charset: "classico", custom: "", cell: 14, contrast: 1.2, brightness: 0 },
    animated: false,
    sizing: false,
  },
  {
    id: "flutedGlass",
    label: "Vidro canelado",
    group: "imagem",
    note: "Foto vista através de vidro ondulado",
    Component: ui(S.FlutedGlass),
    presets: S.flutedGlassPresets,
    params: [img(), c("colorBack", "Fundo"), c("colorShadow", "Sombra"), c("colorHighlight", "Brilho"), e("shape", "Grade", { lines: "Linhas", linesIrregular: "Linhas irregulares", wave: "Onda", zigzag: "Zigue-zague", pattern: "Padrão" }), e("distortionShape", "Distorção", { prism: "Prisma", lens: "Lente", contour: "Contorno", cascade: "Cascata", flat: "Plana" }), n("size", "Tamanho", 0, 1), n("angle", "Ângulo", 0, 180, 1), n("distortion", "Distorção", 0, 1), n("shift", "Deslocar", -1, 1), n("blur", "Desfoque", 0, 1), n("edges", "Bordas", 0, 1), n("shadows", "Sombras", 0, 1), n("highlights", "Brilhos", 0, 1), n("stretch", "Esticar", 0, 1), n("margin", "Margem", 0, 0.5), ...grain],
    brand: { colorBack: "{violet.950}/0", colorShadow: "{violet.950}", colorHighlight: "{white}", shape: "lines", distortionShape: "prism", size: 0.5, angle: 0, distortion: 0.5, blur: 0.1, shadows: 0.25, highlights: 0.1 },
    animated: false,
    sizing: true,
  },
  {
    id: "water",
    label: "Água",
    group: "imagem",
    note: "Foto sob água com cáusticas",
    Component: ui(S.Water),
    presets: S.waterPresets,
    params: [img(), c("colorBack", "Fundo"), c("colorHighlight", "Brilho"), n("highlights", "Brilhos", 0, 1), n("layering", "Camadas", 0, 1), n("edges", "Bordas", 0, 1), n("caustic", "Cáustica", 0, 1), n("waves", "Ondas", 0, 1), n("size", "Tamanho", 0.01, 7)],
    brand: { colorBack: "{violet.950}", colorHighlight: "{white}", highlights: 0.1, layering: 0.5, edges: 0.8, caustic: 0.15, waves: 0.3, size: 1, speed: 0.5 },
    animated: true,
    sizing: true,
  },
  {
    id: "liquidMetal",
    label: "Metal líquido",
    group: "imagem",
    note: "Logo ou forma em metal líquido",
    Component: ui(S.LiquidMetal),
    presets: S.liquidMetalPresets,
    params: [img("Forma (logo)"), c("colorBack", "Fundo"), c("colorTint", "Tom"), e("shape", "Forma sem imagem", SHAPES_OBJ), n("repetition", "Repetição", 1, 10, 0.1), n("softness", "Suavidade", 0, 1), n("shiftRed", "Desvio vermelho", -1, 1), n("shiftBlue", "Desvio azul", -1, 1), n("distortion", "Distorção", 0, 1), n("contour", "Contorno", 0, 1), n("angle", "Ângulo", 0, 360, 1)],
    brand: { image: "logo:symbolViolet", colorBack: "{violet.950}", colorTint: "{violet.300}", repetition: 2, softness: 0.1, shiftRed: 0.3, shiftBlue: 0.3, distortion: 0.07, contour: 0.4, angle: 70, scale: 0.6, speed: 1 },
    animated: true,
    sizing: true,
  },
  {
    id: "heatmap",
    label: "Mapa de calor",
    group: "imagem",
    note: "Logo brilhando em gradiente térmico",
    Component: ui(S.Heatmap),
    presets: S.heatmapPresets,
    params: [img("Forma (logo)"), c("colorBack", "Fundo"), cs("Cores", 10), n("contour", "Contorno", 0, 1), n("angle", "Ângulo", 0, 360, 1), n("noise", "Ruído", 0, 1), n("innerGlow", "Brilho interno", 0, 1), n("outerGlow", "Brilho externo", 0, 1)],
    brand: { image: "logo:symbolViolet", colorBack: "{violet.950}", colors: ["{violet.950}", "{violet.700}", "{violet.500}", "{iris.400}", "{violet.200}", "{white}"], contour: 0.5, angle: 0, noise: 0, innerGlow: 0.5, outerGlow: 0.5, scale: 0.75, speed: 1 },
    animated: true,
    sizing: true,
  },
  {
    id: "gemSmoke",
    label: "Fumaça na forma",
    group: "imagem",
    note: "Fumaça colorida dentro do logo",
    Component: ui(S.GemSmoke),
    presets: S.gemSmokePresets,
    params: [img("Forma (logo)"), c("colorBack", "Fundo"), c("colorInner", "Interior"), cs("Cores", 6), e("shape", "Forma sem imagem", SHAPES_OBJ), n("innerDistortion", "Distorção interna", 0, 1), n("outerDistortion", "Distorção externa", 0, 1), n("innerGlow", "Brilho interno", 0, 1), n("outerGlow", "Brilho externo", 0, 1), n("offset", "Deslocar", -1, 1), n("angle", "Ângulo", 0, 360, 1), n("size", "Tamanho", 0, 1)],
    brand: { image: "logo:symbolViolet", colorBack: "{violet.950}", colorInner: "{violet.900}", colors: ["{violet.300}", "{iris.400}", "{violet.500}"], scale: 0.7, speed: 1 },
    animated: true,
    sizing: true,
  },
];

EFFECTS.push(
  {
    id: "solid",
    label: "Cor sólida",
    group: "camada",
    note: "Cor da marca chapada: base, véu ou tingimento",
    params: [c("color", "Cor")],
    brand: { color: "{violet.950}" },
    animated: false,
    sizing: false,
    css: true,
  },
  {
    id: "glow",
    label: "Brilho",
    group: "camada",
    note: "Luz radial suave, posicionável",
    params: [c("color", "Cor"), n("x", "Posição X", -20, 120, 1), n("y", "Posição Y", -20, 120, 1), n("size", "Tamanho", 5, 160, 1), n("softness", "Suavidade", 0, 100, 1)],
    brand: { color: "{violet.400}", x: 82, y: 12, size: 70, softness: 70 },
    animated: false,
    sizing: false,
    css: true,
    blend: "screen",
  },
  {
    id: "grain",
    label: "Grão",
    group: "camada",
    note: "Ruído de filme por cima de tudo",
    params: [n("amount", "Intensidade", 0, 1), n("scale", "Tamanho", 60, 600, 10)],
    brand: { amount: 0.35, scale: 240 },
    animated: false,
    sizing: false,
    css: true,
    blend: "overlay",
  },
  {
    id: "vignette",
    label: "Vinheta",
    group: "camada",
    note: "Escurece as bordas e puxa o olho pro centro",
    params: [c("color", "Cor"), n("amount", "Intensidade", 0, 1), n("size", "Abertura", 10, 90, 1)],
    brand: { color: "{violet.950}", amount: 0.75, size: 45 },
    animated: false,
    sizing: false,
    css: true,
  },
  {
    id: "lines",
    label: "Linhas",
    group: "camada",
    note: "Listras finas em ângulo",
    params: [c("color", "Cor"), n("angle", "Ângulo", 0, 180, 1), n("width", "Espessura", 1, 40, 1), n("gap", "Espaço", 2, 200, 1)],
    brand: { color: "{white}/10", angle: 135, width: 2, gap: 28 },
    animated: false,
    sizing: false,
    css: true,
    blend: "overlay",
  },
  {
    id: "logoPattern",
    label: "Padrão de símbolo",
    group: "camada",
    note: "Símbolo oficial repetido em grade",
    params: [
      e("variant", "Logo", { symbolWhite: "Símbolo branco", symbolViolet: "Símbolo violeta", symbolColor: "Símbolo cor" }),
      n("size", "Tamanho", 16, 400, 1),
      n("gap", "Espaço", 0, 400, 1),
      n("rotation", "Rotação", 0, 360, 1),
      b("stagger", "Alternar linhas"),
    ],
    brand: { variant: "symbolWhite", size: 72, gap: 110, rotation: 0, stagger: true },
    animated: false,
    sizing: false,
    css: true,
  },
);

export type StackItem = { id: string; effect: string; params: EffectParams; opacity?: number; blend?: BlendMode; hidden?: boolean };

export type Palette = { id: string; label: string; back: string; colors: string[]; front: string; mid: string };

export const PALETTES: Palette[] = [
  { id: "violeta", label: "Violeta", back: "{violet.950}", colors: ["{violet.950}", "{violet.600}", "{iris.400}", "{violet.300}"], front: "{violet.300}", mid: "{violet.600}" },
  { id: "profundo", label: "Profundo", back: "{violet.950}", colors: ["{violet.950}", "{violet.900}", "{violet.700}", "{violet.500}"], front: "{violet.500}", mid: "{violet.800}" },
  { id: "noite", label: "Noite", back: "{ink.900}", colors: ["{ink.900}", "{violet.800}", "{iris.500}", "{azure.400}"], front: "{iris.300}", mid: "{violet.700}" },
  { id: "aurora", label: "Aurora", back: "{violet.950}", colors: ["{violet.950}", "{violet.500}", "{azure.400}", "{iris.300}"], front: "{azure.300}", mid: "{violet.500}" },
  { id: "lavanda", label: "Lavanda", back: "{violet.50}", colors: ["{violet.50}", "{violet.200}", "{iris.200}", "{violet.400}"], front: "{violet.500}", mid: "{violet.200}" },
  { id: "claro", label: "Claro", back: "{white}", colors: ["{white}", "{violet.100}", "{iris.100}", "{violet.300}"], front: "{violet.400}", mid: "{violet.100}" },
  { id: "spark", label: "Com spark", back: "{violet.950}", colors: ["{violet.950}", "{violet.600}", "{spark.400}", "{violet.300}"], front: "{spark.300}", mid: "{violet.600}" },
];

const BACK_KEYS = /^(colorBack|colorPaper|colorGap)$/;
const FRONT_KEYS = /(Front|Fill|Tint|Highlight|Bloom|Glow)$/;

export function applyPalette(def: EffectDef, params: EffectParams, palette: Palette): EffectParams {
  const next: EffectParams = { ...params };
  for (const p of def.params) {
    if (p.kind === "colors") {
      const current = (params[p.key] ?? defaultValue(def, p.key)) as string[] | undefined;
      const count = Math.max(2, Math.min(p.max ?? 10, current?.length ?? palette.colors.length));
      next[p.key] = Array.from({ length: count }, (_, i) => palette.colors[i % palette.colors.length]);
    } else if (p.kind === "stops") {
      const current = ((params[p.key] ?? defaultValue(def, p.key)) as string[] | undefined) ?? [];
      const count = Math.max(2, current.length);
      next[p.key] = Array.from({ length: count }, (_, i) => `${palette.colors[i % palette.colors.length]} ${Math.round((i / (count - 1)) * 100)}%`);
    } else if (p.kind === "color") {
      if (def.css && def.id !== "solid") continue;
      next[p.key] = BACK_KEYS.test(p.key) || def.id === "solid" ? palette.back : FRONT_KEYS.test(p.key) ? palette.front : palette.mid;
    }
  }
  return next;
}

export function vary(def: EffectDef, params: EffectParams, rand = Math.random): EffectParams {
  const next: EffectParams = { ...params };
  for (const p of def.params) {
    if (p.kind === "number") {
      const cur = Number(params[p.key] ?? defaultValue(def, p.key) ?? (p.min + p.max) / 2);
      const span = (p.max - p.min) * 0.35;
      const step = p.step ?? 0.01;
      const v = Math.min(p.max, Math.max(p.min, cur + (rand() - 0.5) * span));
      next[p.key] = Number((Math.round(v / step) * step).toFixed(4));
    } else if (p.kind === "enum" && rand() < 0.3) {
      next[p.key] = p.options[Math.floor(rand() * p.options.length)].value;
    }
  }
  if (def.animated) next.frame = Math.round(rand() * 20000);
  if (def.sizing && rand() < 0.5) next.rotation = Math.round(rand() * 360);
  return rand() < 0.4 ? applyPalette(def, next, PALETTES[Math.floor(rand() * 4)]) : next;
}

export const EFFECT_BY_ID: Record<string, EffectDef> = Object.fromEntries(EFFECTS.map((d) => [d.id, d]));

export function allParams(def: EffectDef): ParamDef[] {
  return [...def.params, ...(def.sizing ? SIZING_PARAMS : []), ...(def.animated ? MOTION_PARAMS : [])];
}

export function defaultValue(def: EffectDef, key: string): ParamValue | undefined {
  if (key in def.brand) return def.brand[key];
  const preset = def.presets?.[0]?.params as Record<string, ParamValue> | undefined;
  return preset?.[key];
}

export function needsImage(def: EffectDef): boolean {
  return def.params.some((p) => p.kind === "image");
}
