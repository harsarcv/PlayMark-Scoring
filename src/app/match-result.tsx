import { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const C = {
  background: "#101A17",
  secondary: "#17241F",
  card: "#203129",
  elevated: "#2A3B32",
  emerald: "#477A5C",
  lightEmerald: "#75A987",
  gold: "#C6A45C",
  softGold: "#E0C786",
  silver: "#AEB8BC",
  bronze: "#B77B55",
  text: "#F2F1E9",
  secondaryText: "#AAB7AC",
  muted: "#78887D",
  border: "#35483D",
};

type Team = {
  id: number;
  name: string;
  members: string[];
};

type ParticipantResult = {
  name: string;
  score: number;
  points: number;
};

type MatchResultData = {
  game: string;
  type: string;
  matchName: string;
  mode: string;
  scores: Record<string, number>;
  participants: string[] | Team[];
  duration: number;
  endedAt: string;
};

export default function MatchResultScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ result?: string }>();

  const result: MatchResultData = useMemo(() => {
    try {
      const raw = params.result;
      const parsed = JSON.parse(Array.isArray(raw) ? raw[0] : raw || "{}");

      return {
        game: parsed.game || "Permainan",
        type: parsed.type || "Umum",
        matchName: parsed.matchName || "Pertandingan",
        mode: parsed.mode || "individual",
        scores: parsed.scores || {},
        participants: parsed.participants || [],
        duration: parsed.duration || 0,
        endedAt: parsed.endedAt || parsed.savedAt || "",
      };
    } catch {
      return {
        game: "Permainan",
        type: "Umum",
        matchName: "Pertandingan",
        mode: "individual",
        scores: {},
        participants: [],
        duration: 0,
        endedAt: "",
      };
    }
  }, [params.result]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    return [hours, minutes, remainingSeconds]
      .map((value) => String(value).padStart(2, "0"))
      .join(":");
  };

  const formatPoints = (points: number) => {
    return points.toLocaleString("id-ID");
  };

  const leaderboard = useMemo<ParticipantResult[]>(() => {
    const names =
      result.mode === "team"
        ? (result.participants as Team[]).map((team) => team.name)
        : (result.participants as string[]);

    return names
      .map((name) => {
        const score = Math.max(0, result.scores[name] || 0);

        return {
          name,
          score,
          points: score * 500,
        };
      })
      .sort((a, b) => b.score - a.score);
  }, [result]);

  const highestScore = leaderboard[0]?.score ?? 0;

  const winners = leaderboard.filter(
    (participant) => participant.score === highestScore,
  );

  const isDraw = winners.length > 1;

  const getRank = (index: number) => {
    if (index === 0) return 1;

    if (leaderboard[index].score === leaderboard[index - 1].score) {
      let previousIndex = index - 1;

      while (
        previousIndex > 0 &&
        leaderboard[previousIndex].score ===
          leaderboard[previousIndex - 1].score
      ) {
        previousIndex--;
      }

      return previousIndex + 1;
    }

    return index + 1;
  };

  const getMedal = (rank: number) => {
    if (rank === 1) return C.gold;
    if (rank === 2) return C.silver;
    if (rank === 3) return C.bronze;
    return C.muted;
  };

  const getRankLabel = (rank: number) => {
    if (rank === 1) return "JUARA 1";
    if (rank === 2) return "JUARA 2";
    if (rank === 3) return "JUARA 3";
    return `PERINGKAT ${rank}`;
  };

  const goHome = () => {
    router.replace("/home" as any);
  };

  const goHistory = () => {
    router.push("/history" as any);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={[styles.stickyHeader, { paddingTop: insets.top + 12 }]}>
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons name="trophy" size={25} color={C.softGold} />
          </View>

          <Text style={styles.headerEyebrow}>PERTANDINGAN SELESAI</Text>

          <Text style={styles.headerTitle}>Hasil Pertandingan</Text>

          <Text style={styles.headerSubtitle}>
            Berikut hasil akhir pertandinganmu.
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.resultScroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* MATCH INFORMATION */}
        <View style={styles.matchInfoCard}>
          <Text style={styles.matchName}>{result.matchName}</Text>

          <Text style={styles.matchCategory}>
            {result.game} · {result.type} ·{" "}
            {result.mode === "team" ? "Tim" : "Individu"}
          </Text>

          <View style={styles.matchDivider} />

          <View style={styles.matchDetails}>
            <View style={styles.detailItem}>
              <Ionicons name="time-outline" size={17} color={C.softGold} />
              <View>
                <Text style={styles.detailLabel}>DURASI</Text>
                <Text style={styles.detailValue}>
                  {formatTime(result.duration)}
                </Text>
              </View>
            </View>

            <View style={styles.detailItem}>
              <Ionicons name="people-outline" size={17} color={C.softGold} />
              <View>
                <Text style={styles.detailLabel}>PESERTA</Text>
                <Text style={styles.detailValue}>
                  {leaderboard.length}{" "}
                  {result.mode === "team" ? "Tim" : "Pemain"}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* WINNER */}
        <View style={styles.winnerSection}>
          <Text style={styles.sectionEyebrow}>
            {isDraw ? "HASIL AKHIR" : "PEMENANG"}
          </Text>

          <View style={styles.winnerCard}>
            <View style={styles.winnerIcon}>
              <Ionicons
                name={isDraw ? "medal-outline" : "trophy"}
                size={32}
                color={C.softGold}
              />
            </View>

            <Text style={styles.winnerLabel}>
              {isDraw ? "PERTANDINGAN SERI" : "PEMENANG PERTANDINGAN"}
            </Text>

            {winners.map((winner, index) => (
              <Text key={`${winner.name}-${index}`} style={styles.winnerName}>
                {winner.name}
              </Text>
            ))}

            <View style={styles.winnerScoreContainer}>
              <View style={styles.winnerScoreItem}>
                <Text style={styles.winnerScore}>{highestScore}</Text>
                <Text style={styles.winnerScoreLabel}>SKOR AKHIR</Text>
              </View>

              <View style={styles.winnerScoreDivider} />

              <View style={styles.winnerScoreItem}>
                <Text style={styles.winnerPoints}>
                  {formatPoints(highestScore * 500)}
                </Text>
                <Text style={styles.winnerScoreLabel}>POIN × 500</Text>
              </View>
            </View>
          </View>
        </View>

        {/* LEADERBOARD */}
        <View style={styles.leaderboardSection}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Papan Peringkat</Text>
              <Text style={styles.sectionSubtitle}>
                Urutan berdasarkan skor akhir
              </Text>
            </View>

            <View style={styles.pointsBadge}>
              <Text style={styles.pointsBadgeText}>× 500</Text>
            </View>
          </View>

          <View style={styles.leaderboardCard}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderText, { flex: 1 }]}>PESERTA</Text>
              <Text style={styles.tableHeaderText}>SKOR</Text>
              <Text style={[styles.tableHeaderText, styles.pointsColumn]}>
                POIN
              </Text>
            </View>

            {leaderboard.map((participant, index) => {
              const rank = getRank(index);
              const isWinner = participant.score === highestScore;

              return (
                <View
                  key={`${participant.name}-${index}`}
                  style={[
                    styles.leaderboardRow,
                    isWinner && styles.winnerRow,
                    index === leaderboard.length - 1 && styles.lastRow,
                  ]}
                >
                  <View style={styles.rankContainer}>
                    <View
                      style={[
                        styles.rankBadge,
                        {
                          backgroundColor: rank <= 3 ? C.elevated : C.secondary,
                        },
                      ]}
                    >
                      {rank <= 3 ? (
                        <Ionicons
                          name="medal"
                          size={16}
                          color={getMedal(rank)}
                        />
                      ) : (
                        <Text style={styles.rankNumber}>{rank}</Text>
                      )}
                    </View>
                  </View>

                  <View style={styles.participantColumn}>
                    <Text
                      style={[styles.resultName, isWinner && styles.winnerText]}
                      numberOfLines={1}
                    >
                      {participant.name}
                    </Text>

                    {isWinner && (
                      <Text style={styles.winnerSmallLabel}>
                        {isDraw ? "SERI" : "PEMENANG"}
                      </Text>
                    )}
                  </View>

                  <Text style={styles.resultScore}>{participant.score}</Text>

                  <Text style={styles.resultPoints}>
                    {formatPoints(participant.points)}
                  </Text>
                </View>
              );
            })}

            {leaderboard.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>
                  Data peserta belum tersedia.
                </Text>
              </View>
            )}
          </View>

          <Text style={styles.conversionNote}>
            Poin merupakan hasil konversi skor × 500, bukan bonus kemenangan.
          </Text>
        </View>

        {/* RESULT SUMMARY */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryIcon}>
            <Ionicons name="stats-chart-outline" size={20} color={C.softGold} />
          </View>

          <View style={styles.summaryContent}>
            <Text style={styles.summaryTitle}>Ringkasan Pertandingan</Text>
            <Text style={styles.summaryDescription}>
              {isDraw
                ? `${winners.map((winner) => winner.name).join(", ")} memperoleh skor tertinggi yang sama.`
                : `${winners[0]?.name || "-"} memperoleh skor tertinggi dalam pertandingan ini.`}
            </Text>
          </View>
        </View>

        <Pressable
          style={styles.exportButton}
          onPress={() =>
            router.push({
              pathname: "/export-result" as any,
              params: {
                result: JSON.stringify(result),
              },
            })
          }
        >
          <Ionicons name="image-outline" size={19} color="#F2F1E9" />
          <Text style={styles.exportButtonText}>Export Hasil Pertandingan</Text>
        </Pressable>

        {/* ACTIONS */}
        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={goHome}
          >
            <Ionicons name="home-outline" size={19} color={C.text} />
            <Text style={styles.primaryButtonText}>Kembali ke Beranda</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={goHistory}
          >
            <Ionicons name="time-outline" size={19} color={C.softGold} />
            <Text style={styles.secondaryButtonText}>
              Lihat Riwayat Pertandingan
            </Text>
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerBrand}>PLAYMARK</Text>
          <Text style={styles.footerTagline}>EVERY GAME. EVERY POINT.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
  },
  stickyHeader: {
    backgroundColor: C.background,
    paddingHorizontal: 22,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    zIndex: 20,
    elevation: 10,
  },
  resultScroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 45,
  },
  header: {
    alignItems: "center",
    marginBottom: 0,
  },
  headerIcon: {
    width: 62,
    height: 62,
    borderRadius: 20,
    backgroundColor: C.elevated,
    borderWidth: 1,
    borderColor: C.gold,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 17,
  },
  headerEyebrow: {
    color: C.lightEmerald,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.8,
  },
  headerTitle: {
    color: C.text,
    fontSize: 25,
    fontWeight: "800",
    marginTop: 9,
  },
  headerSubtitle: {
    color: C.muted,
    fontSize: 12,
    marginTop: 7,
  },
  matchInfoCard: {
    backgroundColor: C.secondary,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 17,
    padding: 17,
    marginBottom: 28,
  },
  matchName: {
    color: C.text,
    fontSize: 16,
    fontWeight: "700",
  },
  matchCategory: {
    color: C.secondaryText,
    fontSize: 11,
    marginTop: 6,
  },
  matchDivider: {
    height: 1,
    backgroundColor: C.border,
    marginVertical: 16,
  },
  matchDetails: {
    flexDirection: "row",
    gap: 30,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  detailLabel: {
    color: C.muted,
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1,
  },
  detailValue: {
    color: C.text,
    fontSize: 12,
    fontWeight: "600",
    marginTop: 4,
    fontVariant: ["tabular-nums"],
  },
  winnerSection: {
    marginBottom: 30,
  },
  sectionEyebrow: {
    color: C.softGold,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 12,
    textAlign: "center",
  },
  winnerCard: {
    backgroundColor: C.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.gold,
    padding: 22,
    alignItems: "center",
  },
  winnerIcon: {
    width: 62,
    height: 62,
    borderRadius: 20,
    backgroundColor: "#2E281B",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },
  winnerLabel: {
    color: C.softGold,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.4,
    marginBottom: 9,
  },
  winnerName: {
    color: C.text,
    fontSize: 23,
    fontWeight: "800",
    textAlign: "center",
    marginTop: 3,
  },
  winnerScoreContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    marginTop: 22,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  winnerScoreItem: {
    flex: 1,
    alignItems: "center",
  },
  winnerScore: {
    color: C.text,
    fontSize: 27,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  winnerPoints: {
    color: C.softGold,
    fontSize: 21,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  winnerScoreLabel: {
    color: C.muted,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
    marginTop: 6,
  },
  winnerScoreDivider: {
    width: 1,
    height: 40,
    backgroundColor: C.border,
  },
  leaderboardSection: {
    marginBottom: 25,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  sectionTitle: {
    color: C.text,
    fontSize: 17,
    fontWeight: "700",
  },
  sectionSubtitle: {
    color: C.muted,
    fontSize: 11,
    marginTop: 5,
  },
  pointsBadge: {
    backgroundColor: "#2E281B",
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 9,
  },
  pointsBadgeText: {
    color: C.softGold,
    fontSize: 11,
    fontWeight: "700",
  },
  leaderboardCard: {
    backgroundColor: C.secondary,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 17,
    overflow: "hidden",
  },
  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 13,
    backgroundColor: C.elevated,
    gap: 7,
  },
  tableHeaderText: {
    color: C.muted,
    fontSize: 8,
    fontWeight: "700",
    textAlign: "right",
    width: 43,
  },
  pointsColumn: {
    width: 67,
  },
  leaderboardRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    gap: 7,
  },
  winnerRow: {
    backgroundColor: "#203129",
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  rankContainer: {
    width: 29,
    alignItems: "flex-start",
  },
  rankBadge: {
    width: 27,
    height: 27,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  rankNumber: {
    color: C.secondaryText,
    fontSize: 11,
    fontWeight: "700",
  },
  participantColumn: {
    flex: 1,
    minWidth: 0,
  },
  resultName: {
    color: C.text,
    fontSize: 11,
    fontWeight: "600",
  },
  winnerText: {
    color: C.softGold,
  },
  winnerSmallLabel: {
    color: C.lightEmerald,
    fontSize: 8,
    fontWeight: "700",
    marginTop: 4,
  },
  resultScore: {
    width: 43,
    textAlign: "right",
    color: C.text,
    fontSize: 12,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  resultPoints: {
    width: 67,
    textAlign: "right",
    color: C.softGold,
    fontSize: 11,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  emptyState: {
    padding: 25,
    alignItems: "center",
  },
  emptyText: {
    color: C.muted,
    fontSize: 12,
  },
  conversionNote: {
    color: C.muted,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 11,
  },
  summaryCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    backgroundColor: C.secondary,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: C.border,
    padding: 15,
    marginBottom: 25,
  },
  summaryIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.elevated,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryContent: {
    flex: 1,
  },
  summaryTitle: {
    color: C.text,
    fontSize: 12,
    fontWeight: "700",
  },
  summaryDescription: {
    color: C.secondaryText,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 5,
  },
  actions: {
    gap: 11,
  },
  primaryButton: {
    height: 52,
    borderRadius: 13,
    backgroundColor: C.emerald,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  primaryButtonText: {
    color: C.text,
    fontSize: 13,
    fontWeight: "700",
  },
  secondaryButton: {
    height: 52,
    borderRadius: 13,
    backgroundColor: C.secondary,
    borderWidth: 1,
    borderColor: C.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  secondaryButtonText: {
    color: C.softGold,
    fontSize: 12,
    fontWeight: "700",
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  footer: {
    alignItems: "center",
    marginTop: 35,
  },
  footerBrand: {
    color: C.text,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 2,
  },
  footerTagline: {
    color: C.muted,
    fontSize: 8,
    letterSpacing: 1.5,
    marginTop: 5,
  },
  exportButton: {
    height: 52,
    backgroundColor: "#477A5C",
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginBottom: 12,
  },
  exportButtonText: {
    color: "#F2F1E9",
    fontSize: 12,
    fontWeight: "700",
  },
});
