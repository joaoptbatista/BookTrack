import React from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity } from "react-native";
import { C } from "../theme";

export default function Button({ title, onPress, variant = "primary", small = false, disabled = false, loading = false }) {
  const textColor = variant === "secondary" ? C.green : "#fff";
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[styles.button, variant === "secondary" && styles.secondary, variant === "danger" && styles.danger,
        small && { paddingVertical: 9 }, (disabled || loading) && { opacity: 0.6 }]}
    >
      {loading ? <ActivityIndicator color={textColor} /> : <Text style={[styles.text, { color: textColor }]}>{title}</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: { backgroundColor: C.green, borderRadius: 13, padding: 14, alignItems: "center", marginVertical: 5 },
  secondary: { backgroundColor: C.light },
  danger: { backgroundColor: C.red },
  text: { fontWeight: "800", fontSize: 14 },
});
