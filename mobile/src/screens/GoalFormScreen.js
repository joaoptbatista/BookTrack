import React, { useState } from "react";
import { Alert } from "react-native";
import { api } from "../api";
import Button from "../components/Button";
import Field from "../components/Field";
import Heading from "../components/Heading";
import Page from "../components/Page";
import { isNonNegativeInt, isPositiveInt } from "../utils";

// Cadastro (POST) e edição (PUT) de metas
export default function GoalFormScreen({ route, navigation }) {
  const goal = route.params?.goal;
  const [title, setTitle] = useState(goal?.title || "");
  const [target, setTarget] = useState(goal ? String(goal.target_books) : "");
  const [completed, setCompleted] = useState(goal ? String(goal.completed_books) : "0");
  const [year, setYear] = useState(goal ? String(goal.year) : String(new Date().getFullYear()));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function validate() {
    const e = {};
    if (!title.trim()) e.title = "Informe o título da meta.";
    if (!isPositiveInt(target)) e.target = "Informe um número inteiro maior que zero.";
    if (!isNonNegativeInt(completed)) e.completed = "Use apenas números inteiros.";
    if (!/^\d{4}$/.test(year.trim()) || Number(year) < 2000 || Number(year) > 2100) e.year = "Informe um ano válido (ex.: 2026).";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function save() {
    if (!validate()) return;
    setSaving(true);
    const body = { title: title.trim(), target_books: Number(target), completed_books: Number(completed), year: Number(year) };
    try {
      if (goal) await api.put(`/goals/${goal.id}`, body);
      else await api.post("/goals", body);
      Alert.alert("Sucesso", goal ? "Meta atualizada." : "Meta criada.");
      navigation.goBack();
    } catch (e) {
      Alert.alert("Não foi possível salvar", e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Page>
      <Heading title={goal ? "Editar meta" : "Nova meta"} subtitle="Ex.: Ler 12 livros no ano." />
      <Field label="Título da meta" value={title} onChangeText={setTitle} error={errors.title} />
      <Field label="Quantidade de livros" value={target} onChangeText={setTarget} keyboardType="numeric" error={errors.target} />
      <Field label="Livros já concluídos" value={completed} onChangeText={setCompleted} keyboardType="numeric" error={errors.completed} />
      <Field label="Ano" value={year} onChangeText={setYear} keyboardType="numeric" error={errors.year} />
      <Button title="Salvar meta" onPress={save} loading={saving} />
    </Page>
  );
}
