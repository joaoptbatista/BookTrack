import React, { useState } from "react";
import { Alert, FlatList, Image, StyleSheet, Text, View } from "react-native";
import { api, searchOpenLibrary } from "../api";
import Button from "../components/Button";
import ErrorState from "../components/ErrorState";
import Field from "../components/Field";
import Heading from "../components/Heading";
import Loading from "../components/Loading";
import { listContent } from "../components/Page";
import { C } from "../theme";

// Tela da API EXTERNA (Open Library): pesquisa livros e importa para o backend próprio.
export default function DiscoverScreen({ navigation }) {
  const [term, setTerm] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);
  const [adding, setAdding] = useState(null);

  async function search() {
    if (term.trim().length < 2) { setError("Digite pelo menos 2 caracteres para pesquisar."); return; }
    setLoading(true); setError(null);
    try {
      setResults(await searchOpenLibrary(term.trim()));
      setSearched(true);
    } catch (e) {
      setError(e.message); setResults([]);
    } finally {
      setLoading(false);
    }
  }

  async function add(item) {
    setAdding(item.key);
    try {
      await api.post("/books", {
        title: item.title,
        author: item.author_name?.[0] || "Autor desconhecido",
        total_pages: item.number_of_pages_median || 0,
        cover_url: item.cover_i ? `https://covers.openlibrary.org/b/id/${item.cover_i}-M.jpg` : "",
      });
      Alert.alert("Pronto", "Livro adicionado à sua biblioteca.");
      navigation.navigate("Biblioteca");
    } catch (e) {
      Alert.alert("Não foi possível adicionar", e.message);
    } finally {
      setAdding(null);
    }
  }

  const header = (
    <View>
      <Heading title="Descobrir livros" subtitle="Pesquise no catálogo público da Open Library." />
      <Field label="Livro ou autor" value={term} onChangeText={setTerm} placeholder="Ex.: Dom Casmurro" />
      <Button title="Pesquisar na Open Library" onPress={search} loading={loading} />
      {loading && <Loading text="Consultando catálogo externo..." />}
      {error && <ErrorState message={error} onRetry={term.trim().length >= 2 ? search : undefined} />}
    </View>
  );

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={listContent}
      keyboardShouldPersistTaps="handled"
      data={results}
      keyExtractor={(item, i) => item.key || String(i)}
      ListHeaderComponent={header}
      renderItem={({ item }) => (
        <View style={styles.card}>
          {item.cover_i ? <Image source={{ uri: `https://covers.openlibrary.org/b/id/${item.cover_i}-S.jpg` }} style={styles.cover} /> : <View style={[styles.cover, styles.noCover]}><Text>📖</Text></View>}
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.muted}>{item.author_name?.[0] || "Autor desconhecido"} · {item.first_publish_year || "Ano não informado"}</Text>
            <Button title="Adicionar à biblioteca" small variant="secondary" loading={adding === item.key} onPress={() => add(item)} />
          </View>
        </View>
      )}
      ListEmptyComponent={!loading && !error ? <Text style={styles.empty}>{searched ? "Nenhum resultado encontrado." : "Os resultados aparecerão aqui."}</Text> : null}
    />
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: "#fff", borderRadius: 15, padding: 13, marginTop: 10, flexDirection: "row", gap: 12 },
  cover: { width: 44, height: 62, borderRadius: 6 },
  noCover: { backgroundColor: C.light, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 15, fontWeight: "800", color: C.ink },
  muted: { color: C.muted, fontSize: 12, marginTop: 3 },
  empty: { color: C.muted, textAlign: "center", padding: 24 },
});
