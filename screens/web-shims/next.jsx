const React = require("react");
const { withFallback } = require("../shims/stub.cjs");

const noop = () => {};
const fixture = () => globalThis.__vmsFixture ?? {};
const router = { push: noop, replace: noop, back: noop, forward: noop, refresh: noop, prefetch: noop };
const params = () => fixture().params ?? {};
const search = () => new URLSearchParams(fixture().search ?? {});
const publicBase = "assets/screens/img/web-public";

function asset(src) {
  if (typeof src === "object" && src) return src.src ?? "";
  if (typeof src === "string" && src.startsWith("/") && !src.startsWith("//")) return `${publicBase}${src}`;
  return src ?? "";
}

function Image({ src, alt = "", fill, priority, placeholder, blurDataURL, loader, quality, unoptimized, style, width, height, ...rest }) {
  const box = fill ? { position: "absolute", inset: 0, width: "100%", height: "100%", ...style } : style;
  return <img src={asset(src)} alt={alt} width={fill ? undefined : width} height={fill ? undefined : height} style={box} {...rest} />;
}

function Link({ href, children, prefetch, replace, scroll, shallow, passHref, legacyBehavior, ...rest }) {
  const target = typeof href === "object" && href ? `${href.pathname ?? ""}${href.query ? `?${new URLSearchParams(href.query)}` : ""}` : href;
  return (
    <a href={target} {...rest}>
      {children}
    </a>
  );
}

function dynamic(loader, options = {}) {
  const Lazy = React.lazy(async () => {
    const mod = await (typeof loader === "function" ? loader() : loader);
    const component = mod && mod.default ? mod.default : mod;
    return { default: component };
  });
  return function Dynamic(props) {
    return <React.Suspense fallback={options.loading ? React.createElement(options.loading) : null}>{<Lazy {...props} />}</React.Suspense>;
  };
}

const redirect = () => {};
const Passthrough = ({ children }) => children ?? null;

module.exports = {
  navigation: withFallback({
    useRouter: () => router,
    usePathname: () => fixture().pathname ?? "/",
    useParams: params,
    useSearchParams: search,
    useSelectedLayoutSegment: () => null,
    useSelectedLayoutSegments: () => [],
    redirect,
    permanentRedirect: redirect,
    notFound: noop,
  }),
  link: withFallback({ default: Link, useLinkStatus: () => ({ pending: false }) }),
  image: withFallback({ default: Image }),
  dynamic: withFallback({ default: dynamic }),
  script: withFallback({ default: () => null }),
  font: withFallback({}),
  generic: withFallback({ default: Passthrough }),
};
