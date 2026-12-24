import React from "react";
import { Modal, View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type ConfirmModalProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText?: string;
  icon: keyof typeof Ionicons.glyphMap;
  danger?: boolean;
  showCancel?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

const C = {
  background: "#101A17",
  surface: "#203129",
  elevated: "#2A3B32",
  emerald: "#477A5C",
  gold: "#C6A45C",
  softGold: "#E0C786",
  text: "#F2F1E9",
  secondary: "#AAB7AC",
  border: "#35483D",
  error: "#D4776B",
};

export default function ConfirmModal({
  visible,
  title,
  message,
  confirmText,
  cancelText = "Kembali",
  icon,
  danger = false,
  showCancel = true,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const accent = danger ? C.error : C.softGold;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View
            style={[styles.iconContainer, danger && styles.dangerIconContainer]}
          >
            <Ionicons name={icon} size={27} color={accent} />
          </View>

          <Text style={styles.title}>{title}</Text>

          <Text style={styles.message}>{message}</Text>

          <View style={styles.actions}>
            {showCancel && (
              <Pressable
                onPress={onCancel}
                style={({ pressed }) => [
                  styles.cancelButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.cancelText}>{cancelText}</Text>
              </Pressable>
            )}

            <Pressable
              onPress={onConfirm}
              style={({ pressed }) => [
                styles.confirmButton,
                !showCancel && styles.confirmButtonFull,
                danger && styles.dangerButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.confirmText}>{confirmText}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.72)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modal: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: C.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: C.border,
    padding: 24,
    alignItems: "center",
  },
  iconContainer: {
    width: 62,
    height: 62,
    borderRadius: 21,
    backgroundColor: C.elevated,
    borderWidth: 1,
    borderColor: C.gold,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  dangerIconContainer: {
    backgroundColor: "#382220",
    borderColor: "#75433D",
  },
  title: {
    color: C.text,
    fontSize: 19,
    fontWeight: "800",
    textAlign: "center",
  },
  message: {
    color: C.secondary,
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 10,
    marginBottom: 25,
  },
  actions: {
    flexDirection: "row",
    width: "100%",
    gap: 10,
  },
  cancelButton: {
    flex: 1,
    height: 47,
    borderRadius: 12,
    backgroundColor: C.elevated,
    borderWidth: 1,
    borderColor: C.border,
    justifyContent: "center",
    alignItems: "center",
  },
  confirmButton: {
    flex: 1,
    height: 47,
    borderRadius: 12,
    backgroundColor: C.emerald,
    justifyContent: "center",
    alignItems: "center",
  },
  confirmButtonFull: {
    flex: 1,
  },
  dangerButton: {
    backgroundColor: "#A84F47",
  },
  cancelText: {
    color: C.secondary,
    fontSize: 13,
    fontWeight: "700",
  },
  confirmText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.75,
  },
});
