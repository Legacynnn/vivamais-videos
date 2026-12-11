import { NewReportScreen } from '~/components/whistleblowing/NewReportScreen';

import { anaCompany } from '@screens/fixtures/ana-company';
import { channelId, channelQueries, draftFiles, reportDescription, reportLocation, reportTitle } from '@screens/fixtures/denuncia';

export const meta = { audience: 'empresa', title: 'Nova denúncia', route: '(client)/profile/reports/new' };

const base = { user: anaCompany, queries: channelQueries, props: { channelId } };
const picked = { title: reportTitle, isAnonymous: true, category: 'HARASSMENT', severity: 'HIGH' };

const located = { ...picked, location: reportLocation };
const dated = { ...located, occurredAt: new Date(2026, 10, 24, 12) };
const proofs = { ...dated, description: reportDescription };

export const states = {
  inicio: { ...base, draft: { form: {} } },
  titulo: { ...base, draft: { form: { title: reportTitle } } },
  tipo: { ...base, draft: { form: { title: reportTitle, category: 'HARASSMENT' } } },
  preenchida: { ...base, draft: { form: picked } },
  'local-vazio': { ...base, scroll: 620, draft: { form: picked } },
  'local-sem-data': { ...base, scroll: 620, draft: { form: located } },
  local: { ...base, scroll: 620, draft: { form: dated } },
  provas: { ...base, scroll: 1040, draft: { form: proofs, files: draftFiles } },
  'provas-enviando': { ...base, scroll: 1040, hang: true, press: ['Enviar denúncia'], draft: { form: proofs, files: draftFiles } },
};

export default NewReportScreen;
