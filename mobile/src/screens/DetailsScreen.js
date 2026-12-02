import React, { useCallback, useState } from "react";
import { Alert, FlatList, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { api } from "../api";
import { useApp } from "../context/AppContext";
import Button from "../components/Button";
import ErrorState from "../components/ErrorState";
import Heading from "../components/Heading";
import Loading from "../components/Loading";
import ProgressBar from "../components/ProgressBar";
import { listContent } from "../components/Page";
import { C } from "../theme";
import { confirmDelete, formatDate } from "../utils";

// Detalhes do livro: recebe { id } por parâmetro, mostra progresso, anotações e sessões do livro
export default function DetailsScreen({ route, navigation }) {
  const { refresh } = useApp();
  const { id } = route.params;
  const [book, setBook] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [b, s] = await Promise.all([api.get(`/books/${id}`), api.get(`/sessions?book_id=${id}`)]);
      setBook(b); setSessions(s); setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  function remove() {
    confirmDelete("Excluir livro", "Tem certeza? As sessões de leitura vinculadas também serão removidas.", async () => {
      try { await api.del(`/books/${book.id}`); await refresh(); navigation.goBack(); }
      catch (e) { Alert.alert("Erro", e.message); }
    });
  }

  if (loading && !book) return <Loading />;
  if (error && !book) return <View style={{ padding: 20 }}><ErrorState message={error} onRetry={load} /></View>;
  if (!book) return null;

  const pct = book.total_pages ? Math.round((book.current_page / book.total_pages) * 100) : 0;

  const header = (
    <View>
      <Heading title={book.title} subtitle={book.author} />
      <View style={styles.hero}>
        <Text style={{ fontSize: 52 }}>📚</Text>
        <Text style={styles.status}>{book.status}</Text>
        <Text style={styles.big}>{pct}%</Text>
        <Text style={styles.muted}>do livro concluído</Text>
        <View style={{ alignSelf: "stretch" }}><ProgressBar percent={pct} /></View>
        <Text style={styles.muted}>{book.current_page} de {book.total_pages} páginas</Text>
      </View>
      <Text style={styles.section}>Anotações</Text>
      <Text style={styles.body}>{book.notes || "Nenhuma anotação adicionada."}</Text>
      <Button title="Registrar leitura deste livro" onPress={() => navigation.navigate("SessaoForm", { bookId: book.id })} />
      <Button title="Editar livro" variant="secondary" onPress={() => navigation.navigate("LivroForm", { book })} />
      <Button title="Excluir livro" variant="danger" onPress={remove} />
      <Text style={styles.section}>Sessões de leitura</Text>
    </View>
  );

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={listContent}
      data={sessions}
      keyExtractor={(item) => String(item.id)}
      ListHeaderComponent={header}
      renderItem={({ item }) => (
        <View style={styles.sessionCard}>
          <Text style={styles.sessionTitle}>{formatDate(item.session_date)}</Text>
          <Text style={styles.muted}>{item.pages_read} páginas · {item.minutes} min</Text>
        </View>
      )}
      ListEmptyComponent={<Text style={styles.empty}>Nenhuma sessão registrada para este livro.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: "#fff", borderRadius: 20, padding: 25, alignItems: "center", marginBottom: 20 },
  status: { color: C.green, fontWeight: "700", fontSize: 11, marginTop: 5 },
  big: { fontSize: 27, fontWeight: "800", color: C.green },
  muted: { color: C.muted, fontSize: 12, marginTop: 3 },
  section: { fontSize: 18, fontWeight: "800", color: C.ink, marginTop: 16, marginBottom: 10 },
  body: { fontSize: 14, color: C.muted, lineHeight: 22, marginBottom: 14 },
  sessionCard: { backgroundColor: "#fff", borderRadius: 13, padding: 13, marginBottom: 8 },
  sessionTitle: { fontWeight: "800", color: C.ink },
  empty: { color: C.muted, textAlign: "center", padding: 16 },
});
