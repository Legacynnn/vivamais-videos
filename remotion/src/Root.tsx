import { Composition, Folder } from 'remotion';
import { REGISTRY, type Entry } from './registry';
import { FORMATS } from './kit/tokens';

const folders = [...new Set(REGISTRY.map((e) => e.folder))];

const cache = new Map<string, ReturnType<Entry['load']>>();
const load = (e: Entry) => {
  if (!cache.has(e.id)) cache.set(e.id, e.load());
  return cache.get(e.id)!;
};

const slug = (f: string) => f.replace(':', 'x');

const comp = (e: Entry, id = e.id, width = e.width, height = e.height) => (
  <Composition
    key={id}
    id={id}
    lazyComponent={() => load(e).then((m) => ({ default: m.component })) as never}
    calculateMetadata={async () => ({ durationInFrames: (await load(e)).durationInFrames })}
    durationInFrames={1}
    fps={e.fps}
    width={width}
    height={height}
    defaultProps={{}}
  />
);

export const Root = () => (
  <>
    {folders.map((f) => (
      <Folder key={f} name={f.normalize('NFD').replace(/[^\w-]/g, '')}>
        {REGISTRY.filter((e) => e.folder === f).flatMap((e) => [
          comp(e),
          ...(e.formats ?? [])
            .filter((fm) => !(FORMATS[fm].w === e.width && FORMATS[fm].h === e.height))
            .map((fm) => comp(e, `${e.id}--${slug(fm)}`, FORMATS[fm].w, FORMATS[fm].h)),
        ])}
      </Folder>
    ))}
  </>
);
