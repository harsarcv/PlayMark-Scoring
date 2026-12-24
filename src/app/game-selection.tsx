import { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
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
  text: "#F2F1E9",
  secondaryText: "#AAB7AC",
  muted: "#78887D",
  border: "#35483D",
};

const games = [
  {
    name: "Biliar",
    icon: "🎱",
    category: "Olahraga",
    types: ["8 Bola", "9 Bola", "10 Bola", "Straight Pool"],
  },
  {
    name: "Bulu Tangkis",
    icon: "🏸",
    category: "Olahraga",
    types: ["Tunggal", "Ganda"],
  },
  {
    name: "Tenis Meja",
    icon: "🏓",
    category: "Olahraga",
    types: ["Tunggal", "Ganda"],
  },
  {
    name: "Dart",
    icon: "🎯",
    category: "Permainan",
    types: ["501", "301", "Kustom"],
  },
  {
    name: "Bola Voli",
    icon: "🏐",
    category: "Olahraga",
    types: ["Indoor", "Pantai"],
  },
  {
    name: "Bola Basket",
    icon: "🏀",
    category: "Olahraga",
    types: ["3x3", "5x5"],
  },
  {
    name: "Futsal",
    icon: "⚽",
    category: "Olahraga",
    types: ["Standar", "Kustom"],
  },
  {
    name: "Bowling",
    icon: "🎳",
    category: "Permainan",
    types: ["Standar", "Kustom"],
  },
  {
    name: "Permainan Lain",
    icon: "🎮",
    category: "Lainnya",
    types: ["Kustom"],
  },
];

const categories = ["Semua", "Olahraga", "Permainan", "Lainnya"];

export default function GameSelectionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Semua");
  const [selectedGame, setSelectedGame] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<string | null>(null);

  const filteredGames = useMemo(() => {
    return games.filter((game) => {
      const matchesSearch = game.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        category === "Semua" || game.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [search, category]);

  const currentGame = games.find((game) => game.name === selectedGame);

  const handleSelectGame = (name: string) => {
    setSelectedGame(name);
    setSelectedType(null);
  };

  const handleContinue = () => {
    if (!selectedGame || !selectedType) return;

    router.push({
      pathname: "/match-setup" as any,
      params: {
        game: selectedGame,
        type: selectedType,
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

        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Pilih Permainan</Text>
          <Text style={styles.headerSubtitle}>
            Tentukan permainan yang ingin kamu catat
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* SEARCH */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={19} color={C.muted} />

          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Cari permainan..."
            placeholderTextColor={C.muted}
            style={styles.searchInput}
          />

          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Ionicons name="close-circle" size={19} color={C.muted} />
            </Pressable>
          )}
        </View>

        {/* CATEGORY */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
        >
          {categories.map((item) => {
            const active = category === item;

            return (
              <Pressable
                key={item}
                onPress={() => setCategory(item)}
                style={[
                  styles.categoryButton,
                  active && styles.categoryButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    active && styles.categoryTextActive,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* GAME LIST */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Daftar Permainan</Text>
            <Text style={styles.sectionSubtitle}>
              {filteredGames.length} permainan tersedia
            </Text>
          </View>
        </View>

        <View style={styles.gameList}>
          {filteredGames.map((game) => {
            const active = selectedGame === game.name;

            return (
              <Pressable
                key={game.name}
                onPress={() => handleSelectGame(game.name)}
                style={[styles.gameCard, active && styles.gameCardActive]}
              >
                <View style={styles.gameMain}>
                  <View style={styles.gameIcon}>
                    <Text style={styles.gameEmoji}>{game.icon}</Text>
                  </View>

                  <View style={styles.gameInfo}>
                    <Text style={styles.gameName}>{game.name}</Text>
                    <Text style={styles.gameCategory}>{game.category}</Text>
                  </View>

                  <Ionicons
                    name={active ? "chevron-up" : "chevron-forward"}
                    size={19}
                    color={active ? C.softGold : C.muted}
                  />
                </View>

                {active && (
                  <View style={styles.typeSection}>
                    <View style={styles.typeDivider} />

                    <Text style={styles.typeTitle}>Pilih jenis permainan</Text>

                    <View style={styles.typeList}>
                      {game.types.map((type) => {
                        const typeActive = selectedType === type;

                        return (
                          <Pressable
                            key={type}
                            onPress={() => setSelectedType(type)}
                            style={[
                              styles.typeButton,
                              typeActive && styles.typeButtonActive,
                            ]}
                          >
                            <Text
                              style={[
                                styles.typeText,
                                typeActive && styles.typeTextActive,
                              ]}
                            >
                              {type}
                            </Text>

                            {typeActive && (
                              <Ionicons
                                name="checkmark-circle"
                                size={16}
                                color={C.softGold}
                              />
                            )}
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                )}
              </Pressable>
            );
          })}

          {filteredGames.length === 0 && (
            <View style={styles.noResult}>
              <Ionicons name="search-outline" size={30} color={C.muted} />
              <Text style={styles.noResultTitle}>
                Permainan tidak ditemukan
              </Text>
              <Text style={styles.noResultDescription}>
                Coba gunakan kata pencarian lainnya.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* BOTTOM ACTION */}
      <View
        style={[styles.bottomContainer, { paddingBottom: insets.bottom + 16 }]}
      >
        <View style={styles.selectionInfo}>
          <View style={styles.selectionTextContainer}>
            <Text style={styles.selectionLabel}>Permainan dipilih</Text>
            <Text style={styles.selectionValue}>
              {selectedGame
                ? `${selectedGame}${selectedType ? ` · ${selectedType}` : ""}`
                : "Belum ada pilihan"}
            </Text>
          </View>

          <Ionicons
            name="game-controller-outline"
            size={22}
            color={C.softGold}
          />
        </View>

        <Pressable
          disabled={!selectedGame || !selectedType}
          onPress={handleContinue}
          style={({ pressed }) => [
            styles.continueButton,
            (!selectedGame || !selectedType) && styles.continueDisabled,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={styles.continueText}>Lanjutkan</Text>
          <Ionicons name="arrow-forward" size={19} color={C.text} />
        </Pressable>
      </View>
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
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 20,
    gap: 15,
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
  headerText: {
    flex: 1,
  },
  headerTitle: {
    color: C.text,
    fontSize: 20,
    fontWeight: "700",
  },
  headerSubtitle: {
    color: C.muted,
    fontSize: 11,
    marginTop: 4,
  },
  content: {
    paddingHorizontal: 22,
    paddingBottom: 250,
  },
  searchContainer: {
    height: 50,
    backgroundColor: C.secondary,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    gap: 11,
  },
  searchInput: {
    flex: 1,
    color: C.text,
    fontSize: 13,
    paddingVertical: 0,
  },
  categoryList: {
    gap: 9,
    paddingVertical: 22,
  },
  categoryButton: {
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: C.secondary,
    borderWidth: 1,
    borderColor: C.border,
  },
  categoryButtonActive: {
    backgroundColor: C.emerald,
    borderColor: C.emerald,
  },
  categoryText: {
    color: C.secondaryText,
    fontSize: 12,
    fontWeight: "600",
  },
  categoryTextActive: {
    color: C.text,
  },
  sectionHeader: {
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
  gameList: {
    gap: 11,
  },
  gameCard: {
    backgroundColor: C.secondary,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    padding: 15,
  },
  gameCardActive: {
    backgroundColor: C.card,
    borderColor: C.gold,
  },
  gameMain: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },
  gameIcon: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: C.elevated,
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: 1,
    paddingBottom: 2,
  },
  gameEmoji: {
    fontSize: 23,
  },
  gameInfo: {
    flex: 1,
  },
  gameName: {
    color: C.text,
    fontSize: 14,
    fontWeight: "700",
  },
  gameCategory: {
    color: C.muted,
    fontSize: 11,
    marginTop: 5,
  },
  typeSection: {
    marginTop: 15,
  },
  typeDivider: {
    height: 1,
    backgroundColor: C.border,
    marginBottom: 14,
  },
  typeTitle: {
    color: C.secondaryText,
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 11,
  },
  typeList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  typeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: C.elevated,
    borderWidth: 1,
    borderColor: C.border,
  },
  typeButtonActive: {
    backgroundColor: "#2E281B",
    borderColor: C.gold,
  },
  typeText: {
    color: C.secondaryText,
    fontSize: 11,
    fontWeight: "600",
  },
  typeTextActive: {
    color: C.softGold,
  },
  noResult: {
    alignItems: "center",
    paddingVertical: 45,
    gap: 10,
  },
  noResultTitle: {
    color: C.text,
    fontSize: 14,
    fontWeight: "700",
  },
  noResultDescription: {
    color: C.muted,
    fontSize: 11,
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
  selectionInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  selectionTextContainer: {
    flex: 1,
  },
  selectionLabel: {
    color: C.muted,
    fontSize: 10,
  },
  selectionValue: {
    color: C.text,
    fontSize: 13,
    fontWeight: "600",
    marginTop: 5,
  },
  continueButton: {
    height: 52,
    borderRadius: 13,
    backgroundColor: C.emerald,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  continueDisabled: {
    backgroundColor: C.elevated,
    opacity: 0.6,
  },
  continueText: {
    color: C.text,
    fontSize: 14,
    fontWeight: "700",
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
});
