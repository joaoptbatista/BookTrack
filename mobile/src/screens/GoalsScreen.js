import React, { useCallback, useState } from "react";
import { Alert, FlatList, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { api } from "../api";
import Button from "../components/Button";
import ErrorState from "../components/ErrorState";
import Heading from "../components/Heading";
import Loading from "../components/Loading";
import ProgressBar from "../components/ProgressBar";
import { listContent } from "../components/Page";
import { C } from "../theme";
import { confirmDelete } from "../utils";

// Metas de leitura — terceira entidade do banco, com CRUD completo no app
export default function GoalsScreen({ navigation }) {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try { setGoals(await api.get("/goals")); setError(null); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  function remove(id) {
    confirmDelete("Excluir meta", "Deseja excluir esta meta?", async () => {
      try { await api.del(`/goals/${id}`); load(); }
      catch (e) { Alert.alert("Erro", e.message); }
    });
  }

  async function addOne(goal) {
    try { await api.put(`/goals/${goal.id}`, { completed_books: goal.completed_books + 1 }); load(); }
    catch (e) { Alert.alert("Erro", e.message); }
  }

  const header = (
    <View>
      <Heading title="Metas de leitura" subtitle="Defina quantos livros quer ler e acompanhe o progresso." />
      <Button title="+ Nova meta" onPress={() => navigation.navigate("MetaForm")} />
      {error && <ErrorState message={error} onRetry={load} />}
    </View>
  );

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={listContent}
      data={goals}
      keyExtractor={(item) => String(item.id)}
      ListHeaderComponent={header}
      renderItem={({ item }) => {
        const pct = Math.round((item.completed_books / item.target_books) * 100);
        return (
          <View style={styles.card}>
            <Text style={styles.title}>🎯 {item.title}</Text>
            <Text style={styles.muted}>{item.completed_books} de {item.target_books} livros · {item.year} · {pct}%</Text>
            <ProgressBar percent={pct} />
            <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
              <View style={{ flex: 1 }}><Button title="+1 livro" small onPress={() => addOne(item)} /></View>
              <View style={{ flex: 1 }}><Button title="Editar" small variant="secondary" onPress={() => navigation.navigate("MetaForm", { goal: item })} /></View>
              <View style={{ flex: 1 }}><Button title="Excluir" small variant="danger" onPress={() => remove(item.id)} /></View>
            </View>
          </View>
        );
      }}
      ListEmptyComponent={loading ? <Loading /> : !error ? <Text style={styles.empty}>Nenhuma meta cadastrada ainda.</Text> : null}
    />
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: "#fff", borderRadius: 15, padding: 15, marginTop: 10 },
  title: { fontSize: 15, fontWeight: "800", color: C.ink },
  muted: { color: C.muted, fontSize: 12, marginTop: 3 },
  empty: { color: C.muted, textAlign: "center", padding: 24 },
});
