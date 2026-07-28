import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useState,
} from "react";

const STORAGE_KEY = "flappy:settings";

type Settings = {
  soundEnabled: boolean;
  colorBlindEnabled: boolean;
};

type SettingsContextValue = Settings & {
  ready: boolean;
  setSoundEnabled: (value: boolean) => void;
  setColorBlindEnabled: (value: boolean) => void;
};

const DEFAULT_SETTINGS: Settings = {
  soundEnabled: true,
  colorBlindEnabled: false,
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: PropsWithChildren) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(raw) });
      })
      .finally(() => setReady(true));
  }, []);

  function persist(next: Settings) {
    setSettings(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  }

  return (
    <SettingsContext.Provider
      value={{
        ...settings,
        ready,
        setSoundEnabled: (value) => persist({ ...settings, soundEnabled: value }),
        setColorBlindEnabled: (value) =>
          persist({ ...settings, colorBlindEnabled: value }),
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}
