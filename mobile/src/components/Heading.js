import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { C } from "../theme";

export default function Heading({ title, subtitle }) {
  return (
    <View style={{ marginBottom: 20 }}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 29, fontWeight: "800", color: C.ink, letterSpacing: -0.6 },
  subtitle: { fontSize: 14, color: C.muted, marginTop: 6, lineHeight: 21 },
});
