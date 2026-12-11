const { withFallback } = require("./stub.cjs");

let tick = 0;
const level = () => {
  tick += 1;
  const noise = Math.abs(Math.sin(tick * 12.9898) * 43758.5453) % 1;
  const swell = 0.55 + 0.45 * Math.sin(tick / 5);
  return -48 + 44 * noise * swell;
};

const recorder = {
  uri: "file:///recording.m4a",
  prepareToRecordAsync: async () => {},
  record: () => {},
  stop: async () => {},
  getStatus: () => ({ metering: level(), isRecording: true, durationMillis: 0 }),
};

module.exports = withFallback({
  useAudioRecorder: () => recorder,
  AudioModule: {
    requestRecordingPermissionsAsync: async () => ({ granted: true }),
    setAudioModeAsync: async () => {},
  },
  RecordingPresets: { HIGH_QUALITY: {}, LOW_QUALITY: {} },
});
