"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, RotateCw } from "lucide-react";
import { api } from "../lib/api";

export function HomeClient() {
  const router = useRouter();
  const startedRef = useRef(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const start = useCallback(async () => {
    if (startedRef.current) {
      return;
    }
    startedRef.current = true;
    setLoading(true);
    setError(null);
    try {
      const game = await api.createGame();
      router.replace(`/game/${game.id}?dev=1`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create game.");
      startedRef.current = false;
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void start();
  }, [start]);

  return (
    <main className="home-screen">
      <section className="home-hero">
        <div className="brand-mark">MD</div>
        <h1>MDebator</h1>
        <p>{loading ? "Starting a new draft..." : "Could not start the game automatically."}</p>
        {loading ? (
          <div className="launch-status">
            <LoaderCircle size={22} />
            Entering game window
          </div>
        ) : (
          <button className="primary-action" onClick={start}>
            <RotateCw size={20} />
            Retry
          </button>
        )}
        {error ? <p className="error-text">{error}</p> : null}
      </section>
    </main>
  );
}
