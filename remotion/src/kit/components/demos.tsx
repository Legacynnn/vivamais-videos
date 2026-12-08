import { Headline } from '../text';
import { Scene } from '../scene';
import { Phone, phonePlace, pointOn } from '../devices';
import { Screen } from '../screen';
import { center, shotRect } from '../shots';
import { Badge, StatChip } from './stat-chip';
import { UiCallout } from './callout';
import { BentoBuild } from './bento';
import { CtaMark } from './cta-mark';
import { AgentRun } from './agent-run';
import { TypeField } from './type-field';
import { ScreenTour } from './screen-tour';
import { Spotlight, Stage } from './stage';
import { Toast } from './toast';
import { ChatExchange } from './chat';
import { DOCTOR_RAFAEL, DoctorCard } from './doctor-card';
import { ChecklistCard } from './checklist';
import { PlanCard } from './plan-card';
import { DatePick } from './date-pick';

const PLACE = phonePlace(540, 1000, 1.3);

export function DemoCallout() {
  const r = shotRect('client-home--helena', 'painel');
  const s = shotRect('client-home--helena', 'superia');
  const rc = center(r);
  const sc = center(s);
  return (
    <Scene ground="tile">
      <Phone place={PLACE}>
        <Screen id="client-home--helena" />
      </Phone>
      <UiCallout
        targets={[
          { at: pointOn(PLACE, sc.x, sc.y), label: 'Super IA', from: 14, side: 'above', reach: 130 },
          { at: pointOn(PLACE, rc.x, rc.y), label: 'Consulta amanhã 10:00', from: 38, side: 'below', reach: 100 },
        ]}
      />
    </Scene>
  );
}

export function DemoBento() {
  return (
    <Scene ground="tile">
      <Headline text="Tudo num só lugar" accent="num só lugar" from={4} />
      <BentoBuild
        tiles={[
          { title: 'Consulta', text: 'Vídeo ou chat, no horário que você escolhe', icon: 'calendar' },
          { title: 'Receita', text: 'Digital, na hora, com validade', icon: 'doc' },
          { title: 'Super IA', text: 'Tire dúvidas sobre sua saúde', icon: 'sparkle', span: 2 },
          { title: 'Médicos', text: 'Registro conferido no CRM', icon: 'shield' },
          { title: 'Histórico', text: 'Tudo guardado no app', icon: 'clock' },
        ]}
      />
    </Scene>
  );
}

export function DemoCta() {
  return (
    <Scene ground="white">
      <CtaMark chips={['Consulta', 'Receita', 'Super IA', 'Exames', 'Plantão']} title="Mais saúde pra você" action="Baixe o Viva Mais" />
    </Scene>
  );
}

export function DemoAgent() {
  return (
    <Scene ground="tile">
      <Headline text="A IA prepara sua consulta" accent="IA" from={4} />
      <AgentRun
        steps={[
          { label: 'Lendo seu histórico', detail: '3 consultas encontradas' },
          { label: 'Conferindo suas receitas', detail: 'Dipirona 500 mg' },
          { label: 'Montando o resumo', detail: 'Pronto para o Dr. Rafael' },
        ]}
      />
    </Scene>
  );
}

export function DemoType() {
  return (
    <Scene ground="tile">
      <Headline text="Conte o que você sente" accent="sente" from={4} />
      <TypeField label="Qual o seu sintoma?" value="Dor no joelho ao subir escada" button="Continuar" />
    </Scene>
  );
}

export function DemoTour() {
  return (
    <Scene ground="tile">
      <Headline text="Do início à consulta" accent="consulta" from={4} />
      <ScreenTour
        steps={[
          { id: 'client-home--helena', label: 'Início', at: 0 },
          { id: 'search-results--cardio', label: 'Busque o especialista', at: 40 },
          { id: 'doctor-profile--default', label: 'Escolha o horário', at: 84 },
        ]}
      />
    </Scene>
  );
}

export function DemoStage() {
  const r = shotRect('client-home--helena', 'painel');
  return (
    <Scene ground="tile">
      <Stage>
        <Phone place={PLACE}>
          <Screen id="client-home--helena" />
        </Phone>
      </Stage>
      <Spotlight place={PLACE} rect={r} from={36} label="Sua próxima consulta" />
    </Scene>
  );
}

export function DemoToast() {
  return (
    <Scene ground="mesh">
      <Toast icon="calendar" title="Consulta confirmada" body="Dr. Rafael Menezes, amanhã às 10:00" from={10} />
      <Toast icon="doc" title="Receita pronta" body="Dipirona 500 mg. Toque para abrir" from={50} y={330} />
    </Scene>
  );
}

export function DemoChat() {
  return (
    <Scene ground="white">
      <Headline text="Pergunte à Super IA" accent="Super IA" from={4} />
      <ChatExchange question="Como tomo a receita?" answer="Dipirona 500 mg de 6 em 6 horas, se tiver dor. É o que está na sua receita da consulta com a Dra. Camila Rocha." />
    </Scene>
  );
}

export function DemoStat() {
  return (
    <Scene ground="tile">
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 800, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
        <div style={{ display: 'flex', gap: 28 }}>
          <StatChip stat={{ value: 24, suffix: ' h', label: 'médicos online' }} from={8} />
          <StatChip stat={{ value: 98, suffix: '%', label: 'atendidos no dia' }} from={18} />
        </div>
        <div style={{ display: 'flex', gap: 20 }}>
          <Badge label="CRM conferido" from={34} />
          <Badge label="Receita digital" icon="doc" from={42} />
        </div>
      </div>
    </Scene>
  );
}

export function DemoDoctor() {
  return (
    <Scene ground="tile">
      <Headline text="Escolha seu médico" accent="médico" from={4} />
      <DoctorCard doctor={DOCTOR_RAFAEL} />
    </Scene>
  );
}

export function DemoChecklist() {
  return (
    <Scene ground="tile">
      <Headline text="Prepare sua consulta" accent="consulta" from={4} />
      <ChecklistCard title="Antes de entrar" items={['Documento enviado', 'Anamnese preenchida', 'Exames anexados', 'Câmera testada']} />
    </Scene>
  );
}

export function DemoPlan() {
  return (
    <Scene ground="tile">
      <PlanCard plan={{ name: 'Plano Viva Mais', price: 'R$ 29,90', period: '/mês', tag: 'Mais escolhido', perks: ['Consultas com especialistas', 'Super IA sem limite', 'Receita digital'], cta: 'Assinar agora' }} />
    </Scene>
  );
}

export function DemoDate() {
  return (
    <Scene ground="tile">
      <Headline text="Escolha dia e horário" accent="horário" from={4} />
      <DatePick />
    </Scene>
  );
}
