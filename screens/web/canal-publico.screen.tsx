import { useMemo } from 'react';

import Page from '@/app/canal-denuncias/[publicId]/page';

import { channel, publicId, publicReport } from '@screens/fixtures/denuncia-web';
import { fixture } from '@screens/fixture';

export const meta = { locale: 'pt-BR', audience: 'empresa', device: 'desktop', title: 'Canal de denúncias · página pública', route: 'canal-denuncias/[publicId]' };

const tracked = `?report=${publicReport.id}#access_key=ak_7f3c91d2b84e`;

function PublicPage() {
  useMemo(() => {
    if (fixture().tracking) window.history.replaceState(null, '', tracked);
  }, []);
  return <Page />;
}

const base = {
  params: { publicId },
  pathname: `/canal-denuncias/${publicId}`,
  queries: [{ key: ['public-whistleblowing-channel', publicId], data: channel }],
};

export const states = {
  form: base,
  enviada: { ...base, tracking: true, http: [{ match: '/whistleblowing/public/reports/', data: publicReport }] },
};

export default PublicPage;
