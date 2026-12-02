import React from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { C } from "../theme";

export default function Field({ label, value, onChangeText, placeholder, multiline = false, keyboardType = "default", error }) {
  return (
    <View style={{ marginBottom: 13 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={String(value ?? "")}
        onChangeText={onChangeText}
        placeholder={placeholder || label}
        placeholderTextColor="#A5A59B"
        keyboardType={keyboardType}
        multiline={multiline}
        style={[styles.input, multiline && { height: 90, textAlignVertical: "top" }, !!error && { borderColor: C.red }]}
      />
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 12, fontWeight: "700", color: C.ink, marginBottom: 6 },
  input: { backgroundColor: "#fff", borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 12, color: C.ink, fontSize: 14 },
  error: { color: C.red, fontSize: 12, marginTop: 4 },
});
