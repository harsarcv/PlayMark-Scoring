import { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  Easing,
  StatusBar,
} from "react-native";
import { useRouter } from "expo-router";
import { Colors, Typography, Spacing, Radius } from "../theme";

export default function SplashScreen() {
  const router = useRouter();

  const logoScale = useRef(new Animated.Value(0.75)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const contentTranslate = useRef(new Animated.Value(18)).current;
  const glowScale = useRef(new Animated.Value(0.9)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 6,
        tension: 45,
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 650,
        delay: 250,
        useNativeDriver: true,
      }),
      Animated.timing(contentTranslate, {
        toValue: 0,
        duration: 650,
        delay: 250,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glowScale, {
          toValue: 1.08,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(glowScale, {
          toValue: 0.9,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  const handlePressIn = () => {
    Animated.spring(buttonScale, {
      toValue: 0.96,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(buttonScale, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();
  };

  const handleStart = () => {
    router.push("/home" as any);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Background Decoration */}
      <View style={styles.backgroundCircle} />
      <View style={styles.topAccent} />
      <View style={styles.bottomAccent} />

      {/* Main Content */}
      <View style={styles.content}>
        {/* Animated Logo */}
        <View style={styles.logoWrapper}>
          <Animated.View
            style={[styles.logoGlow, { transform: [{ scale: glowScale }] }]}
          />

          <Animated.View
            style={[
              styles.logoContainer,
              {
                opacity: logoOpacity,
                transform: [{ scale: logoScale }],
              },
            ]}
          >
            <Text style={styles.logoLetter}>P</Text>

            <View style={styles.logoDot} />
          </Animated.View>
        </View>

        {/* Brand */}
        <Animated.View
          style={{
            opacity: contentOpacity,
            transform: [{ translateY: contentTranslate }],
            alignItems: "center",
          }}
        >
          <Text style={styles.brand}>PLAYMARK</Text>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <View style={styles.dividerDot} />
            <View style={styles.dividerLine} />
          </View>

          <Text style={styles.tagline}>Every Game. Every Point.</Text>
        </Animated.View>
      </View>

      {/* Bottom Action */}
      <Animated.View
        style={[
          styles.footer,
          {
            opacity: contentOpacity,
            transform: [{ translateY: contentTranslate }],
          },
        ]}
      >
        <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
          <Pressable
            style={styles.button}
            onPress={handleStart}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
          >
            <Text style={styles.buttonText}>Masuk ke Beranda</Text>
          </Pressable>
        </Animated.View>

        <Text style={styles.footerText}>SIAPKAN PERTANDINGANMU</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
    paddingTop: 80,
    paddingBottom: 42,
    overflow: "hidden",
  },

  backgroundCircle: {
    position: "absolute",
    width: 340,
    height: 340,
    borderRadius: 170,
    borderWidth: 1,
    borderColor: Colors.border,
    opacity: 0.35,
    top: "24%",
    alignSelf: "center",
  },

  topAccent: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: Colors.emerald.dark,
    opacity: 0.12,
    top: -90,
    right: -70,
  },

  bottomAccent: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: Colors.gold.primary,
    opacity: 0.045,
    bottom: -130,
    left: -100,
  },

  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },

  logoWrapper: {
    width: 150,
    height: 150,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 32,
  },

  logoGlow: {
    position: "absolute",
    width: 142,
    height: 142,
    borderRadius: 44,
    backgroundColor: Colors.emerald.primary,
    opacity: 0.12,
  },

  logoContainer: {
    width: 112,
    height: 112,
    borderRadius: 32,
    backgroundColor: Colors.background.card,
    borderWidth: 1,
    borderColor: Colors.gold.primary,
    justifyContent: "center",
    alignItems: "center",
  },

  logoLetter: {
    fontFamily: Typography.fontFamily.extraBold,
    fontSize: 66,
    color: Colors.emerald.light,
    lineHeight: 78,
  },

  logoDot: {
    position: "absolute",
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: Colors.gold.primary,
    top: 27,
    right: 28,
  },

  brand: {
    fontFamily: Typography.fontFamily.extraBold,
    fontSize: 34,
    letterSpacing: 2,
    color: Colors.text.primary,
  },

  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: 16,
  },

  dividerLine: {
    width: 32,
    height: 1,
    backgroundColor: Colors.gold.primary,
    opacity: 0.7,
  },

  dividerDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.gold.primary,
  },

  tagline: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    letterSpacing: 0.6,
  },

  footer: {
    width: "100%",
    gap: 22,
    alignItems: "center",
  },

  button: {
    width: "100%",
    minHeight: 56,
    backgroundColor: Colors.emerald.primary,
    borderRadius: Radius.md,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 14,
    borderWidth: 1,
    borderColor: Colors.emerald.light,
  },

  buttonText: {
    color: Colors.text.primary,
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.fontSize.md,
    textAlign: "center",
    flex: 1,
    textAlignVertical: "center",
  },

  arrow: {
    color: Colors.gold.light,
    fontSize: 24,
    fontWeight: "600",
  },

  footerText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: 10,
    letterSpacing: 2,
    color: Colors.text.muted,
  },
});
