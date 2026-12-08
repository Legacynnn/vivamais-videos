import { staticFile } from 'remotion';
import { COLOR } from '../tokens';
import { Avatar, CARD, Chip, DISPLAY, Icon, Rise, TEXT } from './ui';

export const DOCTOR_RAFAEL = { name: 'Dr. Rafael Menezes', specialty: 'Cardiologia', crm: 'CRM 123456/SP', photo: staticFile('people/rafael-hd.jpg'), rating: '4,9', next: 'Amanhã 10:00' };
export type DoctorCardData = typeof DOCTOR_RAFAEL;

export function DoctorCard({ doctor, from = 8, y = 760, w = 904 }: { doctor: DoctorCardData; from?: number; y?: number; w?: number }) {
  return (
    <Rise from={from} len={18} dist={44} style={{ position: 'absolute', left: (1080 - w) / 2, top: y, width: w }}>
      <div style={{ ...CARD, padding: 44, display: 'flex', flexDirection: 'column', gap: 36 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
          <Avatar src={doctor.photo} size={190} />
          <div>
            <div style={{ ...DISPLAY, fontSize: 52, lineHeight: 1.1 }}>{doctor.name}</div>
            <div style={{ ...TEXT, fontSize: 34, color: COLOR.violet600, fontWeight: 500, marginTop: 10 }}>{doctor.specialty}</div>
            <div style={{ ...TEXT, fontSize: 28, color: COLOR.ink500, marginTop: 6 }}>{doctor.crm}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          <Chip tone="plain" size={30}>
            <Icon name="star" size={30} color={COLOR.violet600} />
            {doctor.rating}
          </Chip>
          <Chip tone="soft" size={30}>
            <Icon name="calendar" size={30} color={COLOR.violet700} />
            {doctor.next}
          </Chip>
        </div>
      </div>
    </Rise>
  );
}
