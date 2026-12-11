import { OccurredAtSheet } from '~/components/whistleblowing/OccurredAtSheet';

import { anaCompany } from '@screens/fixtures/ana-company';

export const meta = { audience: 'empresa', title: 'Quando aconteceu', route: '(client)/profile/reports/occurred-at' };

export const states = {
  open: { user: anaCompany, draft: { form: { occurredAt: new Date(2026, 10, 24, 12) } } },
};

export default OccurredAtSheet;
