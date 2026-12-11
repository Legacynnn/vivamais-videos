import { useEffect } from 'react';
import { View } from 'react-native';

import { ReportDetailScreen } from '~/components/whistleblowing/ReportDetailScreen';

import { ToastHost } from '~/components/ui/Toast';
import { toast } from '~/lib/platform/toast';

import { fixture } from '@screens/fixture';
import { anaCompany } from '@screens/fixtures/ana-company';
import { companyMessage, detailQuery, reportId, reportMessages, reportInProgress, reportReceived, reportResolved } from '@screens/fixtures/denuncia';

export const meta = { audience: 'empresa', title: 'Detalhe da denúncia', route: '(client)/profile/reports/[id]' };

const state = (detail: { id: string }, scroll = 0, extra: Record<string, unknown> = {}) => ({ scroll, user: anaCompany, queries: [detailQuery(detail)], props: { reportId }, ...extra });

const awaiting = { ...reportInProgress, messages: [companyMessage] };

export const states = {
  recebida: state(reportReceived),
  'recebida-toast': state(reportReceived, 0, { toast: 'Denúncia registrada com segurança.' }),
  'recebida-conversa': state(reportReceived, 900),
  'resposta-topo': state(awaiting),
  'resposta-meio': state(awaiting, 450),
  resposta: state(awaiting, 900),
  'resposta-digitada': state(awaiting, 900, { type: { 'Mensagem para a empresa': reportMessages.reporter } }),
  andamento: state(reportInProgress, 900),
  'andamento-toast': state(reportInProgress, 900, { toast: 'Mensagem enviada.' }),
  'andamento-topo': state(reportInProgress),
  resolvida: state(reportResolved),
  'resolvida-conversa': state(reportResolved, 900),
};

function DetailWithToast(props: { reportId: string }) {
  const message = fixture().toast as string | undefined;
  useEffect(() => {
    if (message) toast.success(message);
  }, [message]);
  return (
    <View style={{ flex: 1 }}>
      <ReportDetailScreen {...props} />
      <ToastHost />
    </View>
  );
}

export default DetailWithToast;
