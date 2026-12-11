import Page from '@/app/painel-empresarial/denuncias/[id]/page';

import { panel } from '@screens/kit/panel';
import { inboxQueries, pageCommon } from '@screens/fixtures/denuncia-web';

export const meta = { audience: 'empresa', device: 'desktop', title: 'Canal de denúncias · caixa de entrada', route: 'painel-empresarial/denuncias/[id]' };

export const states = {
  default: { ...pageCommon, queries: inboxQueries },
};

export default panel(Page);

export { inboxRects as rects } from '@screens/kit/denuncia-rects';
