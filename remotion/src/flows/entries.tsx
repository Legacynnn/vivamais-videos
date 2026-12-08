import type { ComponentType } from 'react';
import type { Entry } from '../registry';
import { Flow, flowFrames, flowMarkers } from './Flow';
import { FLOWS, type FlowDef } from './data';

export const FLOW_FOLDER = 'Flows';

const entryOf = (f: FlowDef): Entry => ({
  id: f.id,
  title: f.title,
  folder: FLOW_FOLDER,
  fps: 30,
  width: 1206,
  height: 2622,
  description: f.description,
  audience: f.audience,
  group: f.group,
  tags: f.tags,
  load: async () => ({
    component: (() => <Flow steps={f.steps} />) as ComponentType<Record<string, unknown>>,
    durationInFrames: flowFrames(f.steps),
    markers: flowMarkers(f.steps),
  }),
});

export const FLOW_ENTRIES: Entry[] = FLOWS.map(entryOf);
