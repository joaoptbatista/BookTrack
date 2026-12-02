import React from "react";
import { ScrollView } from "react-native";
import { C } from "../theme";

// Container rolável para telas de formulário
export default function Page({ children }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

// Estilo para telas cuja raiz é uma FlatList
export const listContent = { padding: 20, paddingBottom: 40 };
