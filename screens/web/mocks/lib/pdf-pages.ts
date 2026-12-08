export type PdfPage = { src: string; width: number; height: number };

const line = (y: number, text: string, size = 12, weight = 400, fill = '#17151E', x = 56) =>
  `<text x="${x}" y="${y}" font-family="DM Sans, Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}">${text}</text>`;

const medication = (y: number, name: string, dose: string, qty: string) =>
  [line(y, name, 13, 700), line(y + 17, dose, 11, 400, '#4B4858'), line(y + 33, qty, 11, 400, '#726F80')].join('');

const prescription = () =>
  [
    '<rect width="595" height="842" fill="#fff"/>',
    '<rect x="0" y="0" width="595" height="8" fill="#7B3FF2"/>',
    line(62, 'Dra. Camila Rocha', 20, 700),
    line(82, 'Clínica geral · CRM-SP 123456', 12, 400, '#726F80'),
    line(100, 'Viva Mais · atendimento online', 11, 400, '#726F80'),
    '<line x1="56" y1="122" x2="539" y2="122" stroke="#E4E2EC"/>',
    line(152, 'RECEITA SIMPLES', 11, 700, '#7B3FF2'),
    line(176, 'Paciente: Helena Souza', 13, 500),
    line(194, 'Data: 26/11/2026', 12, 400, '#726F80'),
    medication(238, '1. Succinato de Sumatriptana 50 mg', '1 comprimido ao início da crise; repetir após 2 h se necessário, máx. 2 por dia', 'Quantidade: 2 comprimidos'),
    medication(310, '2. Naproxeno sódico 550 mg', '1 comprimido de 12 em 12 horas, após as refeições, por 3 dias', 'Quantidade: 6 comprimidos'),
    medication(382, '3. Cloridrato de metoclopramida 10 mg', '1 comprimido de 8 em 8 horas se náusea, por 2 dias', 'Quantidade: 6 comprimidos'),
    line(470, 'Orientações: suspender a dipirona. Evitar analgésicos por mais de 2 dias por semana.', 11, 400, '#4B4858'),
    '<line x1="170" y1="730" x2="425" y2="730" stroke="#C9C6D4"/>',
    line(750, 'Prévia sem assinatura digital', 11, 400, '#726F80', 200),
    line(770, 'Dra. Camila Rocha · CRM-SP 123456', 11, 500, '#17151E', 190),
  ].join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1698" viewBox="0 0 595 842">${prescription()}</svg>`;

export const receitaPage: PdfPage = { src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, width: 1200, height: 1698 };

export async function pdfPages(): Promise<PdfPage[]> {
  return [receitaPage];
}

export function base64Pdf(content: string): Blob {
  return new Blob([content], { type: 'application/pdf' });
}
