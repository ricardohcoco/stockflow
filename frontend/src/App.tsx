import { useEffect, useState } from "react";

type ApiStatus = {
  status: string;
  message: string;
};

export default function App() {
  const [message, setMessage] = useState("Conectando à API...");

  useEffect(() => {
    const controller = new AbortController();

    async function checkApi() {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/health`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Falha na resposta da API.");
        }

        const data: ApiStatus = await response.json();

        if (!controller.signal.aborted) {
          setMessage(data.message);
        }
      } catch {
        if (!controller.signal.aborted) {
          setMessage("Não foi possível conectar à API.");
        }
      }
    }

    void checkApi();

    return () => controller.abort();
  }, []);

  return (
    <main>
      <h1>StockFlow</h1>
      <p>{message}</p>
    </main>
  );
}
