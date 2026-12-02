import React from "react";
import { View } from "react-native";
import { C } from "../theme";

export default function ProgressBar({ percent }) {
  return (
    <View style={{ height: 6, backgroundColor: C.line, borderRadius: 9, marginTop: 8, overflow: "hidden" }}>
      <View style={{ height: 6, width: `${Math.max(0, Math.min(100, percent))}%`, backgroundColor: C.orange, borderRadius: 9 }} />
    </View>
  );
}
