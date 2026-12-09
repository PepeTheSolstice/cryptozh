
"use client";

import { useState } from "react";

const coins = [
  { name: "Bitcoin", symbol: "BTC", icon: "₿", color: "#f7931a" },
  { name: "Ethereum", symbol: "ETH", icon: "Ξ", color: "#8298ef" },
  { name: "Tether", symbol: "USDT", icon: "₮", color: "#26a17b" },
  { name: "USD Coin", symbol: "USDC", icon: "$", color: "#2775ca" },
  { name: "BNB", symbol: "BNB", icon: "◆", color: "#f3ba2f" },
  { name: "XRP", symbol: "XRP", icon: "✕", color: "#aeb7c2" },
  { name: "Solana", symbol: "SOL", icon: "◎", color: "#9945ff" },
  { name: "TRON", symbol: "TRX", icon: "△", color: "#ef0027" },
  { name: "Hyperliquid", symbol: "HYPE", icon: "H", color: "#48d9bb" },
  { name: "Zcash", symbol: "ZEC", icon: "ⓩ", color: "#f4b728" }
];

export default function Home() {
  const [votes, setVotes] = useState<number[]>(
    Array(10).fill(0)
  );
  const [voted, setVoted] = useState<number | null>(null);

  function vote(index: number) {
    if (voted !== null) return;

    setVotes((old) =>
      old.map((value, i) => i === index ? value + 1 : value)
    );
    setVoted(index);
  }

  const totalVotes = votes.reduce((a, b) => a + b, 0);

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
              <strong>{totalVotes}</strong>
              <small>Demo Votes</small>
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
          <span className="live-label">● LIVE VOTING DEMO</span>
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
                <strong>{votes[index]}</strong>
                <span>votes</span>
              </div>

              <button
                className="vote-button"
                onClick={() => vote(index)}
                disabled={voted !== null}
              >
                {voted === index
                  ? "✓ Voted"
                  : voted !== null
                  ? "Voting closed"
                  : "Vote Now"}
              </button>
            </article>
          ))}
        </div>

        {voted !== null && (
          <p className="success-message">
            Thank you! Your demo vote for {coins[voted].name} has been counted.
          </p>
        )}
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
                <strong>{coin.votes} votes</strong>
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
