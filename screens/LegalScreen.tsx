import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { CONTACT_EMAIL, EDITOR_NAME, PRIVACY_POLICY_URL } from "../constants/legal";
import { Palette } from "../constants/theme";

type Props = {
  palette: Palette;
  onBack: () => void;
};

export default function LegalScreen({ palette, onBack }: Props) {
  return (
    <View style={[styles.container, { backgroundColor: palette.sky[0] }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Mentions légales</Text>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Éditeur</Text>
          <Text style={styles.text}>{EDITOR_NAME}, développeur indépendant.</Text>
          <Text style={styles.text}>Contact : {CONTACT_EMAIL}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Confidentialité</Text>
          <Text style={styles.text}>
            Cette application ne collecte, ne transmet et ne partage aucune donnée
            personnelle. Le meilleur score et les préférences (son, mode daltonien)
            sont enregistrés uniquement sur cet appareil.
          </Text>
          <Pressable onPress={() => Linking.openURL(PRIVACY_POLICY_URL)}>
            <Text style={styles.link}>Voir la politique de confidentialité complète</Text>
          </Pressable>
        </View>

        <Pressable style={[styles.button, { backgroundColor: palette.bird }]} onPress={onBack}>
          <Text style={styles.buttonText}>Retour</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: {
    paddingHorizontal: 24,
    paddingTop: 64,
    paddingBottom: 40,
    alignItems: "center",
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#fff",
    marginBottom: 24,
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.85)",
    borderRadius: 14,
    padding: 18,
    width: "100%",
    maxWidth: 380,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#222",
    marginBottom: 6,
  },
  text: { fontSize: 14, color: "#333", marginBottom: 4 },
  link: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0057B7",
    marginTop: 8,
    textDecorationLine: "underline",
  },
  button: {
    marginTop: 12,
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 14,
    minWidth: 220,
    alignItems: "center",
  },
  buttonText: { fontSize: 18, fontWeight: "800", color: "#222" },
});
