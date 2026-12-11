import { ClientProfileScreen } from '~/components/profile/ClientProfileScreen';

import { anaCompany, anaCompanyQueries } from '@screens/fixtures/ana-company';
import { channelQueries } from '@screens/fixtures/denuncia';

export const meta = { audience: 'empresa', title: 'Perfil com Canal de denúncias', route: '(client)/profile' };

const user = {
  ...anaCompany,
  client_profile: {
    id: 'profile-ana',
    full_name: 'Ana Souza',
    avatar_url: null,
    contacts: [{ id: 'c1', type: 'PHONE', value: '(11) 98765-4321', principal: true }],
    wallet_balance: 0,
    is_company_employee: true,
    credit: { id: 'cr-1', monthly_limit: '300.00', used_amount: '0.00', employee_full_name: 'Ana Souza', available_credit: 300, is_active: true, is_authorized: true },
    company_plan: anaCompany.profile.company_plan,
    signature: anaCompany.profile.signature,
    addon_signatures: [],
  },
  available_profiles: [{ id: 'profile-ana', full_name: 'Ana Souza', is_primary: true, is_dependent: false }],
};

export const states = {
  default: { scroll: 1300, user, queries: [{ key: ['userProfile'], data: user }, ...anaCompanyQueries.slice(1), ...channelQueries] },
};

export default ClientProfileScreen;
