import { AIHubScreen } from '~/components/ai-chat/AIHubScreen';
import { doctorQueries, doctorUser } from '@screens/fixtures/doctor';

export const meta = { title: 'Assistente', route: '(doctor)/(tabs)/assistente', audience: 'medico' };

const base = { role: 'doctor', user: doctorUser, queries: doctorQueries, props: { chatRoute: '/(doctor)/ai-chat', audience: 'doctor', bottomInset: 'tabs' } };

export const states = {
  default: base,
};

export default AIHubScreen;
