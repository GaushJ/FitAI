// Manual mocks for native modules that touch platform APIs Jest can't run.
jest.mock("expo-secure-store", () => {
  const store = new Map();
  return {
    getItemAsync: jest.fn((key) => Promise.resolve(store.get(key) ?? null)),
    setItemAsync: jest.fn((key, value) => {
      store.set(key, value);
      return Promise.resolve();
    }),
    deleteItemAsync: jest.fn((key) => {
      store.delete(key);
      return Promise.resolve();
    }),
  };
});

// See __mocks__/@gorhom/bottom-sheet.js for why this needs a manual mock.
jest.mock("@gorhom/bottom-sheet");

jest.mock("expo-audio", () => ({
  RecordingPresets: { HIGH_QUALITY: {} },
  requestRecordingPermissionsAsync: jest.fn(() => Promise.resolve({ granted: true })),
  useAudioRecorder: jest.fn(() => ({
    prepareToRecordAsync: jest.fn(() => Promise.resolve()),
    record: jest.fn(),
    stop: jest.fn(() => Promise.resolve()),
    uri: "file:///mock-recording.m4a",
  })),
}));

jest.mock("expo-image-picker", () => ({
  requestCameraPermissionsAsync: jest.fn(() => Promise.resolve({ granted: true })),
  requestMediaLibraryPermissionsAsync: jest.fn(() => Promise.resolve({ granted: true })),
  launchCameraAsync: jest.fn(() => Promise.resolve({ canceled: true, assets: null })),
  launchImageLibraryAsync: jest.fn(() => Promise.resolve({ canceled: true, assets: null })),
}));

// Components render outside a navigator in tests, so run focus effects like a plain mount effect.
// (Stubbed rather than required: the real module pulls in ESM Jest can't parse.) `mockRouter`
// is one shared object so tests can assert on navigation; `mockSearchParams.current` sets the route params.
const mockSearchParams = { current: {} };
const mockRouter = {
  push: jest.fn(),
  replace: jest.fn(),
  navigate: jest.fn(),
  back: jest.fn(),
  canGoBack: jest.fn(() => true),
  dismissTo: jest.fn(),
  setParams: jest.fn((params) => {
    mockSearchParams.current = { ...mockSearchParams.current, ...params };
  }),
};
jest.mock("expo-router", () => {
  const { useEffect } = require("react");
  return {
    useFocusEffect: (effect) => useEffect(effect, [effect]),
    useRouter: () => mockRouter,
    useLocalSearchParams: () => mockSearchParams.current,
    __mockRouter: mockRouter,
    __mockSearchParams: mockSearchParams,
  };
});

jest.mock("expo-keep-awake", () => ({ useKeepAwake: jest.fn() }));

jest.mock("expo-notifications", () => ({
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(() => Promise.resolve(null)),
  getPermissionsAsync: jest.fn(() => Promise.resolve({ granted: true, canAskAgain: true, status: "granted" })),
  requestPermissionsAsync: jest.fn(() => Promise.resolve({ granted: true, canAskAgain: true, status: "granted" })),
  getAllScheduledNotificationsAsync: jest.fn(() => Promise.resolve([])),
  cancelScheduledNotificationAsync: jest.fn(() => Promise.resolve()),
  scheduleNotificationAsync: jest.fn(() => Promise.resolve("scheduled")),
  useLastNotificationResponse: jest.fn(() => null),
  clearLastNotificationResponseAsync: jest.fn(() => Promise.resolve()),
  AndroidImportance: { HIGH: 6 },
  SchedulableTriggerInputTypes: { WEEKLY: "weekly", TIME_INTERVAL: "timeInterval" },
}));

require("react-native-gesture-handler/jestSetup");
// Swipeable and GestureDetector reach into Reanimated's worklets at render time, which can't run
// under Jest (see __mocks__/@gorhom/bottom-sheet.js); tests drive the buttons, not the gestures.
jest.mock("react-native-gesture-handler", () => ({
  ...jest.requireActual("react-native-gesture-handler"),
  Swipeable: ({ children }) => children,
  GestureDetector: ({ children }) => children,
}));

jest.mock("expo-file-system", () => ({
  Paths: { cache: "file:///cache/" },
  Directory: jest.fn(),
  File: { downloadFileAsync: jest.fn(() => Promise.resolve({ uri: "file:///cache/brand_preferences.xlsx" })) },
}));

jest.mock("expo-sharing", () => ({ shareAsync: jest.fn(() => Promise.resolve()) }));

jest.mock("expo-document-picker", () => ({
  getDocumentAsync: jest.fn(() => Promise.resolve({ canceled: true, assets: null })),
}));
