"use client"

import { type ChangeEvent, useEffect, useState } from "react";

async function fetchWords(query: string, signal?: AbortSignal) {
  const trimmed = query.trim();
  const url = trimmed
    ? `/api/words?q=${encodeURIComponent(trimmed)}`
    : "/api/words";

  const response = await fetch(url, {
    cache: "no-store",
    signal,
  });

  if (!response.ok) {
    throw new Error("Failed to fetch words");
  }

  return response.json() as Promise<{ words: string[] }>;
}

export default function Home() {
  const [searchInput, setSearchInput] = useState("");
  const [words, setWords] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchInput(value);
  };

  useEffect(() => {
    const trimmed = searchInput.trim();

    if (trimmed.length <= 2) {
      setWords([]);
      setOpen(false);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      setLoading(true);
      setOpen(true);
      try {
        const { words } = await fetchWords(trimmed, controller.signal);
        setWords(words);
      } catch (error) {
        if ((error as Error).name === "AbortError") return;
        console.error(error);
        setWords([]);
        setOpen(false);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 250);

    return () => {
      controller.abort();
      clearTimeout(timeout);
    };
  }, [searchInput]);

  const handleClick = (selectedWord: string) => {
    console.log(selectedWord)
    setSearchInput(selectedWord);
    setOpen(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans text-black dark:bg-black dark:text-white">
      <main className="flex w-full max-w-3xl flex-col gap-10 rounded-2xl bg-white p-10 shadow-xl shadow-zinc-200/60 ring-1 ring-zinc-100 dark:bg-zinc-900 dark:shadow-none dark:ring-white/10">
        <header className="flex flex-col gap-2">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
            Simple Fetch Demo
          </p>
      
        </header>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="relative sm:col-span-2">
            <input
              onChange={handleChange}
              value={searchInput}
              placeholder="Search words..."
              className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-lg text-zinc-900 shadow-sm outline-none ring-2 ring-transparent transition focus:border-zinc-300 focus:ring-blue-500/30 dark:border-white/10 dark:bg-zinc-900 dark:text-white dark:focus:border-white/20"
            />
            {(open || loading) && (
              <div className="absolute z-10 mt-2 w-full overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg dark:border-white/10 dark:bg-zinc-800">
                {loading && (
                  <div className="px-4 py-3 text-sm text-zinc-500 dark:text-zinc-300">
                    Searching...
                  </div>
                )}
                {!loading &&
                  words.map((word) => (
                    <button
                      type="button"
                      key={word}
                      onClick={() => handleClick(word)}
                      className="flex w-full items-center justify-between px-4 py-3 text-left text-base text-zinc-800 transition hover:bg-zinc-50 dark:text-zinc-50 dark:hover:bg-white/5"
                    >
                      {word}
                    </button>
                  ))}
                {!loading && words.length == 0 && (
                  <div className="px-4 py-3 text-sm text-zinc-500 dark:text-zinc-300">
                    No matches
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

    </div>
  );
}
