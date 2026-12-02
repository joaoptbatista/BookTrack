import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import ProgressBar from "./ProgressBar";
import { C } from "../theme";

export default function BookCard({ book, onPress }) {
  const pct = book.total_pages ? Math.min(100, Math.round((book.current_page / book.total_pages) * 100)) : 0;
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.cover}>
        {book.cover_url ? <Image source={{ uri: book.cover_url }} style={styles.coverImg} /> : <Text style={{ fontSize: 25 }}>📖</Text>}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{book.title}</Text>
        <Text style={styles.muted}>{book.author}</Text>
        <View style={styles.meta}>
          <Text style={styles.status}>{book.status}</Text>
          {book.total_pages > 0 && <Text style={styles.muted}>{book.current_page}/{book.total_pages} páginas</Text>}
        </View>
        {book.total_pages > 0 && <ProgressBar percent={pct} />}
      </View>
      <Text style={{ color: C.muted, fontSize: 20 }}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: 16, padding: 13, marginBottom: 10, flexDirection: "row", alignItems: "center", gap: 12 },
  cover: { width: 48, height: 58, borderRadius: 10, backgroundColor: C.light, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  coverImg: { width: 48, height: 58 },
  title: { fontSize: 15, fontWeight: "800", color: C.ink },
  muted: { color: C.muted, fontSize: 12, marginTop: 3 },
  meta: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 },
  status: { color: C.green, fontWeight: "700", fontSize: 11, marginTop: 5 },
});
