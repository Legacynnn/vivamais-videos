declare module 'qrcode' {
  type Modules = { size: number; get(row: number, col: number): number };
  export function create(text: string, options?: { errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H' }): { modules: Modules };
  const api: { create: typeof create };
  export default api;
}
