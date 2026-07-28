import { Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { Palette } from "../constants/theme";
import { useSettings } from "../context/SettingsContext";

type Props = {
  palette: Palette;
  onBack: () => void;
  onLegal: () => void;
};

export default function OptionsScreen({ palette, onBack, onLegal }: Props) {
  const { soundEnabled, colorBlindEnabled, setSoundEnabled, setColorBlindEnabled } =
    useSettings();

  return (
    <View style={[styles.container, { backgroundColor: palette.sky[0] }]}>
      <Text style={styles.title}>Options</Text>

      <View style={styles.row}>
        <Text style={styles.rowLabel}>Son</Text>
        <Switch value={soundEnabled} onValueChange={setSoundEnabled} />
      </View>

      <View style={styles.row}>
        <View style={styles.rowLabelWrap}>
          <Text style={styles.rowLabel}>Mode daltonien</Text>
          <Text style={styles.rowHint}>Palette à contraste renforcé</Text>
        </View>
        <Switch value={colorBlindEnabled} onValueChange={setColorBlindEnabled} />
      </View>

      <Pressable style={styles.legalLink} onPress={onLegal}>
        <Text style={styles.legalLinkText}>Mentions légales</Text>
      </Pressable>

      <Pressable style={[styles.button, { backgroundColor: palette.bird }]} onPress={onBack}>
        <Text style={styles.buttonText}>Retour</Text>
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
    fontSize: 36,
    fontWeight: "800",
    color: "#fff",
    marginBottom: 32,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(255,255,255,0.85)",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 20,
    width: "100%",
    maxWidth: 340,
    marginBottom: 16,
  },
  rowLabelWrap: { flexShrink: 1, paddingRight: 12 },
  rowLabel: { fontSize: 18, fontWeight: "700", color: "#222" },
  rowHint: { fontSize: 12, color: "#555", marginTop: 2 },
  legalLink: { marginTop: 20 },
  legalLinkText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
    textDecorationLine: "underline",
  },
  button: {
    marginTop: 24,
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 14,
    minWidth: 220,
    alignItems: "center",
  },
  buttonText: { fontSize: 18, fontWeight: "800", color: "#222" },
});
