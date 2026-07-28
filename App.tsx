import AsyncStorage from "@react-native-async-storage/async-storage";
import { setAudioModeAsync } from "expo-audio";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { COLORBLIND_PALETTE, NORMAL_PALETTE } from "./constants/theme";
import { SettingsProvider, useSettings } from "./context/SettingsContext";
import GameScreen from "./screens/GameScreen";
import LegalScreen from "./screens/LegalScreen";
import MenuScreen from "./screens/MenuScreen";
import OptionsScreen from "./screens/OptionsScreen";

const HIGH_SCORE_KEY = "flappy:highScore";

type Screen = "menu" | "options" | "legal" | "game";

function Root() {
  const { colorBlindEnabled, soundEnabled } = useSettings();
  const [screen, setScreen] = useState<Screen>("menu");
  const [highScore, setHighScore] = useState(0);

  const palette = colorBlindEnabled ? COLORBLIND_PALETTE : NORMAL_PALETTE;

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, interruptionMode: "mixWithOthers" });
    AsyncStorage.getItem(HIGH_SCORE_KEY).then((raw) => {
      if (raw) setHighScore(parseInt(raw, 10) || 0);
    });
  }, []);

  function handleGameOver(score: number) {
    if (score > highScore) {
      setHighScore(score);
      AsyncStorage.setItem(HIGH_SCORE_KEY, String(score)).catch(() => {});
    }
  }

  return (
    <View style={styles.flex}>
      <StatusBar style="light" />
      {screen === "menu" && (
        <MenuScreen
          palette={palette}
          highScore={highScore}
          onPlay={() => setScreen("game")}
          onOptions={() => setScreen("options")}
        />
      )}
      {screen === "options" && (
        <OptionsScreen
          palette={palette}
          onBack={() => setScreen("menu")}
          onLegal={() => setScreen("legal")}
        />
      )}
      {screen === "legal" && (
        <LegalScreen palette={palette} onBack={() => setScreen("options")} />
      )}
      {screen === "game" && (
        <GameScreen
          palette={palette}
          soundEnabled={soundEnabled}
          highScore={highScore}
          onExit={() => setScreen("menu")}
          onGameOver={handleGameOver}
        />
      )}
    </View>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <Root />
    </SettingsProvider>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
