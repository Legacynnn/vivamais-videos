import { DocumentsHistoryScreen } from '~/components/documents/DocumentsHistoryScreen';

import { doctorQueries, doctorUser } from '@screens/fixtures/doctor';

export const meta = { title: 'Histórico de documentos', route: '(doctor)/documents-history', audience: 'medico' };

export const states = {
  default: { role: 'doctor', user: doctorUser, queries: doctorQueries },
};

export default DocumentsHistoryScreen;
