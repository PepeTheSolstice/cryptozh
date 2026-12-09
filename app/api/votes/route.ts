import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { COIN_SYMBOLS } from "../../coins";

export const dynamic = "force-dynamic";

const SUPABASE_URL =
  process.env.SUPABASE_URL || "https://axwchrqcljvneqhbnqvi.supabase.co";

function getSupabase() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) {
    throw new Error("SUPABASE_SECRET_KEY is not configured");
  }
  return createClient(SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function countVotes() {
  const supabase = getSupabase();
  const results = await Promise.all(
    COIN_SYMBOLS.map(async (symbol) => {
      const { count, error } = await supabase
        .from("votes")
        .select("coin_symbol", { count: "exact", head: true })
        .eq("coin_symbol", symbol);
      if (error) {
        throw new Error(
          `${error.code || error.message || "query failed"}${error.hint ? ` (${error.hint})` : ""}`
        );
      }
      return [symbol, count ?? 0] as const;
    })
  );
  return Object.fromEntries(results) as Record<string, number>;
}

export async function GET() {
  try {
    const counts = await countVotes();
    return NextResponse.json(
      { counts },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("Failed to load votes:", err);
    return NextResponse.json(
      { error: "Failed to load votes" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let symbol: unknown;
  try {
    const body = await request.json();
    symbol = body?.coin_symbol;
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (typeof symbol !== "string" || !COIN_SYMBOLS.includes(symbol)) {
    return NextResponse.json({ error: "Unknown coin" }, { status: 400 });
  }

  try {
    const supabase = getSupabase();
    const { error } = await supabase
      .from("votes")
      .insert({ coin_symbol: symbol });
    if (error) {
      throw new Error(
        `${error.code || error.message || "insert failed"}${error.hint ? ` (${error.hint})` : ""}`
      );
    }

    const counts = await countVotes();
    return NextResponse.json(
      { ok: true, counts },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("Failed to save vote:", err);
    return NextResponse.json({ error: "Failed to save vote" }, { status: 500 });
  }
}
