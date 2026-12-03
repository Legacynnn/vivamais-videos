import { Composition, Folder } from 'remotion';
import { REGISTRY, type Entry } from './registry';

const folders = [...new Set(REGISTRY.map((e) => e.folder))];

const cache = new Map<string, ReturnType<Entry['load']>>();
const load = (e: Entry) => {
  if (!cache.has(e.id)) cache.set(e.id, e.load());
  return cache.get(e.id)!;
};

const comp = (e: Entry) => (
  <Composition
    key={e.id}
    id={e.id}
    lazyComponent={() => load(e).then((m) => ({ default: m.component })) as never}
    calculateMetadata={async () => ({ durationInFrames: (await load(e)).durationInFrames })}
    durationInFrames={1}
    fps={e.fps}
    width={e.width}
    height={e.height}
    defaultProps={{}}
  />
);

export const Root = () => (
  <>
    {folders.map((f) => (
      <Folder key={f} name={f.normalize('NFD').replace(/[^\w-]/g, '')}>
        {REGISTRY.filter((e) => e.folder === f).map(comp)}
      </Folder>
    ))}
  </>
);
