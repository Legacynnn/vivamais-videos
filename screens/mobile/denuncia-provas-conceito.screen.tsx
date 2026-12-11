import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AttachmentPicker } from '~/components/chat/AttachmentPicker';
import { AudioRecorder } from '~/components/chat/AudioRecorder';
import { BrandSheet } from '~/components/ui/BrandSheet';
import { NewReportScreen } from '~/components/whistleblowing/NewReportScreen';
import { EVIDENCE_HELP } from '~/lib/whistleblowing/evidence';

import { fixture } from '@screens/fixture';
import { anaCompany } from '@screens/fixtures/ana-company';
import { channelId, channelQueries, reportDescription, reportLocation, reportTitle } from '@screens/fixtures/denuncia';

export const meta = { audience: 'empresa', title: 'Provas: gravar e galeria (conceito)', route: '(client)/profile/reports/new' };

const MB = 1024 * 1024;
const audio = { uri: 'file:///draft/audio-26-11.m4a', name: 'audio-26-11.m4a', mimeType: 'audio/m4a', size: 412000 };
const photo = { uri: 'file:///draft/IMG_2041.jpg', name: 'IMG_2041.jpg', mimeType: 'image/jpeg', size: 2411724 };
const video = { uri: 'file:///draft/VID_2042.mov', name: 'VID_2042.mov', mimeType: 'video/quicktime', size: 18874368 };

const form = {
  title: reportTitle,
  isAnonymous: true,
  category: 'HARASSMENT',
  severity: 'HIGH',
  location: reportLocation,
  occurredAt: new Date(2026, 10, 24, 12),
  description: reportDescription,
};

const base = { user: anaCompany, queries: channelQueries, props: { channelId }, scroll: 1040 };
const withFiles = (files: unknown[], extra: Record<string, unknown> = {}) => ({ ...base, ...extra, draft: { form, files } });
const recording = (seconds: number, samples: number) => withFiles([], { concept: 'gravando', clock: { seconds, samples } });

export const states = {
  vazio: withFiles([]),
  opcoes: withFiles([], { concept: 'opcoes' }),
  gravando: recording(7, 40),
  'gravando-2': recording(7, 45),
  'gravando-3': recording(8, 51),
  'gravando-4': recording(8, 56),
  gravado: withFiles([audio]),
  galeria: withFiles([photo]),
  'galeria-video': withFiles([video]),
  'provas-completo': withFiles([audio, photo, video]),
  'provas-completo-enviando': withFiles([audio, photo, video], { hang: true, press: ['Enviar denúncia'] }),
};

function freezeTimers({ seconds, samples }: { seconds: number; samples: number }) {
  window.setInterval = ((callback: () => void, delay?: number) => {
    const runs = delay !== undefined && delay >= 1000 ? seconds : delay !== undefined && delay <= 100 ? samples : 0;
    for (let i = 0; i < runs; i += 1) callback();
    return 0;
  }) as unknown as typeof window.setInterval;
}

const noop = () => {};

function Recording() {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: '#fff', paddingBottom: insets.bottom }}>
      <AudioRecorder onSend={noop} onCancel={noop} />
    </View>
  );
}

function Concept() {
  const mode = fixture().concept as string | undefined;
  useState(() => {
    if (mode === 'gravando') freezeTimers(fixture().clock as { seconds: number; samples: number });
    return null;
  });
  return (
    <View style={{ flex: 1 }}>
      <NewReportScreen channelId={channelId} />
      {mode === 'opcoes' ? (
        <BrandSheet visible onClose={noop} title="Anexar">
          <AttachmentPicker
            inSheet
            onFilePicked={noop}
            onAudioRecord={noop}
            onClose={noop}
            description={EVIDENCE_HELP}
            documentTypes={['application/pdf']}
            maxBytes={10 * MB}
            audioMaxBytes={25 * MB}
            videoMaxBytes={100 * MB}
          />
        </BrandSheet>
      ) : null}
      {mode === 'gravando' ? <Recording /> : null}
    </View>
  );
}

export default Concept;
