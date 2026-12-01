import { Composition } from 'remotion';
import { Booking, BOOKING_FRAMES } from './Booking';
import { Agendamento, AGENDAMENTO_FRAMES } from './agendamento/Agendamento';
import { IAAplicada, IA_FRAMES } from './ia-aplicada/IAAplicada';
import { Jornada, JORNADA_FRAMES } from './jornada/Jornada';
import { SalaPreview, SALA_PREVIEW_FRAMES } from './jornada/ports/SalaPreview';
import { Prontuario, PRONTUARIO_FRAMES } from './prontuario/Prontuario';
import { SearchPilot, SEARCH_PILOT_FRAMES } from './SearchPilot';

export const Root = () => (
  <>
    <Composition id="ia-aplicada" component={IAAplicada} durationInFrames={IA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="agendamento" component={Agendamento} durationInFrames={AGENDAMENTO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="booking" component={Booking} durationInFrames={BOOKING_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="search-pilot" component={SearchPilot} durationInFrames={SEARCH_PILOT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="jornada" component={Jornada} durationInFrames={JORNADA_FRAMES} fps={30} width={1920} height={1080} defaultProps={{}} />
    <Composition id="prontuario" component={Prontuario} durationInFrames={PRONTUARIO_FRAMES} fps={30} width={1080} height={1920} defaultProps={{}} />
    <Composition id="SalaPreview" component={SalaPreview} durationInFrames={SALA_PREVIEW_FRAMES} fps={30} width={1280} height={800} />
  </>
);
