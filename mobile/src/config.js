import Constants from "expo-constants";
import { Platform } from "react-native";

// Descobre automaticamente o IP do computador que está rodando o Expo (mesma rede Wi-Fi).
// Se precisar forçar outro endereço, crie mobile/.env com:
//   EXPO_PUBLIC_API_URL=http://192.168.0.15:3000/api
function resolveHost() {
  const hostUri = Constants.expoConfig?.hostUri || Constants.expoGoConfig?.debuggerHost;
  if (hostUri) return hostUri.split(":")[0];
  return Platform.OS === "android" ? "10.0.2.2" : "localhost";
}

export const API_URL = process.env.EXPO_PUBLIC_API_URL || `http://${resolveHost()}:3000/api`;
export const OPEN_LIBRARY_URL = "https://openlibrary.org/search.json";
export const REQUEST_TIMEOUT_MS = 10000;
