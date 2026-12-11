import { useEffect } from 'react';

import Page from '@/app/painel-empresarial/denuncias/[id]/page';
import { brandFonts } from '@/components/brand/fonts';
import { Toaster, toast } from '@vivamais/web-ui/primitives/Toaster';

import { panel } from '@screens/kit/panel';
import { fixture } from '@screens/fixture';
import { companyReply, detailProgress, detailProgressAnswered, detailProgressNew, detailReceived, detailResolved, position, withReport } from '@screens/fixtures/denuncia-web';

export const meta = { audience: 'empresa', device: 'desktop', title: 'Canal de denúncias · detalhe da denúncia', route: 'painel-empresarial/denuncias/[id]?report=' };

const scroll = { selector: '.min-h-0.shrink.overflow-y-auto.p-4', to: 'end' };
const choose = (status: string) => ['Escolha o status', status];
const reply = { placeholder: 'Escreva uma resposta ao denunciante', value: companyReply };
const positionField = { placeholder: 'Conte ao colaborador o posicionamento da empresa', value: position };

const novo = withReport(detailProgressNew);
const respondida = withReport(detailProgressAnswered);
const andamento = withReport(detailProgress);
const resolvida = withReport(detailResolved);

export const states = {
  recebida: withReport(detailReceived),
  'andamento-novo': novo,
  'andamento-novo-conversa': { ...novo, scroll },
  'andamento-novo-digitada': { ...novo, fill: [reply], scroll },
  'andamento-respondida-conversa': { ...respondida, scroll },
  'andamento-respondida-toast': { ...respondida, scroll, toasts: ['Resposta enviada ao denunciante.'] },
  andamento,
  'andamento-conversa': { ...andamento, scroll },
  'andamento-status': { ...andamento, press: ['Escolha o status'] },
  'andamento-resolvida': { ...andamento, press: choose('Resolvida') },
  'andamento-resolvida-digitada': { ...andamento, press: choose('Resolvida'), fill: [positionField] },
  resolvida,
  'resolvida-conversa': { ...resolvida, scroll },
  'resolvida-toast': { ...resolvida, toasts: ['Status atualizado.'] },
  'resolvida-pdf-toast': { ...resolvida, toasts: ['Status atualizado.', 'Relatório PDF gerado.'] },
  'status-aberto': { ...withReport(detailReceived), press: ['Escolha o status'] },
};

const Panel = panel(Page);

function ToastsOnMount({ messages }: { messages: string[] }) {
  useEffect(() => {
    for (const message of messages) toast.success(message);
  }, [messages]);
  return null;
}

export default function Screen() {
  const messages = fixture().toasts as string[] | undefined;
  return (
    <>
      <Panel />
      {messages ? (
        <>
          <Toaster className={brandFonts} />
          <ToastsOnMount messages={messages} />
        </>
      ) : null}
    </>
  );
}

export { detailRects as rects } from '@screens/kit/denuncia-rects';
