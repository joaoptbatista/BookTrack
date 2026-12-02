import React, { createContext, useCallback, useContext, useState } from "react";
import { api } from "../api";

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

// Estado global: lista completa de livros (usada em Início e para escolher o livro no diário)
export function AppProvider({ children }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setBooks(await api.get("/books"));
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return <AppContext.Provider value={{ books, loading, error, refresh }}>{children}</AppContext.Provider>;
}
