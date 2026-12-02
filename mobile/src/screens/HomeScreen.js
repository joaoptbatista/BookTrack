import React, { useCallback, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { api } from "../api";
import { useApp } from "../context/AppContext";
import BookCard from "../components/BookCard";
import Button from "../components/Button";
import ErrorState from "../components/ErrorState";
import Heading from "../components/Heading";
import Loading from "../components/Loading";
import ProgressBar from "../components/ProgressBar";
import { listContent } from "../components/Page";
import { C } from "../theme";

export default function HomeScreen({ navigation }) {
  const { books, loading, error, refresh } = useApp();
  const [goal, setGoal] = useState(null);

  useFocusEffect(
    useCallback(() => {
      refresh();
      api.get("/goals").then((g) => setGoal(g[0] || null)).catch(() => setGoal(null));
    }, [refresh])
  );

  const reading = books.filter((b) => b.status === "Lendo");
  const done = books.filter((b) => b.status === "Concluído").length;

  const header = (
    <View>
      <Text style={styles.eyebrow}>SUA JORNADA DE LEITURA</Text>
      <Heading title="Olá, leitor(a)!" subtitle="Um pouco de leitura todos os dias faz diferença." />
      {error && <ErrorState message={error} onRetry={refresh} />}
      <View style={styles.hero}>
        <Text style={{ fontSize: 14, color: "#DDE8D9" }}>SUA BIBLIOTECA</Text>
        <Text style={styles.heroNumber}>{books.length}</Text>
        <Text style={{ color: "#fff" }}>livros cadastrados</Text>
        <View style={{ height: 14 }} />
        <Button title="+ Adicionar livro" onPress={() => navigation.navigate("LivroForm")} />
      </View>
      <View style={styles.stats}>
        <View style={styles.statCard}><Text style={styles.statNumber}>{reading.length}</Text><Text style={styles.muted}>Lendo agora</Text></View>
        <View style={styles.statCard}><Text style={styles.statNumber}>{done}</Text><Text style={styles.muted}>Concluídos</Text></View>
      </View>
      {goal && (
        <View style={styles.goalCard}>
          <Text style={styles.goalTitle}>🎯 {goal.title}</Text>
          <Text style={styles.muted}>{goal.completed_books} de {goal.target_books} livros ({goal.year})</Text>
          <ProgressBar percent={(goal.completed_books / goal.target_books) * 100} />
        </View>
      )}
      <Text style={styles.sectionTitle}>Continue de onde parou</Text>
    </View>
  );

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={listContent}
      data={reading.slice(0, 3)}
      keyExtractor={(item) => String(item.id)}
      ListHeaderComponent={header}
      renderItem={({ item }) => <BookCard book={item} onPress={() => navigation.navigate("Detalhes", { id: item.id })} />}
      ListEmptyComponent={loading ? <Loading /> : !error ? <Text style={styles.empty}>Você ainda não tem leituras em andamento.</Text> : null}
    />
  );
}

const styles = StyleSheet.create({
  eyebrow: { color: C.green, fontWeight: "800", letterSpacing: 2, fontSize: 11, marginBottom: 8 },
  hero: { backgroundColor: C.green, borderRadius: 22, padding: 22, marginBottom: 16 },
  heroNumber: { fontSize: 52, color: "#fff", fontWeight: "800" },
  stats: { flexDirection: "row", gap: 12, marginBottom: 16 },
  statCard: { backgroundColor: C.card, borderRadius: 17, padding: 18, flex: 1 },
  statNumber: { fontSize: 27, fontWeight: "800", color: C.green },
  muted: { color: C.muted, fontSize: 12, marginTop: 3 },
  goalCard: { backgroundColor: C.card, borderRadius: 17, padding: 18, marginBottom: 12 },
  goalTitle: { fontWeight: "800", color: C.ink, fontSize: 15 },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: C.ink, marginTop: 10, marginBottom: 12 },
  empty: { color: C.muted, textAlign: "center", padding: 24 },
});
