import { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  Pressable,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ActiveMatch,
  MatchHistoryItem,
  getActiveMatch,
  getMatchHistory,
  getMatchById,
} from "../database/matches";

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
  const insets = useSafeAreaInsets();

  const [activeMatch, setActiveMatch] = useState<ActiveMatch | null>(null);
  const [latestMatch, setLatestMatch] = useState<MatchHistoryItem | null>(null);
  const [openingLatest, setOpeningLatest] = useState(false);

  const loadHomeData = useCallback(async () => {
    try {
      const [activeData, historyData] = await Promise.all([
        getActiveMatch(),
        getMatchHistory(),
      ]);

      setActiveMatch(activeData);
      setLatestMatch(historyData[0] ?? null);
    } catch (error) {
      console.error("Gagal mengambil data beranda:", error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHomeData();
    }, [loadHomeData]),
  );

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    return [hours, minutes, remainingSeconds]
      .map((value) => String(value).padStart(2, "0"))
      .join(":");
  };

  const getDuration = () => {
    if (!activeMatch) return 0;

    const running =
      !activeMatch.isPaused && activeMatch.startedAt
        ? Math.floor((Date.now() - activeMatch.startedAt) / 1000)
        : 0;

    return activeMatch.accumulatedSeconds + Math.max(0, running);
  };

  const formatMatchDate = (dateString: string | null) => {
    if (!dateString) return "Tanggal tidak tersedia";

    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "Tanggal tidak tersedia";

    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const openLatestMatch = async () => {
    if (!latestMatch || openingLatest) return;

    try {
      setOpeningLatest(true);
      const result = await getMatchById(latestMatch.id);

      if (!result) {
        console.warn("Detail pertandingan terakhir tidak ditemukan.");
        return;
      }

      router.push({
        pathname: "/match-result" as any,
        params: { result: JSON.stringify(result) },
      });
    } catch (error) {
      console.error("Gagal membuka pertandingan terakhir:", error);
    } finally {
      setOpeningLatest(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={[styles.stickyHeader, { paddingTop: insets.top + 16 }]}>
        <View style={styles.header}>
          <View style={styles.brandContainer}>
            <View style={{ alignItems: "center" }}>
              <Text style={styles.brand}>PLAYMARK</Text>
              <Text style={styles.tagline}>EVERY GAME. EVERY POINT.</Text>
            </View>
          </View>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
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
            style={styles.startButton}
            onPress={() => router.push("/game-selection" as any)}
          >
            <Text style={styles.startButtonText}>Mulai Pertandingan</Text>
          </Pressable>
        </View>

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
              <Text style={styles.activeBadgeText}>
                {activeMatch ? "1 AKTIF" : "0 AKTIF"}
              </Text>
            </View>
          </View>

          {activeMatch ? (
            <Pressable
              style={styles.activeMatchCard}
              onPress={() => router.push("/match-session" as any)}
            >
              <View style={styles.activeMatchTop}>
                <View style={styles.activeMatchIcon}>
                  <Ionicons
                    name="trophy-outline"
                    size={22}
                    color={COLORS.softGold}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.activeMatchName}>
                    {activeMatch.matchName}
                  </Text>
                  <Text style={styles.activeMatchMeta}>
                    {activeMatch.game} · {activeMatch.type}
                  </Text>
                </View>

                <Ionicons
                  name="chevron-forward"
                  size={19}
                  color={COLORS.softGold}
                />
              </View>

              <View style={styles.activeMatchFooter}>
                <View style={styles.durationContainer}>
                  <Ionicons
                    name="time-outline"
                    size={16}
                    color={COLORS.softGold}
                  />
                  <Text style={styles.durationText}>
                    {formatTime(getDuration())}
                  </Text>
                </View>

                <View
                  style={[
                    styles.statusBadge,
                    activeMatch.isPaused && styles.pausedBadge,
                  ]}
                >
                  <Text style={styles.statusText}>
                    {activeMatch.isPaused ? "DIJEDA" : "BERLANGSUNG"}
                  </Text>
                </View>
              </View>

              <View style={styles.resumeButton}>
                <Text style={styles.resumeButtonText}>
                  Lanjutkan Pertandingan
                </Text>
                <Ionicons name="arrow-forward" size={16} color={COLORS.text} />
              </View>
            </Pressable>
          ) : (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <Text style={styles.emptyIconText}>◷</Text>
              </View>

              <Text style={styles.emptyTitle}>Belum Ada Pertandingan</Text>

              <Text style={styles.emptyDescription}>
                Pertandingan yang sedang berlangsung akan muncul di sini.
              </Text>
            </View>
          )}
        </View>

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

          {latestMatch ? (
            <Pressable
              style={styles.latestMatchCard}
              onPress={openLatestMatch}
              disabled={openingLatest}
            >
              <View style={styles.latestMatchTop}>
                <View style={styles.latestMatchIcon}>
                  <Ionicons
                    name={
                      latestMatch.status === "cancelled"
                        ? "close-circle-outline"
                        : "trophy-outline"
                    }
                    size={21}
                    color={COLORS.softGold}
                  />
                </View>

                <View style={styles.latestMatchInfo}>
                  <Text style={styles.latestMatchName} numberOfLines={1}>
                    {latestMatch.match_name}
                  </Text>
                  <Text style={styles.latestMatchMeta} numberOfLines={1}>
                    {latestMatch.game_name}
                    {latestMatch.game_type ? ` · ${latestMatch.game_type}` : ""}
                  </Text>
                </View>

                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={COLORS.softGold}
                />
              </View>

              <View style={styles.latestMatchFooter}>
                <Text style={styles.latestMatchDate}>
                  {formatMatchDate(latestMatch.ended_at)}
                </Text>
                <View
                  style={[
                    styles.latestStatusBadge,
                    latestMatch.status === "cancelled" &&
                      styles.latestCancelledBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.latestStatusText,
                      latestMatch.status === "cancelled" &&
                        styles.latestCancelledText,
                    ]}
                  >
                    {latestMatch.status === "cancelled"
                      ? "DIBATALKAN"
                      : "SELESAI"}
                  </Text>
                </View>
              </View>
            </Pressable>
          ) : (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <Text style={styles.emptyIconText}>▤</Text>
              </View>

              <Text style={styles.emptyTitle}>Belum Ada Pertandingan</Text>

              <Text style={styles.emptyDescription}>
                Pertandingan yang sudah selesai atau dibatalkan akan muncul di
                sini.
              </Text>
            </View>
          )}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            PLAYMARK · EVERY GAME. EVERY POINT.
          </Text>
        </View>
      </ScrollView>

      <View
        style={[
          styles.bottomNav,
          { height: 68 + insets.bottom, paddingBottom: insets.bottom + 8 },
        ]}
      >
        <Pressable style={styles.navItem}>
          <Ionicons name="home" size={21} color={COLORS.lightEmerald} />
          <Text style={styles.activeNavText}>Beranda</Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={() => router.push("/history" as any)}
        >
          <Ionicons name="time-outline" size={21} color={COLORS.muted} />
          <Text style={styles.navText}>Riwayat</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { paddingHorizontal: 22, paddingTop: 22, paddingBottom: 120 },
  stickyHeader: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 22,
    zIndex: 10,
    elevation: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  header: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  brandContainer: { flexDirection: "row", alignItems: "center", gap: 11 },
  logoBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  logoImage: {
    width: 42,
    height: 42,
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
  profileInitial: { color: COLORS.softGold, fontSize: 15, fontWeight: "700" },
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
  heroHighlight: { color: COLORS.softGold },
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
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  startButtonText: { color: COLORS.text, fontSize: 14, fontWeight: "700" },
  section: { marginBottom: 32 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
    gap: 8,
  },
  sectionTitle: { color: COLORS.text, fontSize: 17, fontWeight: "700" },
  sectionSubtitle: { color: COLORS.muted, fontSize: 11, marginTop: 5 },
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
  emptyIconText: { color: COLORS.softGold, fontSize: 25, paddingBottom: 4 },
  emptyTitle: { color: COLORS.text, fontSize: 14, fontWeight: "700" },
  emptyDescription: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 7,
    maxWidth: 245,
  },
  activeMatchCard: {
    backgroundColor: COLORS.secondary,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.lightEmerald,
    padding: 16,
  },
  activeMatchTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  activeMatchIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: COLORS.elevated,
    alignItems: "center",
    justifyContent: "center",
  },
  activeMatchName: { color: COLORS.text, fontSize: 14, fontWeight: "700" },
  activeMatchMeta: { color: COLORS.muted, fontSize: 10, marginTop: 5 },
  activeMatchFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 17,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  durationContainer: { flexDirection: "row", alignItems: "center", gap: 7 },
  durationText: { color: COLORS.softGold, fontSize: 13, fontWeight: "700" },
  statusBadge: {
    backgroundColor: "#294D3A",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  pausedBadge: { backgroundColor: "#2E281B" },
  statusText: { color: COLORS.lightEmerald, fontSize: 9, fontWeight: "700" },
  resumeButton: {
    marginTop: 15,
    height: 43,
    borderRadius: 11,
    backgroundColor: COLORS.emerald,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  resumeButtonText: { color: COLORS.text, fontSize: 12, fontWeight: "700" },
  latestMatchCard: {
    backgroundColor: COLORS.secondary,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
  },
  latestMatchTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  latestMatchIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: COLORS.elevated,
    alignItems: "center",
    justifyContent: "center",
  },
  latestMatchInfo: {
    flex: 1,
  },
  latestMatchName: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "700",
  },
  latestMatchMeta: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 5,
  },
  latestMatchFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 15,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  latestMatchDate: {
    color: COLORS.secondaryText,
    fontSize: 10,
  },
  latestStatusBadge: {
    backgroundColor: "#294D3A",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  latestCancelledBadge: {
    backgroundColor: "#382220",
  },
  latestStatusText: {
    color: COLORS.lightEmerald,
    fontSize: 9,
    fontWeight: "700",
  },
  latestCancelledText: {
    color: "#D4776B",
  },
  seeAll: { color: COLORS.softGold, fontSize: 11, fontWeight: "600" },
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
  quickIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORS.elevated,
    alignItems: "center",
    justifyContent: "center",
  },
  quickIconText: { color: COLORS.softGold, fontSize: 23, paddingBottom: 4 },
  quickContent: { flex: 1 },
  quickTitle: { color: COLORS.text, fontSize: 13, fontWeight: "700" },
  quickDescription: { color: COLORS.muted, fontSize: 10, marginTop: 5 },
  footer: { alignItems: "center", marginTop: 4 },
  footerText: { color: COLORS.muted, fontSize: 9, letterSpacing: 1.2 },
  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    backgroundColor: "#17241F",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
    justifyContent: "space-around",
    alignItems: "center",
    zIndex: 20,
    elevation: 12,
  },
  navItem: {
    alignItems: "center",
    gap: 5,
    minWidth: 80,
  },
  navText: {
    color: COLORS.muted,
    fontSize: 11,
  },
  activeNavText: {
    color: COLORS.lightEmerald,
    fontSize: 11,
    fontWeight: "700",
  },
});
