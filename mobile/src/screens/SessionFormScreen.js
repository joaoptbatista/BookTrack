import React, { useCallback, useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { api } from "../api";
import { useApp } from "../context/AppContext";
import Button from "../components/Button";
import Field from "../components/Field";
import Heading from "../components/Heading";
import Page from "../components/Page";
import { C } from "../theme";
import { isNonNegativeInt, isPositiveInt, isValidDate, today } from "../utils";

// Cadastro (POST) e edição (PUT) de sessões de leitura
export default function SessionFormScreen({ route, navigation }) {
  const { books, refresh } = useApp();
  const session = route.params?.session;
  const [bookId, setBookId] = useState(session ? session.book_id : route.params?.bookId ?? null);
  const [pages, setPages] = useState(session ? String(session.pages_read) : "");
  const [minutes, setMinutes] = useState(session ? String(session.minutes) : "");
  const [date, setDate] = useState(session?.session_date || today());
  const [notes, setNotes] = useState(session?.notes || "");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  function validate() {
    const e = {};
    if (!bookId) e.book = "Escolha um livro.";
    if (!isPositiveInt(pages)) e.pages = "Informe um número inteiro maior que zero.";
    if (minutes.trim() && !isNonNegativeInt(minutes)) e.minutes = "Informe apenas números inteiros.";
    if (!isValidDate(date)) e.date = "Use o formato AAAA-MM-DD com uma data válida.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function save() {
    if (!validate()) return;
    setSaving(true);
    const body = { book_id: Number(bookId), pages_read: Number(pages), minutes: Number(minutes) || 0, session_date: date, notes };
    try {
      if (session) await api.put(`/sessions/${session.id}`, body);
      else await api.post("/sessions", body);
      await refresh();
      Alert.alert("Salvo", session ? "Sessão atualizada." : "Sessão registrada.");
      navigation.goBack();
    } catch (e) {
      Alert.alert("Não foi possível salvar", e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Page>
      <Heading title={session ? "Editar sessão" : "Nova sessão"} subtitle="O progresso do livro é atualizado automaticamente." />
      <Text style={styles.label}>Livro</Text>
      {session ? (
        <Text style={styles.fixedBook}>{session.book_title}</Text>
      ) : books.length === 0 ? (
        <Text style={styles.hint}>Cadastre um livro antes de registrar uma leitura.</Text>
      ) : (
        <View style={{ marginBottom: 6 }}>
          {books.map((b) => (
            <TouchableOpacity key={b.id} onPress={() => setBookId(b.id)} style={[styles.row, bookId === b.id && styles.rowActive]}>
              <Text style={{ color: C.ink }}>{bookId === b.id ? "✓ " : ""}{b.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
      {!!errors.book && <Text style={styles.error}>{errors.book}</Text>}
      <View style={{ height: 10 }} />
      <Field label="Páginas lidas" value={pages} onChangeText={setPages} keyboardType="numeric" error={errors.pages} />
      <Field label="Minutos de leitura" value={minutes} onChangeText={setMinutes} keyboardType="numeric" error={errors.minutes} />
      <Field label="Data (AAAA-MM-DD)" value={date} onChangeText={setDate} error={errors.date} />
      <Field label="Observações" value={notes} onChangeText={setNotes} multiline />
      <Button title="Salvar sessão" onPress={save} loading={saving} />
    </Page>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 12, fontWeight: "700", color: C.ink, marginBottom: 6 },
  fixedBook: { fontSize: 15, fontWeight: "800", color: C.green, marginBottom: 6 },
  hint: { color: C.muted, marginBottom: 6 },
  row: { padding: 10, borderRadius: 9, backgroundColor: "#fff", marginBottom: 5 },
  rowActive: { backgroundColor: C.light, borderWidth: 1, borderColor: C.green },
  error: { color: C.red, fontSize: 12 },
});
