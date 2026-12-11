export const FUNDO_TAGS = ["escuro", "claro", "calmo", "forte", "gradiente", "textura", "dither", "simbolo", "luz", "linhas"];

export function fundoKey(preset) {
  const text = JSON.stringify({ effect: preset.effect, params: preset.params, stack: preset.stack ?? null });
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}
