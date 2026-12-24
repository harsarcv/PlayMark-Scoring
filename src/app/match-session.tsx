import { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { randomUUID } from "expo-crypto";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ActiveMatch,
  getActiveMatch,
  saveActiveMatch,
  saveCompletedMatch,
  deleteActiveMatch,
} from "../database/matches";

import ConfirmModal from "../components/ui/ConfirmModal";

const C = {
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
  error: "#D4776B",
};

type Team = {
  id: number;
  name: string;
  members: string[];
};

type ScoreEntry = {
  target: string;
  previous: number;
  next: number;
};

export default function MatchSessionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const params = useLocalSearchParams<{
    game?: string;
    type?: string;
    matchName?: string;
    mode?: string;
    players?: string;
    teams?: string;
  }>();

  const [session, setSession] = useState<ActiveMatch | null>(null);
  const [loading, setLoading] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [history, setHistory] = useState<ScoreEntry[]>([]);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const sessionRef = useRef<ActiveMatch | null>(null);
  const initializedRef = useRef(false);
  const finishingRef = useRef(false);
  const activeSaveQueueRef = useRef<Promise<void>>(Promise.resolve());

  const queueActiveSave = (match: ActiveMatch) => {
    activeSaveQueueRef.current = activeSaveQueueRef.current
      .catch((error) => {
        console.error("Penyimpanan sesi sebelumnya gagal:", error);
      })
      .then(() => saveActiveMatch(match));

    return activeSaveQueueRef.current;
  };

  const game = params.game || "Permainan";
  const gameType = params.type || "Umum";
  const matchName = params.matchName || `${game} - ${gameType}`;
  const mode = params.mode === "team" ? "team" : "individual";

  const participants = useMemo(() => {
    try {
      if (mode === "team") {
        return JSON.parse(params.teams || "[]") as Team[];
      }

      return JSON.parse(params.players || "[]") as string[];
    } catch {
      return [];
    }
  }, [mode, params.players, params.teams]);

  const initialTargets =
    mode === "team"
      ? (participants as Team[]).map((team) => team.name)
      : (participants as string[]);

  const scores = session?.scores ?? {};

  // Saat dibuka dari Home, parameter route kosong. Gunakan data sesi SQLite
  // sebagai sumber utama peserta dan mode pertandingan.
  const currentMode = session?.mode ?? mode;
  const currentParticipants = session?.participants ?? participants;
  const currentTargets =
    currentMode === "team"
      ? (currentParticipants as Team[]).map((team) => team.name)
      : (currentParticipants as string[]);

  const updateSession = (next: ActiveMatch) => {
    sessionRef.current = next;
    setSession(next);
  };

  const getElapsed = (data: ActiveMatch, now = Date.now()) => {
    const runningSeconds =
      !data.isPaused && data.startedAt
        ? Math.max(0, Math.floor((now - data.startedAt) / 1000))
        : 0;

    return data.accumulatedSeconds + runningSeconds;
  };

  useEffect(() => {
    let mounted = true;

    async function initializeSession() {
      try {
        const existing = await getActiveMatch();

        if (!mounted) return;

        if (existing) {
          updateSession(existing);
          setElapsedSeconds(getElapsed(existing));
        } else {
          if (initialTargets.length === 0) {
            Alert.alert(
              "Peserta Tidak Ditemukan",
              "Silakan kembali ke persiapan pertandingan.",
            );
            router.replace("/game-selection" as any);
            return;
          }

          const newSession: ActiveMatch = {
            id: randomUUID(),
            game,
            type: gameType,
            matchName,
            mode,
            participants,
            scores: Object.fromEntries(initialTargets.map((name) => [name, 0])),
            duration: 0,
            isPaused: false,
            accumulatedSeconds: 0,
            startedAt: Date.now(),
          };

          await saveActiveMatch(newSession);

          if (!mounted) return;

          updateSession(newSession);
          setElapsedSeconds(0);
        }

        initializedRef.current = true;
      } catch (error) {
        console.error("Gagal memulihkan sesi:", error);
        Alert.alert(
          "Gagal Memuat Pertandingan",
          "Data pertandingan tidak dapat dibuka.",
        );
      } finally {
        if (mounted) setLoading(false);
      }
    }

    initializeSession();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!session || session.isPaused) return;

    const interval = setInterval(() => {
      setElapsedSeconds(getElapsed(session));
    }, 250);

    return () => clearInterval(interval);
  }, [session?.isPaused, session?.startedAt, session?.accumulatedSeconds]);

  useEffect(() => {
    if (!session || !initializedRef.current || finishingRef.current) return;

    const updated: ActiveMatch = {
      ...session,
      duration: getElapsed(session),
    };

    queueActiveSave(updated).catch((error) => {
      console.error("Gagal menyimpan sesi:", error);
    });
  }, [session]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    return [hours, minutes, remainingSeconds]
      .map((value) => String(value).padStart(2, "0"))
      .join(":");
  };

  const changeScore = (target: string, amount: number) => {
    if (!session || session.isPaused || saving) return;

    const previous = session.scores[target] || 0;
    const next = Math.max(0, previous + amount);

    if (next === previous) return;

    updateSession({
      ...session,
      scores: {
        ...session.scores,
        [target]: next,
      },
    });

    setHistory((current) => [...current, { target, previous, next }]);
  };

  const undoScore = () => {
    if (!session || session.isPaused || saving || history.length === 0) return;

    const lastAction = history[history.length - 1];

    updateSession({
      ...session,
      scores: {
        ...session.scores,
        [lastAction.target]: lastAction.previous,
      },
    });

    setHistory((current) => current.slice(0, -1));
  };

  const togglePause = async () => {
    if (!session || saving) return;

    const now = Date.now();

    let updated: ActiveMatch;

    if (session.isPaused) {
      updated = {
        ...session,
        isPaused: false,
        startedAt: now,
      };
    } else {
      updated = {
        ...session,
        isPaused: true,
        accumulatedSeconds: getElapsed(session, now),
        startedAt: null,
      };
    }

    updateSession(updated);
    setElapsedSeconds(getElapsed(updated));

    try {
      await queueActiveSave(updated);
    } catch (error) {
      console.error("Gagal menyimpan status jeda:", error);
      Alert.alert("Gagal", "Status pertandingan tidak berhasil disimpan.");
    }
  };

  const finishMatch = () => {
    setShowFinishModal(true);
  };

  const confirmFinishMatch = async () => {
    if (!session || saving || finishingRef.current) return;

    finishingRef.current = true;
    setSaving(true);
    setShowFinishModal(false);

    const endedAt = new Date().toISOString();
    const duration = getElapsed(session);

    const finalSession: ActiveMatch = {
      ...session,
      duration,
      endedAt,
    };

    const result = {
      id: finalSession.id,
      endedAt,
      game: finalSession.game,
      type: finalSession.type,
      matchName: finalSession.matchName,
      mode: finalSession.mode,
      scores: finalSession.scores,
      participants: finalSession.participants,
      duration: finalSession.duration,
    };

    try {
      // Tunggu seluruh autosave sebelumnya agar tidak menimpa proses penutupan.
      await activeSaveQueueRef.current;

      // Simpan hasil final ke tabel matches beserta peserta, anggota tim, dan skor.
      await saveCompletedMatch(result);

      // Hapus sesi aktif hanya setelah hasil berhasil tersimpan.
      await deleteActiveMatch();

      initializedRef.current = false;
      sessionRef.current = null;
      setSession(null);

      router.replace({
        pathname: "/match-result" as any,
        params: {
          result: JSON.stringify(result),
        },
      });
    } catch (error) {
      console.error("Gagal menyelesaikan pertandingan:", error);
      finishingRef.current = false;
      setSaving(false);
      Alert.alert(
        "Gagal Mengakhiri Pertandingan",
        "Hasil pertandingan belum berhasil disimpan. Sesi tetap dipertahankan agar data skor tidak hilang. Periksa log error di terminal untuk detailnya.",
      );
    }
  };

  const getScoreColor = (index: number) => {
    return index === 0 ? C.softGold : C.text;
  };

  if (loading || !session) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={C.softGold} />
        <Text style={styles.loadingText}>Memuat pertandingan...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.headerTop}>
          <View style={styles.liveBadge}>
            <View
              style={[
                styles.liveDot,
                session.isPaused && { backgroundColor: C.gold },
              ]}
            />
            <Text style={styles.liveText}>
              {session.isPaused ? "DIJEDA" : "BERLANGSUNG"}
            </Text>
          </View>

          <Pressable
            style={styles.finishButton}
            onPress={finishMatch}
            disabled={saving}
          >
            <Text style={styles.finishButtonText}>Akhiri</Text>
          </Pressable>
        </View>

        <Text style={styles.matchName}>{session.matchName}</Text>
        <Text style={styles.matchMeta}>
          {session.game} · {session.type} ·{" "}
          {session.mode === "team" ? "Tim" : "Individu"}
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1, marginBottom: Math.max(insets.bottom, 36) }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: 24 }]}
      >
        <View style={styles.timerCard}>
          <View style={styles.timerLabel}>
            <Ionicons name="time-outline" size={17} color={C.softGold} />
            <Text style={styles.timerLabelText}>DURASI PERTANDINGAN</Text>
          </View>

          <Text style={styles.timerValue}>{formatTime(elapsedSeconds)}</Text>

          <View style={styles.timerActions}>
            <Pressable
              onPress={togglePause}
              disabled={saving}
              style={[
                styles.pauseButton,
                session.isPaused && styles.resumeButton,
              ]}
            >
              <Ionicons
                name={session.isPaused ? "play" : "pause"}
                size={17}
                color={C.text}
              />
              <Text style={styles.pauseButtonText}>
                {session.isPaused ? "Lanjutkan" : "Jeda"}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.scoreSection}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Papan Skor</Text>
              <Text style={styles.sectionSubtitle}>
                Tekan tombol untuk mengubah skor
              </Text>
            </View>

            <View style={styles.scoreCount}>
              <Ionicons name="people-outline" size={15} color={C.softGold} />
              <Text style={styles.scoreCountText}>
                {currentTargets.length}{" "}
                {currentMode === "team" ? "Tim" : "Pemain"}
              </Text>
            </View>
          </View>

          {currentTargets.map((target, index) => {
            const score = scores[target] || 0;

            return (
              <View key={`${target}-${index}`} style={styles.scoreCard}>
                <View style={styles.scoreCardHeader}>
                  <View style={styles.participantIdentity}>
                    <View
                      style={[
                        styles.participantAvatar,
                        index === 0 && styles.firstAvatar,
                      ]}
                    >
                      <Text style={styles.participantInitial}>
                        {target.charAt(0).toUpperCase()}
                      </Text>
                    </View>

                    <View style={styles.participantInfo}>
                      <Text style={styles.participantName}>{target}</Text>

                      {currentMode === "team" && (
                        <Text style={styles.memberCount}>
                          {(session.participants as Team[])[index]?.members
                            .length || 0}{" "}
                          anggota
                        </Text>
                      )}
                    </View>
                  </View>

                  {index === 0 && (
                    <View style={styles.leadingBadge}>
                      <Ionicons name="star" size={11} color={C.softGold} />
                      <Text style={styles.leadingText}>PESERTA 1</Text>
                    </View>
                  )}
                </View>

                <View style={styles.scoreControl}>
                  <Pressable
                    disabled={session.isPaused || saving || score === 0}
                    onPress={() => changeScore(target, -1)}
                    style={[
                      styles.scoreButton,
                      (session.isPaused || saving || score === 0) &&
                        styles.disabledButton,
                    ]}
                  >
                    <Ionicons name="remove" size={25} color={C.text} />
                  </Pressable>

                  <View style={styles.scoreDisplay}>
                    <Text
                      style={[
                        styles.scoreValue,
                        { color: getScoreColor(index) },
                      ]}
                    >
                      {score}
                    </Text>
                    <Text style={styles.scoreLabel}>SKOR</Text>
                  </View>

                  <Pressable
                    disabled={session.isPaused || saving}
                    onPress={() => changeScore(target, 1)}
                    style={[
                      styles.scoreButton,
                      styles.addScoreButton,
                      (session.isPaused || saving) && styles.disabledButton,
                    ]}
                  >
                    <Ionicons name="add" size={25} color={C.text} />
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>

        <Pressable
          onPress={undoScore}
          disabled={session.isPaused || saving || history.length === 0}
          style={[
            styles.undoButton,
            (session.isPaused || saving || history.length === 0) &&
              styles.undoDisabled,
          ]}
        >
          <Ionicons name="arrow-undo" size={18} color={C.secondaryText} />
          <Text style={styles.undoText}>Batalkan Perubahan Terakhir</Text>
        </Pressable>

        {session.isPaused && (
          <View style={styles.pausedNotice}>
            <Ionicons name="pause-circle-outline" size={19} color={C.gold} />
            <Text style={styles.pausedNoticeText}>
              Pertandingan sedang dijeda. Skor tidak dapat diubah.
            </Text>
          </View>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            PLAYMARK · EVERY GAME. EVERY POINT.
          </Text>
        </View>
      </ScrollView>

      <ConfirmModal
        visible={showFinishModal}
        title="Akhiri Pertandingan?"
        message="Pertandingan ini akan diakhiri dan hasil akhir akan dihitung berdasarkan skor saat ini."
        icon="trophy-outline"
        confirmText="Akhiri"
        cancelText="Kembali"
        onCancel={() => setShowFinishModal(false)}
        onConfirm={confirmFinishMatch}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: C.background,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: C.secondaryText,
    marginTop: 12,
    fontSize: 12,
  },
  header: {
    paddingHorizontal: 22,
    paddingBottom: 22,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 17,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: C.elevated,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: C.lightEmerald,
  },
  liveText: {
    color: C.lightEmerald,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },
  finishButton: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.error,
  },
  finishButtonText: {
    color: C.error,
    fontSize: 12,
    fontWeight: "700",
  },
  matchName: {
    color: C.text,
    fontSize: 21,
    fontWeight: "800",
  },
  matchMeta: {
    color: C.secondaryText,
    fontSize: 11,
    marginTop: 6,
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 45,
  },
  timerCard: {
    backgroundColor: C.secondary,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 20,
    padding: 21,
    alignItems: "center",
    marginBottom: 30,
  },
  timerLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  timerLabelText: {
    color: C.secondaryText,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
  timerValue: {
    color: C.softGold,
    fontSize: 39,
    fontWeight: "800",
    letterSpacing: 2,
    fontVariant: ["tabular-nums"],
    marginVertical: 16,
  },
  timerActions: {
    width: "100%",
  },
  pauseButton: {
    height: 43,
    borderRadius: 11,
    backgroundColor: C.elevated,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  resumeButton: {
    backgroundColor: C.emerald,
  },
  pauseButtonText: {
    color: C.text,
    fontSize: 12,
    fontWeight: "700",
  },
  scoreSection: {
    marginBottom: 18,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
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
  scoreCount: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  scoreCountText: {
    color: C.secondaryText,
    fontSize: 10,
    fontWeight: "600",
  },
  scoreCard: {
    backgroundColor: C.secondary,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
  scoreCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  participantIdentity: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    flex: 1,
  },
  participantAvatar: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: C.elevated,
    alignItems: "center",
    justifyContent: "center",
  },
  firstAvatar: {
    backgroundColor: C.emerald,
  },
  participantInitial: {
    color: C.text,
    fontSize: 16,
    fontWeight: "800",
  },
  participantInfo: {
    flex: 1,
  },
  participantName: {
    color: C.text,
    fontSize: 14,
    fontWeight: "700",
  },
  memberCount: {
    color: C.muted,
    fontSize: 10,
    marginTop: 4,
  },
  leadingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#2E281B",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
  },
  leadingText: {
    color: C.softGold,
    fontSize: 8,
    fontWeight: "700",
  },
  scoreControl: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 15,
  },
  scoreButton: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: C.elevated,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: "center",
    justifyContent: "center",
  },
  addScoreButton: {
    backgroundColor: C.emerald,
    borderColor: C.emerald,
  },
  disabledButton: {
    opacity: 0.35,
  },
  scoreDisplay: {
    flex: 1,
    alignItems: "center",
  },
  scoreValue: {
    fontSize: 38,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  scoreLabel: {
    color: C.muted,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginTop: 2,
  },
  undoButton: {
    height: 48,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.secondary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  undoDisabled: {
    opacity: 0.4,
  },
  undoText: {
    color: C.secondaryText,
    fontSize: 11,
    fontWeight: "600",
  },
  pausedNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    backgroundColor: "#2E281B",
    borderRadius: 12,
    padding: 13,
    marginTop: 14,
  },
  pausedNoticeText: {
    color: C.softGold,
    fontSize: 11,
    flex: 1,
    lineHeight: 17,
  },
  footer: {
    alignItems: "center",
    marginTop: 30,
  },
  footerText: {
    color: C.muted,
    fontSize: 9,
    letterSpacing: 1.2,
  },
});
