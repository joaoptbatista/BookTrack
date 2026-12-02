import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { C } from "../theme";

export default function Chips({ options, value, onChange, scroll = false }) {
  const items = options.map((o) => (
    <TouchableOpacity key={o} onPress={() => onChange(o)} style={[styles.chip, value === o && styles.active]}>
      <Text style={{ color: value === o ? "#fff" : C.ink }}>{o}</Text>
    </TouchableOpacity>
  ));
  if (scroll) return <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>{items}</ScrollView>;
  return <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: 12 }}>{items}</View>;
}

const styles = StyleSheet.create({
  chip: { paddingHorizontal: 13, paddingVertical: 9, borderRadius: 20, backgroundColor: "#fff", marginRight: 7, marginBottom: 7 },
  active: { backgroundColor: C.green },
});
