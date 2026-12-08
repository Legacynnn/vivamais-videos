import OnCallDashboard from '@/components/OnCall/OnCallDashboard';
import { LockedAction } from '@/components/doctor/access/LockedAction';
import { OnCallScreen } from '@/components/doctor/oncall/OnCallScreen';
import { DoctorShell } from '@/components/doctor/shell/DoctorShell';
import { PageHeader } from '@/components/shell/PageHeader';

import { doctorMe, doctorWebBase, doctorProfileId, onCallQueue, onCallQueueInCall } from '@screens/fixtures/doctor-web-misc';

export const meta = { audience: 'medico', device: 'desktop', title: 'Plantão do médico (web)', route: 'doctor/home/[id]?tab=oncall' };

const common = { user: doctorMe, params: { id: doctorProfileId }, pathname: `/doctor/home/${doctorProfileId}`, search: { tab: 'oncall' } };

export const states = {
  lobby: { ...common, queries: doctorWebBase },
  fila: { ...common, pathname: '/doctor/on-call', search: {}, queries: doctorWebBase, onCallQueue },
  'em-atendimento': { ...common, pathname: '/doctor/on-call', search: {}, queries: doctorWebBase, onCallQueue: onCallQueueInCall },
};

export default function Page() {
  const live = (globalThis as { __vmsFixture?: { onCallQueue?: unknown } }).__vmsFixture?.onCallQueue;
  return (
    <DoctorShell section="oncall" title={<PageHeader title="Plantão" meta={live ? 'Você está atendendo a fila agora' : 'Atendimento sem horário marcado'} />}>
      <LockedAction capability="on_call" label="Entrar no plantão" layout="panel" title="Plantão ainda bloqueado">
        {live ? <OnCallDashboard /> : <OnCallScreen />}
      </LockedAction>
    </DoctorShell>
  );
}
