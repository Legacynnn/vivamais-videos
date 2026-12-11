import { WhistleblowingScreen } from '~/components/whistleblowing/WhistleblowingScreen';

import { anaCompany } from '@screens/fixtures/ana-company';
import { channelQueries, earlierReportListItem, reportListItem, reportsQuery } from '@screens/fixtures/denuncia';

export const meta = { audience: 'empresa', title: 'Canal de denúncias', route: '(client)/profile/reports' };

export const states = {
  default: { user: anaCompany, queries: [...channelQueries, reportsQuery(earlierReportListItem)] },
  nova: { user: anaCompany, queries: [...channelQueries, reportsQuery(reportListItem, earlierReportListItem)] },
  vazio: { user: anaCompany, queries: [...channelQueries, reportsQuery()] },
};

export default WhistleblowingScreen;
