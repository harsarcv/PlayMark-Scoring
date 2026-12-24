import { useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import ViewShot from "react-native-view-shot";
import * as Sharing from "expo-sharing";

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

type ScoreEntry = {
  name: string;
  score: number;
  points: number;
  rank: number;
};

export default function ExportResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { width: screenWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const posterRef = useRef<any>(null);

  const [orientation, setOrientation] = useState<"portrait" | "landscape">(
    "portrait",
  );

  const [processing, setProcessing] = useState(false);

  let result: any = {};

  try {
    result = JSON.parse(
      typeof params.result === "string" ? params.result : "{}",
    );
  } catch {
    result = {};
  }

  const scores: Record<string, number> = result.scores || {};

  // Urutkan berdasarkan skor; jika seri, pertahankan urutan peserta dari data.
  // Setiap peserta tetap mendapat peringkat unik dan berurutan.
  const sortedScores: ScoreEntry[] = useMemo(() => {
    return Object.entries(scores)
      .map(([name, score]) => ({
        name,
        score: Number(score) || 0,
        points: (Number(score) || 0) * 500,
        rank: 0,
      }))
      .sort((a, b) => b.score - a.score)
      .map((item, index) => ({
        ...item,
        rank: index + 1,
      }));
  }, [params.result]);

  // Skor tertinggi yang sama tetap dinyatakan seri, meskipun rank unik.
  const winners =
    sortedScores.length > 0
      ? sortedScores.filter((item) => item.score === sortedScores[0].score)
      : [];
  const isDraw = winners.length > 1;

  const posterWidth = orientation === "portrait" ? 360 : 640;

  const posterHeight = orientation === "portrait" ? 640 : 360;

  const previewScale = Math.min((screenWidth - 44) / posterWidth, 1);

  const matchName = result.matchName || "Pertandingan PLAYMARK";

  const gameName = [result.game, result.type].filter(Boolean).join(" · ");

  const matchDate =
    result.endedAt ||
    result.savedAt ||
    result.startTime ||
    result.startedAt ||
    "";

  const getMedalColor = (rank: number) => {
    if (rank === 1) return C.gold;
    if (rank === 2) return C.silver;
    if (rank === 3) return C.bronze;
    return C.muted;
  };

  const formatDate = (value: string) => {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formattedMatchDate = matchDate ? formatDate(matchDate) : "";

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remaining = seconds % 60;

    return [hours, minutes, remaining]
      .map((value) => String(value).padStart(2, "0"))
      .join(":");
  };

  // CAPTURE POSTER
  const capturePoster = async () => {
    if (!posterRef.current) {
      throw new Error("Poster belum siap.");
    }

    return await posterRef.current.capture({
      format: "png",
      quality: 1,
      width: orientation === "portrait" ? 1080 : 1920,
      height: orientation === "portrait" ? 1920 : 1080,
    });
  };

  // SHARE POSTER
  const sharePoster = async () => {
    if (processing) return;

    try {
      setProcessing(true);

      const available = await Sharing.isAvailableAsync();

      if (!available) {
        Alert.alert(
          "Tidak Tersedia",
          "Fitur berbagi tidak tersedia di perangkat ini.",
        );
        return;
      }

      const uri = await capturePoster();

      await Sharing.shareAsync(uri, {
        mimeType: "image/png",
        dialogTitle: "Bagikan Hasil Pertandingan",
        UTI: "public.png",
      });
    } catch (error) {
      console.error("Gagal membagikan poster:", error);

      Alert.alert(
        "Gagal Membagikan",
        "Poster tidak berhasil dibagikan. Silakan coba lagi.",
      );
    } finally {
      setProcessing(false);
    }
  };

  // PORTRAIT PODIUM
  const renderPortraitPodium = () => {
    const podiumItems = [2, 1, 3]
      .map((rank) => sortedScores.filter((item) => item.rank === rank))
      .filter((items) => items.length > 0);

    return (
      <View style={styles.portraitPodium}>
        {podiumItems.map((items) => {
          const rank = items[0].rank;

          return (
            <View key={rank} style={styles.portraitPodiumColumn}>
              <View
                style={[
                  styles.portraitPodiumAvatar,
                  {
                    borderColor: getMedalColor(rank),
                  },
                ]}
              >
                <Text
                  style={[
                    styles.portraitPodiumInitial,
                    {
                      color: getMedalColor(rank),
                    },
                  ]}
                >
                  {items[0].name.slice(0, 1).toUpperCase()}
                </Text>
              </View>

              {items.map((item, index) => (
                <Text
                  key={`${item.name}-${index}`}
                  style={styles.portraitPodiumName}
                  numberOfLines={1}
                >
                  {item.name}
                </Text>
              ))}

              <Text
                style={[
                  styles.portraitPodiumRank,
                  {
                    color: getMedalColor(rank),
                  },
                ]}
              >
                JUARA {rank}
              </Text>

              <View
                style={[
                  styles.portraitPodiumBase,
                  {
                    backgroundColor: getMedalColor(rank),
                    height: rank === 1 ? 48 : rank === 2 ? 36 : 26,
                  },
                ]}
              >
                <Text style={styles.portraitPodiumBaseText}>{rank}</Text>
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  // PORTRAIT LEADERBOARD
  const renderPortraitLeaderboard = () => (
    <View style={styles.portraitLeaderboard}>
      <View style={styles.portraitLeaderboardHeader}>
        <Text style={styles.posterSectionTitle}>LEADERBOARD</Text>

        <Text style={styles.posterPointsLabel}>SCORE / POINTS</Text>
      </View>

      {sortedScores.map((item, index) => (
        <View
          key={`${item.name}-${index}`}
          style={[
            styles.portraitScoreRow,
            item.rank === 1 && styles.portraitWinnerRow,
          ]}
        >
          <Text
            style={[
              styles.portraitRank,
              {
                color: getMedalColor(item.rank),
              },
            ]}
          >
            {item.rank}
          </Text>

          <Text style={styles.portraitPlayerName} numberOfLines={1}>
            {item.name}
          </Text>

          <View style={styles.portraitScoreValues}>
            <Text style={styles.portraitOriginalScore}>{item.score}</Text>

            <Text style={styles.portraitPoints}>
              {item.points.toLocaleString("id-ID")} pts
            </Text>
          </View>
        </View>
      ))}
    </View>
  );

  // LANDSCAPE: LEFT COLUMN
  const renderLandscapeTopThree = () => {
    const topThree = sortedScores.filter(
      (item) => item.rank === 2 || item.rank === 3,
    );

    return (
      <View style={styles.landscapeLeft}>
        <Text style={styles.landscapeColumnTitle}>TOP PERFORMERS</Text>

        {topThree.length > 0 ? (
          <View style={styles.landscapeTopList}>
            {topThree.map((item, index) => (
              <View
                key={`${item.name}-${index}`}
                style={styles.landscapeTopCard}
              >
                <View
                  style={[
                    styles.landscapeRankBadge,
                    {
                      borderColor: getMedalColor(item.rank),
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.landscapeRankNumber,
                      {
                        color: getMedalColor(item.rank),
                      },
                    ]}
                  >
                    {item.rank}
                  </Text>
                </View>

                <View style={styles.landscapePlayerInfo}>
                  <Text style={styles.landscapePlayerName} numberOfLines={1}>
                    {item.name}
                  </Text>

                  <Text style={styles.landscapePlayerPoints}>POIN</Text>
                </View>

                <Text style={styles.landscapePlayerScore}>
                  {item.points.toLocaleString("id-ID")}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.landscapeEmptyText}>
            Belum ada peserta lain di podium.
          </Text>
        )}
      </View>
    );
  };

  // LANDSCAPE: RIGHT COLUMN
  const renderLandscapeRemaining = () => {
    const remaining = sortedScores.filter((item) => item.rank > 3);

    return (
      <View style={styles.landscapeRight}>
        <View style={styles.landscapeRightHeader}>
          <Text style={styles.landscapeColumnTitle}>LEADERBOARD</Text>

          <Text style={styles.landscapeRemainingCount}>
            {remaining.length} PESERTA
          </Text>
        </View>

        {remaining.length > 0 ? (
          <View style={styles.landscapeRemainingList}>
            {remaining.map((item, index) => (
              <View
                key={`${item.name}-${index}`}
                style={styles.landscapeRemainingRow}
              >
                <Text style={styles.landscapeRemainingRank}>{item.rank}</Text>

                <Text style={styles.landscapeRemainingName} numberOfLines={1}>
                  {item.name}
                </Text>

                <View style={styles.landscapeRemainingScores}>
                  <Text style={styles.landscapeRemainingScore}>
                    {item.points.toLocaleString("id-ID")}
                  </Text>

                  <Text style={styles.landscapeRemainingPoints}>POIN</Text>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.landscapeEmpty}>
            <Ionicons name="trophy-outline" size={23} color={C.muted} />

            <Text style={styles.landscapeEmptyTitle}>
              Belum Ada Peserta Lain
            </Text>

            <Text style={styles.landscapeEmptyText}>
              Peserta lainnya akan muncul di sini.
            </Text>
          </View>
        )}
      </View>
    );
  };

  // LANDSCAPE: TWO COLUMN LAYOUT
  const renderLandscapeLayout = () => (
    <View style={styles.landscapeColumns}>
      {renderLandscapeTopThree()}

      <View style={styles.landscapeDivider} />

      {renderLandscapeRemaining()}
    </View>
  );

  // POSTER CONTENT
  const renderPoster = () => (
    <ViewShot
      ref={posterRef}
      options={{
        format: "png",
        quality: 1,
      }}
      style={{
        width: posterWidth,
        height: posterHeight,
        backgroundColor: C.background,
      }}
    >
      <View
        style={[
          styles.poster,
          {
            width: posterWidth,
            height: posterHeight,
            padding: orientation === "portrait" ? 25 : 24,
          },
          orientation === "landscape" && styles.landscapePoster,
        ]}
      >
        {/* BRAND HEADER */}
        <View style={styles.posterTop}>
          <View style={styles.posterBrand}>
            <View style={styles.posterLogo}>
              <Ionicons name="trophy" size={17} color={C.softGold} />
            </View>

            <View>
              <Text style={styles.posterBrandName}>PLAYMARK</Text>

              <Text style={styles.posterTagline}>EVERY GAME. EVERY POINT.</Text>
            </View>
          </View>

          <Text style={styles.posterEdition}>MATCH RESULT</Text>
        </View>

        {/* MATCH INFORMATION */}
        <View style={styles.posterHeading}>
          <Text
            style={[
              styles.posterMatchName,
              orientation === "landscape" && styles.landscapeMatchName,
            ]}
            numberOfLines={2}
          >
            {matchName}
          </Text>

          <Text style={styles.posterGameName}>
            {gameName || "Pertandingan"}
          </Text>

          <View style={styles.posterMeta}>
            {formattedMatchDate !== "" && (
              <>
                <Text style={styles.posterMetaText}>{formattedMatchDate}</Text>
                <View style={styles.posterMetaDot} />
              </>
            )}

            <Text style={styles.posterMetaText}>
              {formatDuration(Number(result.duration) || 0)}
            </Text>
          </View>
        </View>

        {/* WINNER */}
        {winners.length > 0 && (
          <View
            style={[
              styles.posterWinner,
              orientation === "landscape" && styles.landscapeWinner,
            ]}
          >
            <Text style={styles.posterWinnerLabel}>
              {isDraw ? "HASIL SERI" : "PEMENANG PERTANDINGAN"}
            </Text>

            <Text
              style={[
                styles.posterWinnerName,
                orientation === "landscape" && styles.landscapeWinnerName,
              ]}
              numberOfLines={1}
            >
              {winners.map((item) => item.name).join(" & ")}
            </Text>

            <Text
              style={[
                styles.posterWinnerScore,
                orientation === "landscape" && styles.landscapeWinnerScore,
              ]}
            >
              {winners[0].points.toLocaleString("id-ID")} POIN
            </Text>
          </View>
        )}

        {/* POSTER BODY */}
        {orientation === "portrait" ? (
          <>
            {renderPortraitPodium()}
            {renderPortraitLeaderboard()}
          </>
        ) : (
          renderLandscapeLayout()
        )}

        {/* FOOTER */}
        <View
          style={[
            styles.posterBottom,
            orientation === "landscape" && styles.landscapeFooter,
          ]}
        >
          <Text style={styles.posterBottomBrand}>PLAYMARK</Text>

          <Text style={styles.posterBottomTagline}>
            EVERY GAME. EVERY POINT.
          </Text>
        </View>
      </View>
    </ViewShot>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* HEADER */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color={C.text} />
        </Pressable>

        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Export Hasil</Text>

          <Text style={styles.headerSubtitle}>
            Bagikan momen pertandinganmu
          </Text>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1, marginBottom: Math.max(insets.bottom, 36) }}
        contentContainerStyle={[styles.content, { paddingBottom: 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ORIENTATION */}
        <Text style={styles.sectionTitle}>Format Poster</Text>

        <View style={styles.orientationOptions}>
          <Pressable
            onPress={() => setOrientation("portrait")}
            style={[
              styles.orientationButton,
              orientation === "portrait" && styles.orientationActive,
            ]}
          >
            <Ionicons
              name="phone-portrait-outline"
              size={20}
              color={orientation === "portrait" ? C.softGold : C.secondaryText}
            />

            <View style={styles.orientationInfo}>
              <Text style={styles.orientationTitle}>Portrait</Text>

              <Text style={styles.orientationSubtitle}>1080 × 1920 px</Text>
            </View>

            {orientation === "portrait" && (
              <Ionicons name="checkmark-circle" size={18} color={C.softGold} />
            )}
          </Pressable>

          <Pressable
            onPress={() => setOrientation("landscape")}
            style={[
              styles.orientationButton,
              orientation === "landscape" && styles.orientationActive,
            ]}
          >
            <Ionicons
              name="phone-landscape-outline"
              size={20}
              color={orientation === "landscape" ? C.softGold : C.secondaryText}
            />

            <View style={styles.orientationInfo}>
              <Text style={styles.orientationTitle}>Landscape</Text>

              <Text style={styles.orientationSubtitle}>1920 × 1080 px</Text>
            </View>

            {orientation === "landscape" && (
              <Ionicons name="checkmark-circle" size={18} color={C.softGold} />
            )}
          </Pressable>
        </View>

        {/* PREVIEW */}
        <View style={styles.previewHeader}>
          <Text style={styles.sectionTitle}>Preview Poster</Text>

          <Text style={styles.previewHint}>
            {orientation === "portrait" ? "9:16" : "16:9"}
          </Text>
        </View>

        <View
          style={[
            styles.previewFrame,
            {
              height: posterHeight * previewScale,
            },
          ]}
        >
          <View
            style={{
              width: posterWidth,
              height: posterHeight,
              transform: [{ scale: previewScale }],
            }}
          >
            {renderPoster()}
          </View>
        </View>

        {/* SHARE INFO */}
        <View style={styles.exportInfo}>
          <Ionicons
            name="information-circle-outline"
            size={17}
            color={C.lightEmerald}
          />

          <Text style={styles.exportInfoText}>
            Poster akan dibuat dalam format PNG dengan resolusi tinggi dan siap
            dibagikan.
          </Text>
        </View>

        {/* SHARE BUTTON */}
        <Pressable
          style={[styles.shareButton, processing && styles.disabledButton]}
          onPress={sharePoster}
          disabled={processing}
        >
          <Ionicons name="share-social-outline" size={20} color={C.text} />

          <Text style={styles.shareButtonText}>
            {processing ? "Menyiapkan Poster..." : "Bagikan Hasil"}
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
  },

  header: {
    paddingTop: 58,
    paddingHorizontal: 22,
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },

  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: {
    color: C.text,
    fontSize: 18,
    fontWeight: "700",
  },

  headerSubtitle: {
    color: C.muted,
    fontSize: 10,
    marginTop: 4,
  },

  content: {
    padding: 22,
    paddingBottom: 40,
  },

  sectionTitle: {
    color: C.text,
    fontSize: 14,
    fontWeight: "700",
  },

  orientationOptions: {
    gap: 10,
    marginTop: 13,
    marginBottom: 25,
  },

  orientationButton: {
    minHeight: 65,
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    paddingHorizontal: 15,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.secondary,
  },

  orientationActive: {
    borderColor: C.gold,
    backgroundColor: C.card,
  },

  orientationInfo: {
    flex: 1,
  },

  orientationTitle: {
    color: C.text,
    fontSize: 12,
    fontWeight: "700",
  },

  orientationSubtitle: {
    color: C.muted,
    fontSize: 10,
    marginTop: 4,
  },

  previewHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
  },

  previewHint: {
    color: C.softGold,
    fontSize: 11,
    fontWeight: "700",
  },

  previewFrame: {
    width: "100%",
    overflow: "hidden",
    borderRadius: 13,
    backgroundColor: C.card,
    alignItems: "center",
    justifyContent: "center",
  },

  poster: {
    backgroundColor: C.background,
    overflow: "hidden",
    justifyContent: "space-between",
  },

  landscapePoster: {
    justifyContent: "flex-start",
  },

  posterTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  posterBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  posterLogo: {
    width: 31,
    height: 31,
    borderRadius: 9,
    backgroundColor: C.card,
    alignItems: "center",
    justifyContent: "center",
  },

  posterBrandName: {
    color: C.text,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.5,
  },

  posterTagline: {
    color: C.muted,
    fontSize: 5,
    letterSpacing: 1,
    marginTop: 3,
  },

  posterEdition: {
    color: C.gold,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.2,
  },

  posterHeading: {
    marginTop: 8,
  },

  posterMatchName: {
    color: C.text,
    fontSize: 23,
    fontWeight: "900",
    lineHeight: 28,
  },

  landscapeMatchName: {
    fontSize: 20,
    lineHeight: 23,
  },

  posterGameName: {
    color: C.lightEmerald,
    fontSize: 10,
    marginTop: 5,
    fontWeight: "600",
  },

  posterMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 7,
  },

  posterMetaText: {
    color: C.secondaryText,
    fontSize: 8,
  },

  posterMetaDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: C.gold,
  },

  posterWinner: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: "#6A5A35",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    marginTop: 12,
  },

  landscapeWinner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 8,
  },

  posterWinnerLabel: {
    color: C.gold,
    fontSize: 7,
    fontWeight: "800",
    letterSpacing: 1.5,
  },

  posterWinnerName: {
    color: C.text,
    fontSize: 17,
    fontWeight: "900",
    textAlign: "center",
    marginTop: 5,
  },

  landscapeWinnerName: {
    flex: 1,
    fontSize: 13,
    textAlign: "center",
    marginTop: 0,
    marginHorizontal: 10,
  },

  posterWinnerScore: {
    color: C.softGold,
    fontSize: 9,
    fontWeight: "700",
    marginTop: 5,
  },

  landscapeWinnerScore: {
    marginTop: 0,
  },

  // PORTRAIT PODIUM
  portraitPodium: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "flex-end",
    gap: 15,
    minHeight: 115,
    marginTop: 10,
  },

  portraitPodiumColumn: {
    width: 78,
    alignItems: "center",
    justifyContent: "flex-end",
  },

  portraitPodiumAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    backgroundColor: C.card,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 5,
  },

  portraitPodiumInitial: {
    fontSize: 13,
    fontWeight: "900",
  },

  portraitPodiumName: {
    color: C.text,
    fontSize: 8,
    fontWeight: "700",
    textAlign: "center",
    maxWidth: 78,
  },

  portraitPodiumRank: {
    fontSize: 6,
    fontWeight: "900",
    marginTop: 4,
    marginBottom: 5,
  },

  portraitPodiumBase: {
    width: "100%",
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    alignItems: "center",
    justifyContent: "center",
  },

  portraitPodiumBaseText: {
    color: C.background,
    fontSize: 18,
    fontWeight: "900",
  },

  // PORTRAIT LEADERBOARD
  portraitLeaderboard: {
    flex: 1,
    marginTop: 8,
    gap: 5,
  },

  portraitLeaderboardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    paddingBottom: 7,
    marginBottom: 3,
  },

  posterSectionTitle: {
    color: C.softGold,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.2,
  },

  posterPointsLabel: {
    color: C.muted,
    fontSize: 6,
    fontWeight: "700",
  },

  portraitScoreRow: {
    minHeight: 27,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.secondary,
    borderRadius: 6,
    paddingHorizontal: 8,
    gap: 7,
  },

  portraitWinnerRow: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: "#6A5A35",
  },

  portraitRank: {
    width: 15,
    textAlign: "center",
    fontSize: 10,
    fontWeight: "900",
  },

  portraitPlayerName: {
    flex: 1,
    color: C.text,
    fontSize: 8,
    fontWeight: "600",
  },

  portraitScoreValues: {
    alignItems: "flex-end",
  },

  portraitOriginalScore: {
    color: C.text,
    fontSize: 9,
    fontWeight: "800",
  },

  portraitPoints: {
    color: C.lightEmerald,
    fontSize: 6,
    marginTop: 2,
  },

  // LANDSCAPE TWO COLUMNS
  landscapeColumns: {
    flex: 1,
    minHeight: 0,
    flexDirection: "row",
    marginTop: 13,
    marginBottom: 20,
  },

  landscapeLeft: {
    flex: 1,
    minWidth: 0,
    paddingRight: 13,
  },

  landscapeDivider: {
    width: 1,
    backgroundColor: C.border,
    marginHorizontal: 13,
  },

  landscapeRight: {
    flex: 1.15,
    minWidth: 0,
    paddingLeft: 1,
  },

  landscapeColumnTitle: {
    color: C.softGold,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.2,
  },

  landscapeTopList: {
    gap: 7,
    marginTop: 9,
  },

  landscapeTopCard: {
    minHeight: 36,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.secondary,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 9,
    paddingVertical: 4,
    gap: 7,
  },

  landscapeFirstCard: {
    backgroundColor: C.card,
    borderColor: C.gold,
  },

  landscapeRankBadge: {
    width: 21,
    height: 21,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  landscapeRankNumber: {
    fontSize: 9,
    fontWeight: "900",
  },

  landscapePlayerInfo: {
    flex: 1,
    minWidth: 0,
  },

  landscapePlayerName: {
    color: C.text,
    fontSize: 9,
    fontWeight: "700",
  },

  landscapePlayerPoints: {
    color: C.lightEmerald,
    fontSize: 7,
    marginTop: 3,
  },

  landscapePlayerScore: {
    color: C.softGold,
    fontSize: 11,
    fontWeight: "900",
  },

  landscapeRightHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 9,
  },

  landscapeRemainingCount: {
    color: C.muted,
    fontSize: 6,
    fontWeight: "700",
  },

  landscapeRemainingList: {
    gap: 6,
  },

  landscapeRemainingRow: {
    minHeight: 31,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.secondary,
    borderRadius: 7,
    paddingHorizontal: 8,
    gap: 7,
  },

  landscapeRemainingRank: {
    width: 17,
    color: C.secondaryText,
    fontSize: 9,
    fontWeight: "800",
  },

  landscapeRemainingName: {
    flex: 1,
    color: C.text,
    fontSize: 8,
    fontWeight: "600",
  },

  landscapeRemainingScores: {
    alignItems: "flex-end",
  },

  landscapeRemainingScore: {
    color: C.softGold,
    fontSize: 9,
    fontWeight: "800",
  },

  landscapeRemainingPoints: {
    color: C.lightEmerald,
    fontSize: 6,
    marginTop: 2,
  },

  landscapeEmpty: {
    flex: 1,
    minHeight: 90,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: C.secondary,
    borderRadius: 8,
    padding: 10,
  },

  landscapeEmptyTitle: {
    color: C.secondaryText,
    fontSize: 8,
    fontWeight: "700",
    marginTop: 7,
    textAlign: "center",
  },

  landscapeEmptyText: {
    color: C.muted,
    fontSize: 7,
    textAlign: "center",
    marginTop: 4,
  },

  posterBottom: {
    borderTopColor: C.border,
    paddingTop: 8,
    alignItems: "center",
  },

  landscapeFooter: {
    paddingTop: 5,
  },

  posterBottomBrand: {
    color: C.text,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 2,
  },

  posterBottomTagline: {
    color: C.muted,
    fontSize: 5,
    letterSpacing: 1.5,
    marginTop: 3,
  },

  // SHARE SECTION
  exportInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 17,
    marginBottom: 18,
  },

  exportInfoText: {
    color: C.secondaryText,
    fontSize: 10,
    flex: 1,
    lineHeight: 16,
  },

  shareButton: {
    height: 52,
    backgroundColor: C.emerald,
    borderRadius: 13,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 9,
  },

  shareButtonText: {
    color: C.text,
    fontSize: 12,
    fontWeight: "700",
  },

  disabledButton: {
    opacity: 0.5,
  },
});
