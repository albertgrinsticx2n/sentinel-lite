# Sentinel Lite — 60-second Solana token risk checkup

**Pick a Solana long-tail token → get a risk checkup card in 60 seconds:** a transparent
Sentinel Score (0–100), a momentum / liquidity / safety breakdown, one plain-language
verdict (“Rising fast — but you may not be able to exit.”), a short explanation, and a
shareable PNG card.

Built for **Merry Shipmas 2026** (NERDCONF's Christmas hackathon, Dec 12–19): ship fast,
find first users, iterate in public.

- **Live demo:** [albertgrinsticx2n.github.io/sentinel-lite](https://albertgrinsticx2n.github.io/sentinel-lite/) — pick a token, get the checkup card, download the share PNG.
- **Full desk:** [LongTail Sentinel](https://albertgrinsticx2n.github.io/longtail-sentinel/) — screener, agent alerts, 1%-rule position sizing, paper trading.

## Honest lineage

Sentinel Lite **reuses the LongTail Sentinel scoring engine and dataset** (same
`scoreToken` heuristic, same 20-asset CoinGecko snapshot). What is **new** here is the
product layer: the one-token checkup flow, the verdict + explanation layer, the share
card, and the landing/email/feedback funnel. It is a sibling product, not a re-submission
of the desk.

## How the score works

```
Sentinel Score = 40% momentum + 35% liquidity + 25% safety
```

- **Momentum** — 24h change plus turnover (volume ÷ market cap).
- **Liquidity** — log-scaled estimated pool liquidity blended with turnover. Thin pools
  are penalized hard, because that's where retail traders get trapped: the buy moves the
  price, the exit moves it more.
- **Safety** — inverse volatility, with an extra penalty when liquidity is thin.

Every number on the card is explainable from the inputs — no black box.

## Data

- 20 Solana assets (5 tokenized stocks incl. AAPLx/NVDAx, DeFi, memes, AI, infrastructure).
- Live snapshot generated through the **CoinGecko API** (`/coins/markets`, sparkline + 24h
  change); snapshot time is stamped in the UI and on share cards.
- `liquidityUsd` is a **modeled estimate** — CoinGecko's markets endpoint doesn't report
  DEX pool depth. The UI says so.
- “Data by CoinGecko API” attribution appears on the page and on every share card.

## Explanation layer: rules today, OpenAI tomorrow

The checkup explanation has two engines behind one switch (`config.js`):

1. **Rule-based templates (default, works now).** Deterministic paragraphs built from the
   checkup facts — score meaning, liquidity read with a “$1,000 buy ≈ X% of pool”
   example, momentum read, tokenized-stock note, and “what would change this verdict”.
2. **OpenAI-generated (when credits land).** The same facts are sent as a structured
   prompt; the model writes the explanation. Any failure (timeout, non-200, empty
   completion) falls back to the templates automatically, and the UI labels which engine
   produced the text.

### Switching on OpenAI explanations

**Never put an OpenAI API key in browser code** — anyone can view-source and spend it.
Use a tiny server-side proxy that holds the key:

1. Deploy a proxy (Cloudflare Worker / Vercel function / small Node server) that:
   - accepts `POST { "model": "...", "messages": [...] }`,
   - adds `Authorization: Bearer <OPENAI_API_KEY>` from its own secret store,
   - forwards to `https://api.openai.com/v1/chat/completions`,
   - returns the OpenAI-compatible JSON response,
   - rate-limits per IP and caps `max_tokens` (the explanation needs ~250).
2. Set `openaiProxyUrl` in `config.js` to the proxy endpoint.
3. Done — `explanationMode: "auto"` now prefers OpenAI and falls back to templates.

Minimal Cloudflare Worker sketch:

```js
export default {
  async fetch(req, env) {
    if (req.method !== "POST") return new Response("POST only", { status: 405 });
    const body = await req.json();
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: body.model || "gpt-5.6-luna",
        messages: body.messages,
        temperature: 0.4,
        max_tokens: 400,
      }),
    });
    return new Response(res.body, { status: res.status, headers: { "Content-Type": "application/json" } });
  },
};
```

Add CORS headers for your Pages origin and a per-IP rate limit before going public.

## Prototype scope (what's real vs. placeholder)

| Piece | Status |
|---|---|
| Scoring engine, verdicts, explanations (templates) | ✅ Real, runs today |
| Market data | ✅ Real CoinGecko snapshot (2026-12-09); live refresh planned |
| Share-card PNG (canvas, 1200×630) + share text | ✅ Real |
| OpenAI explanations | 🔌 Wired, waiting on credits + proxy |
| Email capture | 🧪 Prototype — saves to `localStorage`, labeled in UI; connect Formspree/Buttondown at launch |
| Feedback form | 🧪 Prototype — `localStorage` + mailto fallback |
| Token coverage | 20 tracked assets; free-text mint lookup lands with the live feed |

## Run it

Zero build step — any static host works:

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

Files: `index.html`, `styles.css`, `app.js` (engine + UI + share card), `data.js`
(snapshot dataset), `config.js` (explanation switch).

## Roadmap (Shipmas week)

- Day 1: launch, claim OpenAI credits, flip the explanation switch.
- Live CoinGecko refresh behind the same proxy pattern (key stays server-side).
- Paste-any-mint checkups (fetch by Solana mint address).
- Checkup history + “what changed since yesterday” diffs.
- Telegram/Discord share targets; embeddable widget for token pages.

## Disclaimer

Risk education only — **not financial advice**. Scores are heuristics over a snapshot;
liquidity is modeled, not measured. Never risk money you can't afford to lose, and use
the 1% rule (the full desk has the calculator).

*Data by CoinGecko API · Built with the LongTail Sentinel engine · Merry Shipmas 2026*
