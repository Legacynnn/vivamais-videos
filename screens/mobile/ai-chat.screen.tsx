import { VivaAIChatScreen } from '~/components/ai-chat/VivaAIChatScreen';

import { tomorrow } from '@screens/fixtures/agendamento';
import { aiBooking, aiConsultationCardio, aiConsultationSummary, aiConversation, helena, helenaQueries } from '@screens/fixtures/helena';

export const meta = { audience: 'paciente', title: 'Super Inteligência', route: '(client)/ai-chat' };

const props = { agent: 'patient', profileId: 'profile-helena' };

export const states = {
  empty: { user: helena, queries: helenaQueries, props },
  answer: { user: helena, queries: helenaQueries, vivaMessages: aiConversation.messages, props: { ...props, conversationId: 'conv-helena' } },
  summary: { user: helena, queries: helenaQueries, vivaMessages: aiConsultationSummary.messages, props: { ...props, conversationId: 'conv-helena-summary' } },
  cardio: { user: helena, queries: helenaQueries, vivaMessages: aiConsultationCardio.messages, props: { ...props, conversationId: 'conv-helena-cardio' } },
  agendar: { user: helena, queries: helenaQueries, vivaUIMessages: aiBooking(tomorrow), props: { ...props, conversationId: 'conv-helena-agendar' } },
};

export default VivaAIChatScreen;
