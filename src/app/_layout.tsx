import { useEffect, useState } from "react";
import { Stack } from "expo-router";
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
} from "@expo-google-fonts/inter";
import { View, ActivityIndicator, StatusBar } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { Colors } from "../theme";
import { initializeDatabase } from "../database";

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  const [databaseReady, setDatabaseReady] = useState(false);
  const [databaseError, setDatabaseError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function setupDatabase() {
      try {
        await initializeDatabase();

        if (isMounted) {
          setDatabaseReady(true);
        }
      } catch (error) {
        console.error("Gagal menginisialisasi SQLite:", error);

        if (isMounted) {
          setDatabaseError(true);
        }
      }
    }

    setupDatabase();

    return () => {
      isMounted = false;
    };
  }, []);

  if (!fontsLoaded || !databaseReady) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: Colors.background.primary,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {databaseError ? (
          <ActivityIndicator size="large" color="#D4776B" />
        ) : (
          <ActivityIndicator size="large" color={Colors.gold.primary} />
        )}
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: "#101A17" }}>
        <StatusBar barStyle="light-content" />

        <Stack
          screenOptions={{
            headerShown: false,
            animation: "none",
            contentStyle: {
              backgroundColor: "#101A17",
            },
            gestureEnabled: false,
          }}
        />
      </View>
    </SafeAreaProvider>
  );
}
