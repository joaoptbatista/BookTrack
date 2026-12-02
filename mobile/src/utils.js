import { Alert } from "react-native";

const pad = (n) => String(n).padStart(2, "0");

// Data local (e não UTC) no formato AAAA-MM-DD
export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

export function formatDate(value) {
  if (!value) return "";
  const [y, m, d] = value.split("-");
  return `${d}/${m}/${y}`;
}

export const isPositiveInt = (v) => /^\d+$/.test(String(v).trim()) && Number(v) > 0;
export const isNonNegativeInt = (v) => /^\d+$/.test(String(v).trim());

export function confirmDelete(title, message, onConfirm) {
  Alert.alert(title, message, [
    { text: "Cancelar", style: "cancel" },
    { text: "Excluir", style: "destructive", onPress: onConfirm },
  ]);
}
