import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Button from "./Button";
import { C } from "../theme";

export default function ErrorState({ message, onRetry }) {
  return (
    <View style={styles.box}>
      <Text style={styles.title}>Ops, algo deu errado</Text>
      <Text style={styles.message}>{message}</Text>
      {onRetry && <Button title="Tentar novamente" small variant="secondary" onPress={onRetry} />}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: "#FBEDEB", borderRadius: 14, padding: 16, marginVertical: 10 },
  title: { color: C.red, fontWeight: "800", marginBottom: 4 },
  message: { color: C.ink, fontSize: 13, lineHeight: 19, marginBottom: 6 },
});
