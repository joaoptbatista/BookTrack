import React from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { C } from "../theme";

export default function Loading({ text = "Carregando..." }) {
  return (
    <View style={{ padding: 30, alignItems: "center" }}>
      <ActivityIndicator color={C.green} />
      <Text style={{ color: C.muted, fontSize: 12, marginTop: 8 }}>{text}</Text>
    </View>
  );
}
