(window as unknown as { remotion_staticBase: string }).remotion_staticBase = "/remotion-public";

const { createRoot } = await import("react-dom/client");
const { VideoFrame } = await import("./frame");

createRoot(document.getElementById("root")!).render(<VideoFrame />);
