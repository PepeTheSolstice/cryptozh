import { NextResponse } from "next/server";
import { COIN_SYMBOLS } from "../../coins";

export const dynamic = "force-dynamic";

const SUPABASE_URL =
  process.env.SUPABASE_URL || "https://axwchrqcljvneqhbnqvi.supabase.co";

function headers() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error("SUPABASE_SECRET_KEY is not configured");
  return {
    apikey: key,
    "Content-Type": "application/json",
  };
}

async function countVotes() {
  const results = await Promise.all(
    COIN_SYMBOLS.map(async (symbol) => {
      const res = await fetch(
        SUPABASE_URL + "/rest/v1/votes?select=coin_symbol&coin_symbol=eq." + symbol,
        { headers: { ...headers(), Prefer: "count=exact" }, cache: "no-store" }
      );
      if (!res.ok) throw new Error("Supabase " + res.status + ": " + (await res.text()));
      const range = res.headers.get("content-range") || "*/0";
      return [symbol, Number(range.split("/")[1]) || 0] as const;
    })
  );
  return Object.fromEntries(results) as Record<string, number>;
}

export async function GET() {
  try {
    return NextResponse.json(
      { counts: await countVotes() },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("Failed to load votes:", err);
    return NextResponse.json({ error: "Failed to load votes" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let symbol: unknown;
  try {
    symbol = (await request.json())?.coin_symbol;
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  if (typeof symbol !== "string" || !COIN_SYMBOLS.includes(symbol)) {
    return NextResponse.json({ error: "Unknown coin" }, { status: 400 });
  }
  try {
    const res = await fetch(SUPABASE_URL + "/rest/v1/votes", {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ coin_symbol: symbol }),
    });
    if (!res.ok) throw new Error("Supabase " + res.status + ": " + (await res.text()));
    return NextResponse.json(
      { ok: true, counts: await countVotes() },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("Failed to save vote:", err);
    return NextResponse.json({ error: "Failed to save vote" }, { status: 500 });
  }
}
