const React = require("react");
const RN = require("./react-native.jsx");
const { css } = require("./style.cjs");
const { withFallback, deep } = require("./stub.cjs");

const INSETS = { top: 59, bottom: 34, left: 0, right: 0 };
const noop = () => {};

function SafeAreaView({ edges, style, className, children, ...rest }) {
  const all = !edges;
  const pad = { paddingTop: all || edges.includes("top") ? INSETS.top : 0, paddingBottom: all || edges.includes("bottom") ? INSETS.bottom : 0 };
  return (
    <RN.View className={className} style={[pad, style]} {...rest}>
      {children}
    </RN.View>
  );
}

function LinearGradient({ colors = [], locations, start = { x: 0.5, y: 0 }, end = { x: 0.5, y: 1 }, style, className, children, ...rest }) {
  const angle = (Math.atan2(end.x - start.x, start.y - end.y) * 180) / Math.PI;
  const stops = colors.map((color, i) => (locations ? `${color} ${locations[i] * 100}%` : color)).join(", ");
  return (
    <div className={["rn-view", className].filter(Boolean).join(" ")} style={{ ...css(style), backgroundImage: `linear-gradient(${angle}deg, ${stops})` }} data-testid={rest.testID}>
      {children}
    </div>
  );
}

const router = { push: noop, replace: noop, back: noop, navigate: noop, dismiss: noop, dismissAll: noop, dismissTo: noop, setParams: noop, canGoBack: () => true, canDismiss: () => true, prefetch: noop };
const params = () => globalThis.__vmsFixture?.params ?? {};
const Passthrough = ({ children }) => children ?? null;

module.exports = {
  safeArea: withFallback({
    SafeAreaView,
    SafeAreaProvider: Passthrough,
    useSafeAreaInsets: () => INSETS,
    useSafeAreaFrame: () => ({ x: 0, y: 0, width: 402, height: 874 }),
    initialWindowMetrics: { insets: INSETS, frame: { x: 0, y: 0, width: 402, height: 874 } },
  }),
  linearGradient: withFallback({ LinearGradient, default: LinearGradient }),
  expoImage: withFallback({ Image: RN.Image, ImageBackground: RN.ImageBackground, default: RN.Image }),
  expoRouter: withFallback({
    router,
    useRouter: () => router,
    useNavigation: () => ({ ...router, setOptions: noop, addListener: () => noop, goBack: noop, getParent: () => null, getState: () => ({ routes: [], index: 0 }), isFocused: () => true }),
    useLocalSearchParams: params,
    useGlobalSearchParams: params,
    usePathname: () => globalThis.__vmsFixture?.pathname ?? "/",
    useSegments: () => [],
    useFocusEffect: noop,
    useIsFocused: () => true,
    Link: ({ children }) => children ?? null,
    Redirect: () => null,
    Stack: Object.assign(Passthrough, { Screen: () => null }),
    Tabs: Object.assign(Passthrough, { Screen: () => null }),
    Slot: Passthrough,
  }),
  query: require("./query.cjs").query,
  nativewind: withFallback({ cssInterop: (component) => component, remapProps: (component) => component, useColorScheme: () => ({ colorScheme: "light", setColorScheme: noop, toggleColorScheme: noop }), vars: (values) => values, styled: (component) => component }),
  uitextview: withFallback({ UITextView: RN.Text, default: RN.Text }),
  keyboard: withFallback({ KeyboardAwareScrollView: RN.ScrollView, KeyboardAvoidingView: RN.View, KeyboardStickyView: RN.View, KeyboardProvider: Passthrough, useKeyboardHandler: noop, useReanimatedKeyboardAnimation: () => ({ height: { value: 0, get: () => 0 }, progress: { value: 0, get: () => 0 } }) }),
  gesture: withFallback({ GestureHandlerRootView: RN.View, GestureDetector: Passthrough, ScrollView: RN.ScrollView, FlatList: RN.FlatList, Pressable: RN.View, Gesture: deep, default: Passthrough, Swipeable: Passthrough, ReanimatedSwipeable: Passthrough }),
  legendList: withFallback({ LegendList: RN.FlatList, AnimatedLegendList: RN.FlatList, default: RN.FlatList }),
  generic: withFallback({}),
};
