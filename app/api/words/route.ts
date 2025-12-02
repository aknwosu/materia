import { NextResponse } from "next/server";
import { readFile } from "fs/promises";

const wordsFile = new URL("./words.txt", import.meta.url);
let cachedWords: string[] | null = null;

async function loadWords() {
  if (cachedWords) return cachedWords;
  const contents = await readFile(wordsFile, "utf8");
  cachedWords = contents.split(/\r?\n/).filter(Boolean);
  return cachedWords;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q")?.trim();
    const words = await loadWords();

    if (!query) {
      return NextResponse.json({ words });
    }

    const normalizedQuery = query.toLowerCase();
    const matches = words
      .filter((word) => word.toLowerCase().includes(normalizedQuery))
      .slice(0, 5);

    return NextResponse.json({ words: matches });
  } catch (error) {
    console.error("Failed to read words file", error);
    return NextResponse.json(
      { error: "Unable to load words right now." },
      { status: 500 }
    );
  }
}
