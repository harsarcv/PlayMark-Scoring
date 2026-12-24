import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  getMatchHistory,
  getMatchById,
  deleteMatch,
  MatchHistoryItem,
} from "../database/matches";

import ConfirmModal from "../components/ui/ConfirmModal";

const C = {
  background: "#101A17",
  surface: "#203129",
  elevated: "#2A3B32",
  emerald: "#477A5C",
  lightEmerald: "#75A987",
  gold: "#C6A45C",
  text: "#F2F1E9",
  secondary: "#AAB7AC",
  muted: "#78887D",
  border: "#35483D",
  error: "#D4776B",
};

function formatDuration(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  return [hours, minutes, remainingSeconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

function formatDate(dateString: string | null) {
  if (!dateString) return "-";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const [matches, setMatches] = useState<MatchHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [openingId, setOpeningId] = useState<number | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<MatchHistoryItem | null>(
    null,
  );
  const [notice, setNotice] = useState({
    visible: false,
    title: "",
    message: "",
    icon: "information-circle-outline" as keyof typeof Ionicons.glyphMap,
  });

  const showNotice = (
    title: string,
    message: string,
    icon: keyof typeof Ionicons.glyphMap = "information-circle-outline",
  ) => {
    setNotice({ visible: true, title, message, icon });
  };

  const loadHistory = useCallback(async () => {
    try {
      setLoading(true);

      const data = await getMatchHistory();
      setMatches(data);
    } catch (error) {
      console.error(error);

      showNotice(
        "Gagal Memuat Riwayat",
        "Terjadi kesalahan saat mengambil data pertandingan.",
        "alert-circle-outline",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory]),
  );

  const openMatch = async (matchId: number) => {
    try {
      setOpeningId(matchId);

      const result = await getMatchById(matchId);

      if (!result) {
        showNotice(
          "Data Tidak Ditemukan",
          "Pertandingan ini tidak ditemukan di database.",
          "search-outline",
        );
        return;
      }

      router.push({
        pathname: "/match-result",
        params: {
          result: JSON.stringify(result),
        },
      });
    } catch (error) {
      console.error(error);

      showNotice(
        "Gagal Membuka Pertandingan",
        "Terjadi kesalahan saat mengambil detail pertandingan.",
        "alert-circle-outline",
      );
    } finally {
      setOpeningId(null);
    }
  };

  const confirmDelete = (match: MatchHistoryItem) => {
    setSelectedMatch(match);
  };

  const handleDeleteMatch = async () => {
    if (!selectedMatch) return;

    const matchId = selectedMatch.id;

    try {
      await deleteMatch(matchId);

      setMatches((current) => current.filter((item) => item.id !== matchId));

      setSelectedMatch(null);
    } catch (error) {
      console.error(error);
      setSelectedMatch(null);

      showNotice(
        "Gagal Menghapus",
        "Riwayat pertandingan tidak berhasil dihapus.",
        "alert-circle-outline",
      );
    }
  };

  const renderMatch = ({ item }: { item: MatchHistoryItem }) => {
    const cancelled = item.status === "cancelled";

    return (
      <Pressable
        style={styles.matchCard}
        onPress={() => openMatch(item.id)}
        disabled={openingId === item.id}
      >
        <View style={styles.cardHeader}>
          <View style={styles.gameIcon}>
            <Ionicons name="trophy-outline" size={22} color={C.gold} />
          </View>

          <View style={styles.matchInfo}>
            <Text style={styles.matchName} numberOfLines={1}>
              {item.match_name}
            </Text>

            <Text style={styles.gameName}>
              {item.game_name}
              {item.game_type ? ` • ${item.game_type}` : ""}
            </Text>
          </View>

          <Pressable
            style={styles.deleteButton}
            onPress={() => confirmDelete(item)}
            hitSlop={8}
          >
            <Ionicons name="trash-outline" size={19} color={C.muted} />
          </Pressable>
        </View>

        <View style={styles.divider} />

        <View style={styles.cardFooter}>
          <View style={styles.metadata}>
            <Ionicons name="calendar-outline" size={14} color={C.secondary} />
            <Text style={styles.metadataText}>{formatDate(item.ended_at)}</Text>
          </View>

          <View style={styles.metadata}>
            <Ionicons name="time-outline" size={14} color={C.secondary} />
            <Text style={styles.metadataText}>
              {formatDuration(item.duration)}
            </Text>
          </View>
        </View>

        <View style={styles.bottomRow}>
          <View
            style={[styles.statusBadge, cancelled && styles.cancelledBadge]}
          >
            <View
              style={[styles.statusDot, cancelled && styles.cancelledDot]}
            />

            <Text
              style={[styles.statusText, cancelled && styles.cancelledText]}
            >
              {cancelled ? "Dibatalkan" : "Selesai"}
            </Text>
          </View>

          {openingId === item.id ? (
            <ActivityIndicator color={C.lightEmerald} />
          ) : (
            <View style={styles.detailAction}>
              <Text style={styles.detailText}>Lihat Hasil</Text>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={C.lightEmerald}
              />
            </View>
          )}
        </View>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={[styles.stickyTop, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Riwayat Pertandingan</Text>
            <Text style={styles.subtitle}>
              Semua pertandingan yang pernah kamu mainkan.
            </Text>
          </View>
        </View>

        <View style={styles.contentHeader}>
          <Text style={styles.sectionTitle}>Semua Pertandingan</Text>

          <Text style={styles.countText}>{matches.length} pertandingan</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={C.lightEmerald} />

          <Text style={styles.stateText}>Memuat riwayat pertandingan...</Text>
        </View>
      ) : (
        <FlatList
          data={matches}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderMatch}
          contentContainerStyle={[
            styles.listContent,
            matches.length === 0 && styles.emptyList,
            { paddingBottom: 100 + insets.bottom },
          ]}
          showsVerticalScrollIndicator={false}
          refreshing={loading}
          onRefresh={loadHistory}
          ListEmptyComponent={
            <View style={styles.centerState}>
              <View style={styles.emptyIcon}>
                <Ionicons
                  name="time-outline"
                  size={34}
                  color={C.lightEmerald}
                />
              </View>

              <Text style={styles.emptyTitle}>Belum Ada Riwayat</Text>

              <Text style={styles.stateText}>
                Pertandingan yang sudah selesai atau dibatalkan akan muncul di
                sini.
              </Text>

              <Pressable
                style={styles.startButton}
                onPress={() => router.push("/game-selection")}
              >
                <Text style={styles.startButtonText}>Mulai Pertandingan</Text>

                <Ionicons name="arrow-forward" size={17} color={C.text} />
              </Pressable>
            </View>
          }
        />
      )}

      <View
        style={[
          styles.bottomNav,
          { height: 68 + insets.bottom, paddingBottom: insets.bottom + 8 },
        ]}
      >
        <Pressable
          style={styles.navItem}
          onPress={() => router.replace("/home")}
        >
          <Ionicons name="home-outline" size={21} color={C.muted} />
          <Text style={styles.navText}>Beranda</Text>
        </Pressable>

        <View style={styles.navItem}>
          <Ionicons name="time" size={21} color={C.lightEmerald} />
          <Text style={styles.activeNavText}>Riwayat</Text>
        </View>
      </View>

      <ConfirmModal
        visible={selectedMatch !== null}
        title="Hapus Riwayat?"
        message={
          selectedMatch
            ? `Riwayat "${selectedMatch.match_name}" akan dihapus secara permanen dan tidak dapat dikembalikan.`
            : ""
        }
        icon="trash-outline"
        confirmText="Hapus"
        cancelText="Batal"
        danger
        onCancel={() => setSelectedMatch(null)}
        onConfirm={handleDeleteMatch}
      />

      <ConfirmModal
        visible={notice.visible}
        title={notice.title}
        message={notice.message}
        icon={notice.icon}
        confirmText="Mengerti"
        cancelText="Tutup"
        onCancel={() =>
          setNotice((current) => ({ ...current, visible: false }))
        }
        onConfirm={() =>
          setNotice((current) => ({ ...current, visible: false }))
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
  },
  stickyTop: {
    backgroundColor: C.background,
    zIndex: 10,
    elevation: 8,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 18,
  },
  eyebrow: {
    color: C.lightEmerald,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 3,
    marginBottom: 10,
  },
  title: {
    color: C.text,
    fontSize: 25,
    fontWeight: "800",
  },
  subtitle: {
    color: C.secondary,
    fontSize: 13,
    marginTop: 7,
    lineHeight: 20,
  },
  contentHeader: {
    paddingHorizontal: 24,
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    color: C.text,
    fontSize: 15,
    fontWeight: "700",
  },
  countText: {
    color: C.muted,
    fontSize: 12,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 100,
    gap: 12,
  },
  matchCard: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 17,
    padding: 16,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  gameIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: C.elevated,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  matchInfo: {
    flex: 1,
  },
  matchName: {
    color: C.text,
    fontSize: 15,
    fontWeight: "700",
  },
  gameName: {
    color: C.secondary,
    fontSize: 12,
    marginTop: 5,
  },
  deleteButton: {
    padding: 8,
    marginLeft: 6,
  },
  divider: {
    height: 1,
    backgroundColor: C.border,
    marginVertical: 14,
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
  },
  metadata: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metadataText: {
    color: C.secondary,
    fontSize: 11,
  },
  bottomRow: {
    marginTop: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#294D3A",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  cancelledBadge: {
    backgroundColor: "#49312F",
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.lightEmerald,
  },
  cancelledDot: {
    backgroundColor: C.error,
  },
  statusText: {
    color: C.lightEmerald,
    fontSize: 11,
    fontWeight: "600",
  },
  cancelledText: {
    color: C.error,
  },
  detailAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  detailText: {
    color: C.lightEmerald,
    fontSize: 12,
    fontWeight: "700",
  },
  centerState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 36,
    paddingBottom: 50,
  },
  emptyList: {
    flexGrow: 1,
  },
  emptyIcon: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  emptyTitle: {
    color: C.text,
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 8,
  },
  stateText: {
    color: C.secondary,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
    marginTop: 8,
  },
  startButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: C.emerald,
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 12,
    marginTop: 24,
  },
  startButtonText: {
    color: C.text,
    fontSize: 13,
    fontWeight: "700",
  },
  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    backgroundColor: "#17241F",
    borderTopWidth: 1,
    borderTopColor: C.border,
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
    color: C.muted,
    fontSize: 11,
  },
  activeNavText: {
    color: C.lightEmerald,
    fontSize: 11,
    fontWeight: "700",
  },
});
