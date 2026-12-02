import { API_URL, OPEN_LIBRARY_URL, REQUEST_TIMEOUT_MS } from "./config";

// fetch com tempo limite e mensagens de erro amigáveis
async function fetchWithTimeout(url, options = {}, networkMessage) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (e) {
    throw new Error(networkMessage);
  } finally {
    clearTimeout(timer);
  }
}

// Requisição ao backend próprio (API REST)
async function request(path, options = {}) {
  const response = await fetchWithTimeout(
    `${API_URL}${path}`,
    { ...options, headers: { "Content-Type": "application/json", ...(options.headers || {}) } },
    "Não foi possível conectar ao servidor. Verifique se o backend está ligado e se o celular está na mesma rede."
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Não foi possível concluir a operação.");
  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: "POST", body: JSON.stringify(body) }),
  put: (path, body) => request(path, { method: "PUT", body: JSON.stringify(body) }),
  del: (path) => request(path, { method: "DELETE" }),
};

// API externa: Open Library (catálogo público de livros)
export async function searchOpenLibrary(term) {
  const fields = "key,title,author_name,first_publish_year,number_of_pages_median,cover_i";
  const url = `${OPEN_LIBRARY_URL}?q=${encodeURIComponent(term)}&limit=15&fields=${fields}`;
  const response = await fetchWithTimeout(url, {}, "Sem conexão com a Open Library. Verifique sua internet.");
  if (!response.ok) throw new Error("A Open Library não respondeu. Tente novamente em instantes.");
  const data = await response.json().catch(() => null);
  if (!data || !Array.isArray(data.docs)) throw new Error("Resposta inesperada da Open Library.");
  return data.docs;
}
