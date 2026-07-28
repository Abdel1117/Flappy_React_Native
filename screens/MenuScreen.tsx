import { Pressable, StyleSheet, Text, View } from "react-native";
import { Palette } from "../constants/theme";

type Props = {
  palette: Palette;
  highScore: number;
  onPlay: () => void;
  onOptions: () => void;
};

export default function MenuScreen({ palette, highScore, onPlay, onOptions }: Props) {
  return (
    <View style={[styles.container, { backgroundColor: palette.sky[0] }]}>
      <Text style={styles.title}>Flappy</Text>
      <Text style={styles.subtitle}>Bird</Text>

      <View style={[styles.birdPreview, { backgroundColor: palette.bird, borderColor: palette.birdWing }]} />

      <Text style={styles.highScore}>Meilleur score : {highScore}</Text>

      <Pressable style={[styles.button, { backgroundColor: palette.bird }]} onPress={onPlay}>
        <Text style={styles.buttonText}>Jouer</Text>
      </Pressable>

      <Pressable style={[styles.button, styles.buttonSecondary]} onPress={onOptions}>
        <Text style={styles.buttonTextSecondary}>Options</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 52,
    fontWeight: "800",
    color: "#fff",
    textShadowColor: "rgba(0,0,0,0.3)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  subtitle: {
    fontSize: 30,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 24,
  },
  birdPreview: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 4,
    marginBottom: 24,
  },
  highScore: {
    fontSize: 16,
    color: "#fff",
    marginBottom: 32,
    fontWeight: "600",
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 14,
    marginBottom: 16,
    minWidth: 220,
    alignItems: "center",
  },
  buttonSecondary: {
    backgroundColor: "rgba(255,255,255,0.85)",
  },
  buttonText: {
    fontSize: 20,
    fontWeight: "800",
    color: "#222",
  },
  buttonTextSecondary: {
    fontSize: 18,
    fontWeight: "700",
    color: "#222",
  },
});
