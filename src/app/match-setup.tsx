import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  StatusBar,
  Keyboard,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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

export default function MatchSetupScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const params = useLocalSearchParams<{
    game?: string;
    type?: string;
  }>();

  const game = params.game || "Permainan";
  const gameType = params.type || "Umum";

  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [notice, setNotice] = useState({
    visible: false,
    title: "",
    message: "",
    icon: "alert-circle-outline" as keyof typeof Ionicons.glyphMap,
  });

  const showNotice = (
    title: string,
    message: string,
    icon: keyof typeof Ionicons.glyphMap = "alert-circle-outline",
  ) => {
    Keyboard.dismiss();
    setNotice({ visible: true, title, message, icon });
  };

  const [matchName, setMatchName] = useState("");
  const [mode, setMode] = useState<"individual" | "team">("individual");

  const [players, setPlayers] = useState<string[]>([]);
  const [playerInput, setPlayerInput] = useState("");

  const [teams, setTeams] = useState<Team[]>([
    { id: 1, name: "Tim 1", members: [] },
    { id: 2, name: "Tim 2", members: [] },
  ]);

  const [memberInput, setMemberInput] = useState("");
  const [selectedTeam, setSelectedTeam] = useState(0);

  // DETEKSI KEYBOARD
  useEffect(() => {
    const showListener = Keyboard.addListener("keyboardDidShow", () => {
      setKeyboardVisible(true);
    });

    const hideListener = Keyboard.addListener("keyboardDidHide", () => {
      setKeyboardVisible(false);
    });

    return () => {
      showListener.remove();
      hideListener.remove();
    };
  }, []);

  // TAMBAH PEMAIN
  const addPlayer = () => {
    const name = playerInput.trim();

    if (!name) return;

    if (players.length >= 6) {
      showNotice(
        "Batas Pemain",
        "Mode Individu maksimal 6 pemain.",
        "people-outline",
      );
      return;
    }

    if (players.some((player) => player.toLowerCase() === name.toLowerCase())) {
      showNotice(
        "Nama Sudah Digunakan",
        "Gunakan nama pemain yang berbeda.",
        "person-outline",
      );
      return;
    }

    setPlayers([...players, name]);
    setPlayerInput("");
    Keyboard.dismiss();
  };

  const removePlayer = (index: number) => {
    setPlayers(players.filter((_, i) => i !== index));
  };

  // PENGELOLAAN TIM
  const addTeam = () => {
    setTeams([
      ...teams,
      {
        id: Date.now(),
        name: `Tim ${teams.length + 1}`,
        members: [],
      },
    ]);
  };

  const updateTeamName = (id: number, name: string) => {
    setTeams((current) =>
      current.map((team) => (team.id === id ? { ...team, name } : team)),
    );
  };

  const removeTeam = (id: number) => {
    if (teams.length <= 2) {
      showNotice(
        "Minimal Tim",
        "Pertandingan membutuhkan minimal 2 tim.",
        "people-outline",
      );
      return;
    }

    const removedIndex = teams.findIndex((team) => team.id === id);

    setTeams((current) => current.filter((team) => team.id !== id));

    setSelectedTeam((current) => {
      if (current > removedIndex) return current - 1;
      if (current === removedIndex) return Math.max(0, current - 1);
      return current;
    });
  };

  // TAMBAH ANGGOTA TIM
  const addMember = () => {
    const name = memberInput.trim();

    if (!name) return;

    const alreadyExists = teams.some((team) =>
      team.members.some(
        (member) => member.toLowerCase() === name.toLowerCase(),
      ),
    );

    if (alreadyExists) {
      showNotice(
        "Pemain Sudah Terdaftar",
        "Pemain hanya boleh berada dalam satu tim.",
        "person-remove-outline",
      );
      return;
    }

    setTeams((current) =>
      current.map((team, index) =>
        index === selectedTeam
          ? {
              ...team,
              members: [...team.members, name],
            }
          : team,
      ),
    );

    setMemberInput("");
    Keyboard.dismiss();
  };

  const removeMember = (teamIndex: number, memberIndex: number) => {
    setTeams((current) =>
      current.map((team, index) =>
        index === teamIndex
          ? {
              ...team,
              members: team.members.filter((_, i) => i !== memberIndex),
            }
          : team,
      ),
    );
  };

  // MULAI PERTANDINGAN
  const startMatch = () => {
    Keyboard.dismiss();

    if (mode === "individual" && players.length < 2) {
      showNotice(
        "Pemain Belum Cukup",
        "Tambahkan minimal 2 pemain untuk memulai pertandingan.",
        "people-outline",
      );
      return;
    }

    if (mode === "team") {
      if (teams.length < 2) {
        showNotice(
          "Tim Belum Cukup",
          "Minimal harus ada 2 tim.",
          "people-outline",
        );
        return;
      }

      if (teams.some((team) => team.members.length === 0)) {
        showNotice(
          "Anggota Tim Belum Lengkap",
          "Setiap tim harus memiliki minimal 1 anggota.",
          "person-add-outline",
        );
        return;
      }

      if (teams.some((team) => !team.name.trim())) {
        showNotice(
          "Nama Tim Kosong",
          "Setiap tim harus memiliki nama.",
          "create-outline",
        );
        return;
      }
    }

    router.push({
      pathname: "/match-session" as any,
      params: {
        game,
        type: gameType,
        matchName: matchName.trim() || `${game} - ${gameType}`,
        mode,
        players: JSON.stringify(players),
        teams: JSON.stringify(teams),
      },
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* HEADER */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={21} color={C.text} />
        </Pressable>

        <View>
          <Text style={styles.headerTitle}>Persiapan Pertandingan</Text>
          <Text style={styles.headerSubtitle}>
            Atur peserta sebelum memulai
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingBottom: 230 + insets.bottom },
        ]}
      >
        {/* INFORMASI PERMAINAN */}
        <View style={styles.gameCard}>
          <View style={styles.gameIcon}>
            <Ionicons name="trophy-outline" size={25} color={C.softGold} />
          </View>

          <View style={styles.gameInfo}>
            <Text style={styles.gameLabel}>PERMAINAN DIPILIH</Text>
            <Text style={styles.gameName}>{game}</Text>
            <Text style={styles.gameType}>{gameType}</Text>
          </View>

          <Ionicons name="checkmark-circle" size={21} color={C.lightEmerald} />
        </View>

        {/* NAMA PERTANDINGAN */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nama Pertandingan</Text>
          <Text style={styles.sectionDescription}>
            Berikan nama untuk pertandingan ini
          </Text>

          <TextInput
            value={matchName}
            onChangeText={setMatchName}
            placeholder="Contoh: Sparring Akhir Pekan"
            placeholderTextColor={C.muted}
            style={styles.input}
            maxLength={50}
            returnKeyType="done"
          />
        </View>

        {/* MODE PERTANDINGAN */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mode Pertandingan</Text>
          <Text style={styles.sectionDescription}>
            Pilih cara peserta bertanding
          </Text>

          <View style={styles.modeContainer}>
            <Pressable
              onPress={() => {
                Keyboard.dismiss();
                setMode("individual");
              }}
              style={[
                styles.modeCard,
                mode === "individual" && styles.modeCardActive,
              ]}
            >
              <Ionicons
                name="person-outline"
                size={24}
                color={mode === "individual" ? C.softGold : C.secondaryText}
              />

              <Text
                style={[
                  styles.modeTitle,
                  mode === "individual" && styles.modeTitleActive,
                ]}
              >
                Individu
              </Text>

              <Text style={styles.modeDescription}>2–6 pemain</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                Keyboard.dismiss();
                setMode("team");
              }}
              style={[
                styles.modeCard,
                mode === "team" && styles.modeCardActive,
              ]}
            >
              <Ionicons
                name="people-outline"
                size={24}
                color={mode === "team" ? C.softGold : C.secondaryText}
              />

              <Text
                style={[
                  styles.modeTitle,
                  mode === "team" && styles.modeTitleActive,
                ]}
              >
                Tim
              </Text>

              <Text style={styles.modeDescription}>Minimal 2 tim</Text>
            </Pressable>
          </View>
        </View>

        {/* MODE INDIVIDU */}
        {mode === "individual" && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Daftar Pemain</Text>
                <Text style={styles.sectionDescription}>
                  Tambahkan 2 sampai 6 pemain
                </Text>
              </View>

              <Text style={styles.counter}>{players.length}/6</Text>
            </View>

            <View style={styles.addContainer}>
              <TextInput
                value={playerInput}
                onChangeText={setPlayerInput}
                placeholder="Masukkan nama pemain"
                placeholderTextColor={C.muted}
                style={styles.addInput}
                maxLength={30}
                returnKeyType="done"
                onSubmitEditing={addPlayer}
              />

              <Pressable style={styles.addButton} onPress={addPlayer}>
                <Ionicons name="add" size={23} color={C.text} />
              </Pressable>
            </View>

            <View style={styles.participantList}>
              {players.map((player, index) => (
                <View key={`${player}-${index}`} style={styles.participant}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {player.charAt(0).toUpperCase()}
                    </Text>
                  </View>

                  <Text style={styles.participantName}>{player}</Text>

                  <Pressable onPress={() => removePlayer(index)}>
                    <Ionicons
                      name="close-circle-outline"
                      size={21}
                      color={C.muted}
                    />
                  </Pressable>
                </View>
              ))}

              {players.length === 0 && (
                <Text style={styles.emptyText}>
                  Belum ada pemain yang ditambahkan.
                </Text>
              )}
            </View>
          </View>
        )}

        {/* MODE TIM */}
        {mode === "team" && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Pengaturan Tim</Text>
                <Text style={styles.sectionDescription}>
                  Buat tim dan tambahkan anggotanya
                </Text>
              </View>

              <Pressable style={styles.addTeamButton} onPress={addTeam}>
                <Ionicons name="add" size={17} color={C.softGold} />
                <Text style={styles.addTeamText}>Tambah Tim</Text>
              </Pressable>
            </View>

            {teams.map((team, teamIndex) => (
              <View key={team.id} style={styles.teamCard}>
                <View style={styles.teamHeader}>
                  <View style={styles.teamNumber}>
                    <Text style={styles.teamNumberText}>{teamIndex + 1}</Text>
                  </View>

                  <TextInput
                    value={team.name}
                    onChangeText={(value) => updateTeamName(team.id, value)}
                    style={styles.teamNameInput}
                    placeholder="Nama tim"
                    placeholderTextColor={C.muted}
                    maxLength={25}
                    returnKeyType="done"
                  />

                  <Pressable onPress={() => removeTeam(team.id)}>
                    <Ionicons name="trash-outline" size={19} color={C.muted} />
                  </Pressable>
                </View>

                <View style={styles.teamDivider} />

                {team.members.map((member, memberIndex) => (
                  <View
                    key={`${member}-${memberIndex}`}
                    style={styles.memberRow}
                  >
                    <View style={styles.memberAvatar}>
                      <Text style={styles.memberAvatarText}>
                        {member.charAt(0).toUpperCase()}
                      </Text>
                    </View>

                    <Text style={styles.memberName}>{member}</Text>

                    <Pressable
                      onPress={() => removeMember(teamIndex, memberIndex)}
                    >
                      <Ionicons
                        name="close-circle-outline"
                        size={19}
                        color={C.muted}
                      />
                    </Pressable>
                  </View>
                ))}

                {team.members.length === 0 && (
                  <Text style={styles.emptyTeamText}>
                    Belum ada anggota tim.
                  </Text>
                )}

                <Pressable
                  style={styles.addMemberButton}
                  onPress={() => {
                    Keyboard.dismiss();
                    setSelectedTeam(teamIndex);
                  }}
                >
                  <Ionicons
                    name="person-add-outline"
                    size={16}
                    color={C.softGold}
                  />

                  <Text style={styles.addMemberText}>
                    {selectedTeam === teamIndex
                      ? "Tim dipilih untuk penambahan anggota"
                      : "Pilih tim untuk menambahkan anggota"}
                  </Text>
                </Pressable>
              </View>
            ))}

            <View style={styles.memberInputContainer}>
              <Text style={styles.memberInputLabel}>
                Tambahkan anggota ke {teams[selectedTeam]?.name || "tim"}
              </Text>

              <View style={styles.addContainer}>
                <TextInput
                  value={memberInput}
                  onChangeText={setMemberInput}
                  placeholder="Nama anggota"
                  placeholderTextColor={C.muted}
                  style={styles.addInput}
                  maxLength={30}
                  returnKeyType="done"
                  onSubmitEditing={addMember}
                />

                <Pressable style={styles.addButton} onPress={addMember}>
                  <Ionicons name="add" size={23} color={C.text} />
                </Pressable>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* TOMBOL MULAI - SEMBUNYI SAAT KEYBOARD MUNCUL */}
      {!keyboardVisible && (
        <View
          style={[
            styles.bottomContainer,
            { paddingBottom: insets.bottom + 16 },
          ]}
        >
          <View style={styles.bottomInfo}>
            <Text style={styles.bottomLabel}>Persiapan Pertandingan</Text>

            <Text style={styles.bottomValue}>
              {mode === "individual"
                ? `${players.length} pemain ditambahkan`
                : `${teams.length} tim dibuat`}
            </Text>
          </View>

          <Pressable
            onPress={startMatch}
            style={({ pressed }) => [
              styles.startButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.startButtonText}>Mulai Pertandingan</Text>

            <Ionicons name="arrow-forward" size={19} color={C.text} />
          </Pressable>
        </View>
      )}
      <ConfirmModal
        visible={notice.visible}
        title={notice.title}
        message={notice.message}
        icon={notice.icon}
        confirmText="Mengerti"
        showCancel={false}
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 20,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    color: C.text,
    fontSize: 19,
    fontWeight: "700",
  },
  headerSubtitle: {
    color: C.muted,
    fontSize: 11,
    marginTop: 4,
  },
  content: {
    paddingHorizontal: 22,
    paddingBottom: 230,
  },
  gameCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    backgroundColor: C.card,
    borderRadius: 17,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 30,
  },
  gameIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: C.elevated,
    alignItems: "center",
    justifyContent: "center",
  },
  gameInfo: {
    flex: 1,
  },
  gameLabel: {
    color: C.muted,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
  },
  gameName: {
    color: C.text,
    fontSize: 15,
    fontWeight: "700",
    marginTop: 5,
  },
  gameType: {
    color: C.secondaryText,
    fontSize: 11,
    marginTop: 3,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    color: C.text,
    fontSize: 16,
    fontWeight: "700",
  },
  sectionDescription: {
    color: C.muted,
    fontSize: 11,
    marginTop: 5,
  },
  input: {
    height: 50,
    backgroundColor: C.secondary,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 13,
    paddingHorizontal: 15,
    color: C.text,
    fontSize: 13,
    marginTop: 14,
  },
  modeContainer: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  modeCard: {
    flex: 1,
    minHeight: 116,
    backgroundColor: C.secondary,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 16,
    padding: 16,
    justifyContent: "center",
    gap: 7,
  },
  modeCardActive: {
    backgroundColor: C.card,
    borderColor: C.gold,
  },
  modeTitle: {
    color: C.secondaryText,
    fontSize: 14,
    fontWeight: "700",
  },
  modeTitleActive: {
    color: C.softGold,
  },
  modeDescription: {
    color: C.muted,
    fontSize: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
    gap: 8,
  },
  counter: {
    color: C.softGold,
    fontSize: 12,
    fontWeight: "700",
  },
  addContainer: {
    flexDirection: "row",
    gap: 10,
  },
  addInput: {
    flex: 1,
    height: 49,
    backgroundColor: C.secondary,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    color: C.text,
    fontSize: 13,
  },
  addButton: {
    width: 49,
    height: 49,
    borderRadius: 12,
    backgroundColor: C.emerald,
    alignItems: "center",
    justifyContent: "center",
  },
  participantList: {
    gap: 9,
    marginTop: 15,
  },
  participant: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: C.secondary,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: C.border,
    padding: 11,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: C.elevated,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: C.softGold,
    fontSize: 14,
    fontWeight: "700",
  },
  participantName: {
    flex: 1,
    color: C.text,
    fontSize: 13,
    fontWeight: "600",
  },
  emptyText: {
    color: C.muted,
    fontSize: 11,
    textAlign: "center",
    padding: 18,
  },
  addTeamButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: C.elevated,
    borderRadius: 9,
  },
  addTeamText: {
    color: C.softGold,
    fontSize: 10,
    fontWeight: "700",
  },
  teamCard: {
    backgroundColor: C.secondary,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    padding: 14,
    marginBottom: 12,
  },
  teamHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  teamNumber: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: C.elevated,
    alignItems: "center",
    justifyContent: "center",
  },
  teamNumberText: {
    color: C.softGold,
    fontSize: 12,
    fontWeight: "700",
  },
  teamNameInput: {
    flex: 1,
    color: C.text,
    fontSize: 14,
    fontWeight: "700",
    paddingVertical: 5,
  },
  teamDivider: {
    height: 1,
    backgroundColor: C.border,
    marginVertical: 13,
  },
  memberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 7,
  },
  memberAvatar: {
    width: 29,
    height: 29,
    borderRadius: 9,
    backgroundColor: C.elevated,
    alignItems: "center",
    justifyContent: "center",
  },
  memberAvatarText: {
    color: C.softGold,
    fontSize: 11,
    fontWeight: "700",
  },
  memberName: {
    flex: 1,
    color: C.text,
    fontSize: 12,
  },
  emptyTeamText: {
    color: C.muted,
    fontSize: 11,
    paddingVertical: 8,
  },
  addMemberButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingTop: 12,
    marginTop: 5,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  addMemberText: {
    color: C.softGold,
    fontSize: 10,
    fontWeight: "600",
  },
  memberInputContainer: {
    marginTop: 8,
  },
  memberInputLabel: {
    color: C.secondaryText,
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 10,
  },
  bottomContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: C.secondary,
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingHorizontal: 22,
    paddingTop: 15,
    paddingBottom: 16,
  },
  bottomInfo: {
    marginBottom: 12,
  },
  bottomLabel: {
    color: C.muted,
    fontSize: 10,
  },
  bottomValue: {
    color: C.text,
    fontSize: 13,
    fontWeight: "600",
    marginTop: 4,
  },
  startButton: {
    height: 52,
    borderRadius: 13,
    backgroundColor: C.emerald,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  startButtonText: {
    color: C.text,
    fontSize: 14,
    fontWeight: "700",
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
});
