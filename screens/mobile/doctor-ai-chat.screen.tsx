import { VivaAIChatScreen } from '~/components/ai-chat/VivaAIChatScreen';
import { doctorAiMessages, doctorQueries, doctorUser } from '@screens/fixtures/doctor';

export const meta = { title: 'Chat com a IA', route: '(doctor)/ai-chat', audience: 'medico' };

const base = { role: 'doctor', user: doctorUser, queries: doctorQueries, props: { agent: 'doctor' } };

export const states = {
  empty: base,
  answer: { ...base, vivaMessages: doctorAiMessages, props: { agent: 'doctor', conversationId: 'conv-d1' } },
};

export default VivaAIChatScreen;
