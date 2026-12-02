import React, { useCallback, useState } from "react";
import { Alert, FlatList, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { api } from "../api";
import Button from "../components/Button";
import ErrorState from "../components/ErrorState";
import Heading from "../components/Heading";
import Loading from "../components/Loading";
import { listContent } from "../components/Page";
import { C } from "../theme";
import { confirmDelete, formatDate } from "../utils";

export default function SessionsScreen({ navigation }) {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try { setSessions(await api.get("/sessions")); setError(null); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  function remove(id) {
    confirmDelete("Excluir sessão", "Deseja excluir este registro? O progresso do livro será ajustado.", async () => {
      try { await api.del(`/sessions/${id}`); load(); }
      catch (e) { Alert.alert("Erro", e.message); }
    });
  }

  const header = (
    <View>
      <Heading title="Diário de leitura" subtitle="Registre suas sessões e acompanhe o hábito." />
      <Button title="+ Registrar leitura" onPress={() => navigation.navigate("SessaoForm")} />
      {error && <ErrorState message={error} onRetry={load} />}
      <Text style={styles.section}>Histórico</Text>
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
        <View style={styles.card}>
          <Text style={styles.title}>{item.book_title}</Text>
          <Text style={styles.muted}>{formatDate(item.session_date)} · {item.pages_read} páginas · {item.minutes} min</Text>
          {!!item.notes && <Text style={styles.notes}>{item.notes}</Text>}
          <View style={{ flexDirection: "row", gap: 8, marginTop: 6 }}>
            <View style={{ flex: 1 }}><Button title="Editar" small variant="secondary" onPress={() => navigation.navigate("SessaoForm", { session: item })} /></View>
            <View style={{ flex: 1 }}><Button title="Excluir" small variant="danger" onPress={() => remove(item.id)} /></View>
          </View>
        </View>
      )}
      ListEmptyComponent={loading ? <Loading /> : !error ? <Text style={styles.empty}>Nenhuma sessão registrada ainda.</Text> : null}
    />
  );
}

const styles = StyleSheet.create({
  section: { fontSize: 18, fontWeight: "800", color: C.ink, marginTop: 14, marginBottom: 4 },
  card: { backgroundColor: "#fff", borderRadius: 15, padding: 15, marginTop: 10 },
  title: { fontSize: 15, fontWeight: "800", color: C.ink },
  muted: { color: C.muted, fontSize: 12, marginTop: 3 },
  notes: { color: C.ink, fontSize: 13, marginTop: 6 },
  empty: { color: C.muted, textAlign: "center", padding: 24 },
});
