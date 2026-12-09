
"use client";

import { useCallback, useEffect, useState } from "react";
import { coins } from "./coins";

const STORAGE_KEY = "cryptozh_voted_symbol";

export default function Home() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [voted, setVoted] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadVotes = useCallback(async () => {
    try {
      const res = await fetch("/api/votes", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to load votes");
      setCounts(data.counts || {});
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Could not load voting results. Please try again later.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) setVoted(saved);
    } catch {
      // localStorage unavailable
    }
    loadVotes();
  }, [loadVotes]);

  async function vote(symbol: string) {
    if (voted !== null || submitting) return;

    try {
      if (window.localStorage.getItem(STORAGE_KEY)) {
        setVoted(window.localStorage.getItem(STORAGE_KEY));
        return;
      }
    } catch {
      // localStorage unavailable
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coin_symbol: symbol }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to save vote");

      try {
        window.localStorage.setItem(STORAGE_KEY, symbol);
      } catch {
        // localStorage unavailable
      }
      setVoted(symbol);
      await loadVotes();
    } catch (err) {
      console.error(err);
      setError("Your vote could not be saved. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const votes = coins.map((coin) => counts[coin.symbol] ?? 0);
  const totalVotes = votes.reduce((a, b) => a + b, 0);
  const votedCoin = coins.find((coin) => coin.symbol === voted);

  return (
    <main>
      <nav className="navbar">
        <a className="brand" href="#">
          <span className="brand-icon">₿</span>
          Crypto<span>ZH</span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#vote">Vote</a>
          <a href="#results">Results</a>
        </div>

        <a className="nav-button" href="#vote">Vote Now ↗</a>
      </nav>

      <section className="hero" id="home">
        <div className="hero-content">
          <div className="eyebrow">
            <span className="live-dot"></span>
            GLOBAL CRYPTO COMMUNITY
          </div>

          <h1>
            Vote for the
            <br />
            <span>Future of Crypto.</span>
          </h1>

          <p>
            Your voice matters. Choose your favorite cryptocurrency
            and help the world discover the community's top crypto.
          </p>

          <div className="hero-actions">
            <a className="primary-button" href="#vote">
              Start Voting <span>→</span>
            </a>
            <a className="secondary-button" href="#results">
              Explore Results
            </a>
          </div>

          <div className="hero-stats">
            <div>
              <strong>10</strong>
              <small>Top Coins</small>
            </div>
            <div>
              <strong>Global</strong>
              <small>Community</small>
            </div>
            <div>
              <strong>{loading ? "…" : totalVotes}</strong>
              <small>Total Votes</small>
            </div>
          </div>
        </div>

        <div className="hero-art">
          <div className="orbit orbit-one"></div>
          <div className="orbit orbit-two"></div>
          <div className="coin-big">₿</div>
          <div className="floating-coin coin-eth">Ξ</div>
          <div className="floating-coin coin-sol">◎</div>
          <div className="floating-coin coin-bnb">◆</div>
          <div className="glow"></div>
        </div>
      </section>

      <section className="vote-section" id="vote">
        <div className="section-heading">
          <div>
            <div className="eyebrow">COMMUNITY CHOICE</div>
            <h2>Top 10 Crypto Coins</h2>
            <p>Choose one cryptocurrency to support.</p>
          </div>
          <span className="live-label">● LIVE VOTING</span>
        </div>

        <div className="coin-grid">
          {coins.map((coin, index) => (
            <article className="coin-card" key={coin.symbol}>
              <div className="coin-card-top">
                <span className="rank">#{index + 1}</span>
                <span
                  className="coin-icon"
                  style={{ background: coin.color }}
                >
                  {coin.icon}
                </span>
              </div>

              <h3>{coin.name}</h3>
              <p className="symbol">{coin.symbol}</p>

              <div className="vote-count">
                <strong>{loading ? "…" : votes[index]}</strong>
                <span>votes</span>
              </div>

              <button
                className="vote-button"
                onClick={() => vote(coin.symbol)}
                disabled={voted !== null || submitting}
              >
                {voted === coin.symbol
                  ? "✓ Voted"
                  : voted !== null
                  ? "Voting closed"
                  : submitting
                  ? "Submitting…"
                  : "Vote Now"}
              </button>
            </article>
          ))}
        </div>

        {votedCoin && (
          <p className="success-message">
            Thank you! Your vote for {votedCoin.name} has been counted.
          </p>
        )}

        {error && <p className="error-message">{error}</p>}
      </section>

      <section className="results-section" id="results">
        <div className="eyebrow">YOUR VOICE COUNTS</div>
        <h2>Community Voting Results</h2>
        <p>See how the community is voting for their favorite coins.</p>

        <div className="result-box">
          {coins
            .map((coin, index) => ({ ...coin, votes: votes[index] }))
            .sort((a, b) => b.votes - a.votes)
            .slice(0, 5)
            .map((coin) => (
              <div className="result-row" key={coin.symbol}>
                <span>{coin.name}</span>
                <strong>{loading ? "…" : `${coin.votes} votes`}</strong>
              </div>
            ))}
        </div>
      </section>

      <footer>
        <a className="brand" href="#">₿ Crypto<span>ZH</span></a>
        <p>One community. One voice. The future of crypto.</p>
        <small>© 2026 CryptoZH. All rights reserved.</small>
      </footer>
    </main>
  );
}
