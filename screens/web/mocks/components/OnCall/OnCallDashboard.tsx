import { LogOutIcon, VideoIcon } from '@vivamais/web-ui/icons';
import { Avatar } from '@vivamais/web-ui/primitives/Avatar';
import { Button } from '@vivamais/web-ui/primitives/Button';
import { EmptyState } from '@vivamais/web-ui/primitives/EmptyState';
import { ThemeProvider } from '@vivamais/web-ui/theme';

import PatientQueueList from '@/components/OnCall/PatientQueueList';
import { fixture } from '@screens/fixture';

type Entry = Parameters<typeof PatientQueueList>[0]['queue'][number];

export default function OnCallDashboard() {
  const queue = ((fixture().onCallQueue as Entry[] | undefined) ?? []).filter((e) => e.status !== 'in_progress' || true);
  const current = queue.find((entry) => entry.status === 'in_progress') ?? null;
  const waiting = queue.filter((entry) => entry.status !== 'in_progress');
  const count = waiting.length;

  return (
    <ThemeProvider>
      <div className="flex flex-col gap-3">
        <section className="bg-tile rounded-card flex flex-wrap items-center gap-x-6 gap-y-4 p-4 sm:px-6 sm:py-5">
          <div className="flex min-w-0 grow flex-col gap-2">
            <span className="bg-card text-caption text-foreground flex w-fit items-center gap-2 rounded-full py-1 pr-3 pl-2.5 font-medium">
              <span aria-hidden className="bg-secondary size-2 rounded-full" />
              No plantão
            </span>
            <div className="flex flex-col gap-0.5">
              <p className="font-display text-foreground text-[22px] leading-7 font-semibold tabular-nums">
                {count === 1 ? '1 paciente na fila' : `${count} pacientes na fila`}
              </p>
              <p className="text-label text-muted-foreground">A fila atualiza sozinha. Novos pacientes aparecem aqui.</p>
            </div>
          </div>
          <Button label="Encerrar plantão" variant="secondary" size="lg" icon={<LogOutIcon size={16} />} className="rounded-full" />
        </section>

        <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_340px]">
          <PatientQueueList queue={waiting} isLoading={false} onSelectPatient={() => {}} hasActiveConsultation={current !== null} />
          <section className="bg-tile rounded-card flex flex-col p-2">
            <h2 className="text-label text-foreground flex min-h-10 items-center gap-2.5 px-2 pt-1 pb-1.5 font-medium">
              <span aria-hidden className={current ? 'bg-success-soft text-success-strong flex size-7 items-center justify-center rounded-full' : 'bg-card text-foreground-body flex size-7 items-center justify-center rounded-full'}>
                <VideoIcon size={14} />
              </span>
              Em atendimento
            </h2>
            {current ? (
              <div className="bg-card rounded-tile flex flex-col gap-4 p-4">
                <div className="flex items-center gap-3">
                  <Avatar name={current.patient.name} src={current.patient.avatar_url} size={36} tooltip={false} />
                  <div className="flex min-w-0 flex-col">
                    <span className="text-label text-foreground truncate font-medium">{current.patient.name}</span>
                    <span className="text-caption text-muted-foreground">Consulta em andamento</span>
                  </div>
                </div>
                <Button label="Voltar para a chamada" variant="primary" size="lg" icon={<VideoIcon size={16} />} className="w-full rounded-full" />
                <Button label="Encerrar consulta" variant="ghost" size="lg" className="text-destructive w-full rounded-full" />
              </div>
            ) : (
              <div className="bg-card rounded-tile px-4 py-8">
                <EmptyState align="center" icon={<VideoIcon size={24} />} title="Nenhum atendimento agora" description="Escolha um paciente da fila para abrir a pré-consulta." />
              </div>
            )}
          </section>
        </div>
      </div>
    </ThemeProvider>
  );
}
