import { DoctorAiChat } from '@/components/doctor/ai/DoctorAiChat';

import { aiConversationId, aiQueries, doctorMe, doctorWebBase } from '@screens/fixtures/doctor-web-misc';

export const meta = { audience: 'medico', device: 'desktop', title: 'Super Inteligência (web)', route: 'doctor/ai' };

const queries = [...aiQueries, ...doctorWebBase];

export const states = {
  vazio: { user: doctorMe, pathname: '/doctor/ai', queries },
  conversa: { user: doctorMe, params: { id: aiConversationId }, pathname: `/doctor/ai/${aiConversationId}`, queries },
};

const marqueeCss = `.prompt-marquee{mask-image:linear-gradient(90deg,transparent,#000 4%,#000 96%,transparent);overflow:hidden}.prompt-track{display:flex;width:max-content;gap:8px}.prompt-track[data-reverse='true']{margin-left:-96px}.prompt-track [data-copy]{display:none}`;

export default function Page() {
  const id = (globalThis as { __vmsFixture?: { params?: { id?: string } } }).__vmsFixture?.params?.id ?? null;
  return (
    <>
      <style>{marqueeCss}</style>
      <DoctorAiChat conversationId={id} />
    </>
  );
}
