export type Preset = {
  id: string;
  label: string;
  hint: string;
  codec: "h264" | "h265" | "prores" | "vp9";
  scale: number;
  crf?: number;
  x264Preset?: "veryfast" | "medium" | "slow";
  jpegQuality: number;
  proResProfile?: "hq" | "4444";
};

export const PRESETS: Preset[] = [
  { id: "rascunho", label: "Rascunho", hint: "Metade da resolução, rápido. Para revisar ritmo.", codec: "h264", scale: 0.5, crf: 28, x264Preset: "veryfast", jpegQuality: 70 },
  { id: "revisao", label: "Revisão", hint: "Resolução cheia, qualidade boa. Para mandar no WhatsApp.", codec: "h264", scale: 1, crf: 23, x264Preset: "medium", jpegQuality: 85 },
  { id: "final", label: "Final", hint: "Alta qualidade para postar ou entregar.", codec: "h264", scale: 1, crf: 18, x264Preset: "slow", jpegQuality: 95 },
  { id: "web", label: "Web leve", hint: "Arquivo pequeno para site e landing (CRF 30).", codec: "h264", scale: 1, crf: 30, x264Preset: "slow", jpegQuality: 90 },
  { id: "master", label: "Master ProRes", hint: "ProRes HQ .mov sem perda, para editar em outro programa.", codec: "prores", scale: 1, jpegQuality: 100, proResProfile: "hq" },
];

export const SCALES = [0.5, 0.75, 1, 1.5, 2];
