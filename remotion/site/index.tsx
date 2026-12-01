export { motionValue } from 'framer-motion';
export { cn } from '@vivamais/web-ui/lib/utils';
export * as icons from '@vivamais/web-ui/icons';
export { AiOrb } from '@vivamais/web-ui/primitives/AiOrb';
export { LOGO } from '@vivamais/brand/logo';
export { default as doctorPhoto } from '@/assets/brand/doctor-julia.webp';
export { Img } from '@/components/landing/Img';

export { Desk } from '@/components/landing/doctors/scene/Desk';
export { ClockContext, PhoneContext } from '@/components/landing/doctors/scene/parts';
export { T as SCENE_T, DESK_W as SCENE_W, DESK_H as SCENE_H } from '@/components/landing/doctors/scene/timeline';

export { Prepare } from '@/components/landing/doctors/inConsult/prepare';
export {
  AiPanel,
  CallVideo,
  Recording,
  RecordSheet,
  RoomHeader,
  Transcript,
  Widget as RoomWidget,
  AskBar,
  aiShown,
} from '@/components/landing/doctors/inConsult/room';
export { Dossier, FinalizeModal } from '@/components/landing/doctors/inConsult/close';
export { Drawer, Orb, Shimmer, Typed, Wave, Initials, SHEET, SURFACE, BUTTON } from '@/components/landing/doctors/inConsult/kit';
export * as consult from '@/components/landing/doctors/inConsult/script';

export { WidgetView } from '@/components/landing/doctors/aiChat/widgets';
export * as chatDemo from '@/components/landing/doctors/aiChat/demo';
export { PROMPT_TAGS } from '@/components/landing/doctors/aiChat/prompts';
export * as heroScript from '@/components/landing/doctors/aiWidgets/script';

export { DocPage } from '@/components/landing/patient/showcase/DocPage';
export { Phone as ShowcasePhone } from '@/components/landing/patient/showcase/Phone';
