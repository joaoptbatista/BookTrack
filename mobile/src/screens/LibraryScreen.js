import React, { useCallback, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { api } from "../api";
import BookCard from "../components/BookCard";
import Button from "../components/Button";
import Chips from "../components/Chips";
import ErrorState from "../components/ErrorState";
import Field from "../components/Field";
import Heading from "../components/Heading";
import Loading from "../components/Loading";
import { listContent } from "../components/Page";
import { C, STATUS } from "../theme";

export default function LibraryScreen({ navigation }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Todos");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Pesquisa e filtro são feitos no BACKEND: GET /books?q=...&status=...
  const load = useCallback(async (isActive = () => true) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append("q", search.trim());
      if (filter !== "Todos") params.append("status", filter);
      const data = await api.get(`/books?${params.toString()}`);
      if (isActive()) { setItems(data); setError(null); }
    } catch (e) {
      if (isActive()) setError(e.message);
    } finally {
      if (isActive()) setLoading(false);
    }
  }, [search, filter]);

  // Recarrega ao focar a aba/voltar de outra tela e ao digitar (com debounce)
  useFocusEffect(
    useCallback(() => {
      let active = true;
      const timer = setTimeout(() => load(() => active), search ? 350 : 0);
      return () => { active = false; clearTimeout(timer); };
    }, [load, search])
  );

  const header = (
    <View>
      <Heading title="Minha biblioteca" subtitle="Organize seus livros e acompanhe seu progresso." />
      <Field label="Pesquisar na biblioteca" value={search} onChangeText={setSearch} placeholder="Título ou autor" />
      <Chips scroll options={["Todos", ...STATUS]} value={filter} onChange={setFilter} />
      <Button title="+ Novo livro" onPress={() => navigation.navigate("LivroForm")} />
      {error && <ErrorState message={error} onRetry={() => load()} />}
    </View>
  );

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={listContent}
      keyboardShouldPersistTaps="handled"
      data={items}
      keyExtractor={(item) => String(item.id)}
      ListHeaderComponent={header}
      renderItem={({ item }) => <BookCard book={item} onPress={() => navigation.navigate("Detalhes", { id: item.id })} />}
      ListEmptyComponent={loading ? <Loading /> : !error ? <Text style={styles.empty}>Nenhum livro encontrado.</Text> : null}
    />
  );
}

const styles = StyleSheet.create({ empty: { color: C.muted, textAlign: "center", padding: 24 } });
