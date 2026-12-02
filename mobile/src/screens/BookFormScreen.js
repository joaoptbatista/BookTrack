import React, { useState } from "react";
import { Alert, Text } from "react-native";
import { api } from "../api";
import { useApp } from "../context/AppContext";
import Button from "../components/Button";
import Chips from "../components/Chips";
import Field from "../components/Field";
import Heading from "../components/Heading";
import Page from "../components/Page";
import { C, STATUS } from "../theme";
import { isNonNegativeInt } from "../utils";

// Cadastro (POST) e edição (PUT) de livros — recebe o livro por parâmetro de navegação
export default function BookFormScreen({ route, navigation }) {
  const { refresh } = useApp();
  const book = route.params?.book;
  const [title, setTitle] = useState(book?.title || "");
  const [author, setAuthor] = useState(book?.author || "");
  const [status, setStatus] = useState(book?.status || "Quero ler");
  const [total, setTotal] = useState(book ? String(book.total_pages) : "");
  const [current, setCurrent] = useState(book ? String(book.current_page) : "");
  const [notes, setNotes] = useState(book?.notes || "");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function validate() {
    const e = {};
    if (!title.trim()) e.title = "Informe o título.";
    if (!author.trim()) e.author = "Informe o autor.";
    if (total.trim() && !isNonNegativeInt(total)) e.total = "Use apenas números inteiros.";
    if (current.trim() && !isNonNegativeInt(current)) e.current = "Use apenas números inteiros.";
    if (!e.total && !e.current && Number(current || 0) > Number(total || 0)) e.current = "A página atual não pode ser maior que o total.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function save() {
    if (!validate()) return;
    setSaving(true);
    const body = { title: title.trim(), author: author.trim(), status, total_pages: Number(total) || 0, current_page: Number(current) || 0, notes };
    try {
      if (book) await api.put(`/books/${book.id}`, body);
      else await api.post("/books", body);
      await refresh();
      Alert.alert("Sucesso", book ? "Livro atualizado." : "Livro cadastrado.");
      navigation.goBack();
    } catch (e) {
      Alert.alert("Não foi possível salvar", e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Page>
      <Heading title={book ? "Editar livro" : "Novo livro"} subtitle="Preencha os dados da sua biblioteca." />
      <Field label="Título" value={title} onChangeText={setTitle} error={errors.title} />
      <Field label="Autor" value={author} onChangeText={setAuthor} error={errors.author} />
      <Text style={{ fontSize: 12, fontWeight: "700", color: C.ink, marginBottom: 6 }}>Status</Text>
      <Chips options={STATUS} value={status} onChange={setStatus} />
      <Field label="Total de páginas" value={total} onChangeText={setTotal} keyboardType="numeric" error={errors.total} />
      <Field label="Página atual" value={current} onChangeText={setCurrent} keyboardType="numeric" error={errors.current} />
      <Field label="Anotações" value={notes} onChangeText={setNotes} multiline />
      <Button title="Salvar livro" onPress={save} loading={saving} />
    </Page>
  );
}
