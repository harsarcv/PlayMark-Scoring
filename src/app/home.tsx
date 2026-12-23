import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  Pressable,
} from "react-native";
import { useRouter } from "expo-router";

import { Ionicons } from "@expo/vector-icons";

const COLORS = {
  background: "#101A17",
  secondary: "#17241F",
  card: "#203129",
  elevated: "#2A3B32",
  emerald: "#477A5C",
  lightEmerald: "#75A987",
  gold: "#C6A45C",
  softGold: "#E0C786",
  text: "#F2F1E9",
  secondaryText: "#AAB7AC",
  muted: "#78887D",
  border: "#35483D",
};

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.brandContainer}>
            <View style={styles.logoBox}>
              <Text style={styles.logoText}>P</Text>
            </View>

            <View>
              <Text style={styles.brand}>PLAYMARK</Text>
              <Text style={styles.tagline}>EVERY GAME. EVERY POINT.</Text>
            </View>
          </View>

          <View style={styles.profileIcon}>
            <Text style={styles.profileInitial}>P</Text>
          </View>
        </View>

        {/* HERO */}
        <View style={styles.hero}>
          <View style={styles.heroLabel}>
            <View style={styles.onlineDot} />
            <Text style={styles.heroLabelText}>PENCATAT SKOR UNIVERSAL</Text>
          </View>

          <Text style={styles.heroTitle}>
            Setiap pertandingan{"\n"}
            <Text style={styles.heroHighlight}>punya cerita.</Text>
          </Text>

          <Text style={styles.heroDescription}>
            Catat setiap poin, pantau pertandingan, dan tentukan pemenangnya.
          </Text>

          <Pressable
            style={({ pressed }) => [
              styles.startButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => router.push("/game-selection" as any)}
          >
            <Text style={styles.startButtonText}>Mulai Pertandingan</Text>
          </Pressable>
        </View>

        {/* ACTIVE MATCH */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Pertandingan Aktif</Text>
              <Text style={styles.sectionSubtitle}>
                Lanjutkan sesi yang sedang berlangsung
              </Text>
            </View>

            <View style={styles.activeBadge}>
              <View style={styles.activeDot} />
              <Text style={styles.activeBadgeText}>0 AKTIF</Text>
            </View>
          </View>

          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Text style={styles.emptyIconText}>◷</Text>
            </View>

            <Text style={styles.emptyTitle}>Belum Ada Pertandingan</Text>

            <Text style={styles.emptyDescription}>
              Pertandingan yang sedang berlangsung akan muncul di sini.
            </Text>
          </View>
        </View>

        {/* LAST MATCH */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Pertandingan Terakhir</Text>
              <Text style={styles.sectionSubtitle}>
                Lihat kembali hasil pertandinganmu
              </Text>
            </View>

            <Pressable onPress={() => router.push("/history" as any)}>
              <Text style={styles.seeAll}>Lihat Semua</Text>
            </Pressable>
          </View>

          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Text style={styles.emptyIconText}>▤</Text>
            </View>

            <Text style={styles.emptyTitle}>Belum Ada Riwayat</Text>

            <Text style={styles.emptyDescription}>
              Hasil pertandingan yang sudah selesai akan tersimpan di sini.
            </Text>
          </View>
        </View>

        {/* QUICK ACCESS */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Akses Cepat</Text>

          <Pressable
            style={({ pressed }) => [
              styles.quickCard,
              pressed && styles.quickCardPressed,
            ]}
            onPress={() => router.push("/history" as any)}
          >
            <View style={styles.quickIcon}>
              <Text style={styles.quickIconText}>◷</Text>
            </View>

            <View style={styles.quickContent}>
              <Text style={styles.quickTitle}>Riwayat Pertandingan</Text>
              <Text style={styles.quickDescription}>
                Lihat semua pertandingan sebelumnya
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={14} color="#E0C786" />
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            PLAYMARK · EVERY GAME. EVERY POINT.
          </Text>
        </View>
      </ScrollView>

      {/* BOTTOM NAVIGATION */}
      <View style={styles.bottomNav}>
        <Pressable style={styles.navItem}>
          <Text style={styles.navIconActive}>⌂</Text>
          <Text style={styles.navTextActive}>Beranda</Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={() => router.push("/history" as any)}
        >
          <Text style={styles.navIcon}>◷</Text>
          <Text style={styles.navText}>Riwayat</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 58,
    paddingBottom: 110,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 42,
  },
  brandContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  logoBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORS.emerald,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.lightEmerald,
  },
  logoText: {
    color: COLORS.text,
    fontSize: 25,
    fontWeight: "800",
  },
  brand: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 2,
  },
  tagline: {
    color: COLORS.muted,
    fontSize: 8,
    letterSpacing: 1.5,
    marginTop: 4,
  },
  profileIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.elevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  profileInitial: {
    color: COLORS.softGold,
    fontSize: 15,
    fontWeight: "700",
  },
  hero: {
    backgroundColor: COLORS.secondary,
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 34,
    overflow: "hidden",
  },
  heroLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 22,
  },
  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.lightEmerald,
  },
  heroLabelText: {
    color: COLORS.lightEmerald,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.3,
  },
  heroTitle: {
    color: COLORS.text,
    fontSize: 30,
    fontWeight: "800",
    lineHeight: 38,
    letterSpacing: -0.8,
  },
  heroHighlight: {
    color: COLORS.softGold,
  },
  heroDescription: {
    color: COLORS.secondaryText,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 13,
    marginBottom: 24,
  },
  startButton: {
    height: 54,
    backgroundColor: COLORS.emerald,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 16,
  },
  startButtonIcon: {
    color: COLORS.text,
    fontSize: 23,
    fontWeight: "400",
  },
  startButtonText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "700",
    flex: 1,
    textAlign: "center",
  },
  startButtonArrow: {
    color: COLORS.softGold,
    fontSize: 20,
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
    gap: 8,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "700",
  },
  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 5,
  },
  activeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.elevated,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.lightEmerald,
  },
  activeBadgeText: {
    color: COLORS.secondaryText,
    fontSize: 9,
    fontWeight: "700",
  },
  emptyCard: {
    backgroundColor: COLORS.secondary,
    borderRadius: 18,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.elevated,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  emptyIconText: {
    color: COLORS.softGold,
    fontSize: 25,
    paddingBottom: 4,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "700",
  },
  emptyDescription: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 7,
    maxWidth: 245,
  },
  seeAll: {
    color: COLORS.softGold,
    fontSize: 11,
    fontWeight: "600",
  },
  quickCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.secondary,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 15,
    marginTop: 14,
    gap: 13,
  },
  quickCardPressed: {
    backgroundColor: COLORS.card,
  },
  quickIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORS.elevated,
    alignItems: "center",
    justifyContent: "center",
  },
  quickIconText: {
    color: COLORS.softGold,
    fontSize: 23,
    paddingBottom: 4,
  },
  quickContent: {
    flex: 1,
  },
  quickTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
  },
  quickDescription: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 5,
  },
  quickArrow: {
    color: COLORS.secondaryText,
    fontSize: 20,
  },
  footer: {
    alignItems: "center",
    marginTop: 4,
  },
  footerText: {
    color: COLORS.muted,
    fontSize: 9,
    letterSpacing: 1.2,
  },
  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 76,
    backgroundColor: COLORS.secondary,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingBottom: 8,
  },
  navItem: {
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    width: 90,
  },
  navIconActive: {
    color: COLORS.softGold,
    fontSize: 25,
  },
  navIcon: {
    color: COLORS.muted,
    fontSize: 23,
  },
  navTextActive: {
    color: COLORS.softGold,
    fontSize: 10,
    fontWeight: "700",
  },
  navText: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: "500",
  },
});
