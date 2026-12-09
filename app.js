// Sentinel Lite — 60-second Solana long-tail token risk checkup
// ------------------------------------------------------------
// Reuses the LongTail Sentinel scoring engine (scoreToken below is the
// same transparent heuristic: 40% momentum + 35% liquidity + 25%
// safety) and adds a new product layer: a one-token checkup card, a
// plain-language verdict + explanation, and a shareable PNG card.
//
// Explanation layer: rule-based templates by default. When a
// server-side OpenAI proxy URL is configured in config.js, the same
// checkup facts are sent to OpenAI for a generated explanation, with
// automatic fallback to the templates on any failure. No API key
// ever ships in browser code.
//
// Data by CoinGecko API (attribution shown in UI and on share cards).
// ------------------------------------------------------------
(function () {
  "use strict";

  const CFG = (typeof window !== "undefined" && window.SENTINEL_LITE_CONFIG) || {};
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmtUSD = (n, d = 2) => "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const fmtCompact = (n) => "$" + Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
  const fmtPrice = (p) => (p >= 1 ? fmtUSD(p, 2) : p >= 0.01 ? fmtUSD(p, 4) : "$" + Number(p).toPrecision(3));
  const fmtPct = (v) => (v >= 0 ? "+" : "") + Number(v).toFixed(2) + "%";

  // ---------- Scoring engine (reused from LongTail Sentinel) ----------
  function scoreToken(t) {
    const volRatio = t.volume24h / Math.max(t.marketCap, 1); // turnover
    const liqUsdScore = clamp((Math.log10(Math.max(t.liquidityUsd, 1)) - 5) * 38, 0, 100); // ~$400k→~24, $4M→~61, $28M→~93
    const liquidityScore = Math.round(clamp(liqUsdScore * 0.7 + clamp(volRatio * 220, 0, 100) * 0.3, 0, 100));
    const momentumScore = Math.round(clamp(50 + t.change24h * 2.1 + clamp(volRatio * 90, 0, 22), 0, 100));
    const safety = clamp(100 - t.volatility * 0.72 - (liquidityScore < 40 ? 14 : 0), 0, 100);
    const sentinelScore = Math.round(momentumScore * 0.4 + liquidityScore * 0.35 + safety * 0.25);
    const risk = t.volatility >= 85 || liquidityScore < 22 ? "Extreme" : t.volatility >= 60 || (liquidityScore < 35 && t.volatility >= 35) ? "High" : t.volatility >= 35 || liquidityScore < 40 ? "Medium" : "Low";
    return { ...t, liquidityScore, momentumScore, sentinelScore, safety: Math.round(safety), risk, volRatio };
  }

  // ---------- Verdict: one plain-language line ----------
  function verdictFor(t) {
    const thin = t.liquidityScore < 35;
    const hot = t.momentumScore >= 55 && t.change24h > 0;
    if (thin && hot) return { line: "Rising fast — but you may not be able to exit.", tone: "risk" };
    if (thin) return { line: "Thin-liquidity trap: easy to buy, hard to sell.", tone: "risk" };
    if (t.volatility >= 80) return { line: "Extreme volatility — only tiny, stop-protected sizes make sense.", tone: "warn" };
    if (t.momentumScore < 42 && t.change24h <= -5) return { line: "Fading momentum — catching-a-falling-knife territory.", tone: "warn" };
    if (t.sentinelScore >= 65) return { line: "Balanced profile — liquid enough to size carefully.", tone: "good" };
    if (t.sentinelScore >= 50) return { line: "Tradeable, with conditions — respect the weak spots below.", tone: "neutral" };
    if (t.category === "Tokenized Stock") return { line: "Tokenized stock trading 24/7 — check the underlying session before chasing.", tone: "neutral" };
    return { line: "Weak overall profile — better candidates exist in the long tail.", tone: "warn" };
  }

  // ---------- Checkup facts (shared by templates + OpenAI prompt) ----------
  function checkupFacts(t) {
    const v = verdictFor(t);
    // Slippage intuition: a $1,000 market buy against estimated liquidity.
    const buyImpactPct = (1000 / Math.max(t.liquidityUsd, 1)) * 100;
    return {
      symbol: t.symbol,
      name: t.name,
      category: t.category,
      price: t.price,
      change24h: t.change24h,
      volume24h: t.volume24h,
      marketCap: t.marketCap,
      liquidityUsd: t.liquidityUsd,
      volatility: t.volatility,
      sentinelScore: t.sentinelScore,
      momentumScore: t.momentumScore,
      liquidityScore: t.liquidityScore,
      safetyScore: t.safety,
      risk: t.risk,
      verdict: v.line,
      buyImpactPct,
      isTokenizedStock: t.category === "Tokenized Stock",
    };
  }

  // ---------- Rule-based explanation (default, works today) ----------
  function templateExplanation(f) {
    const parts = [];
    parts.push(
      `${f.symbol} scores ${f.sentinelScore}/100 overall (risk: ${f.risk}). The score blends momentum (${f.momentumScore}/100, weight 40%), ` +
      `liquidity (${f.liquidityScore}/100, weight 35%) and safety (${f.safetyScore}/100, weight 25%, inverse volatility).`
    );
    if (f.liquidityScore < 35) {
      parts.push(
        `Liquidity is the red flag: only about ${fmtCompact(f.liquidityUsd)} of estimated pool liquidity. A $1,000 market buy is roughly ` +
        `${f.buyImpactPct.toFixed(2)}% of that pool — enough to move the price against you on entry, and worse on exit. If you trade it at all, use limit orders and keep size tiny.`
      );
    } else if (f.liquidityScore < 55) {
      parts.push(
        `Liquidity is workable but not deep (${fmtCompact(f.liquidityUsd)} estimated, score ${f.liquidityScore}/100). Starter positions are fine; large market orders will still slip. Prefer limit orders.`
      );
    } else {
      parts.push(
        `Liquidity looks healthy (${fmtCompact(f.liquidityUsd)} estimated, score ${f.liquidityScore}/100) — normal position sizes should enter and exit without much slippage.`
      );
    }
    if (f.momentumScore >= 65) {
      parts.push(`Momentum is strong: ${fmtPct(f.change24h)} in 24h on ${fmtCompact(f.volume24h)} volume. Chasing strength is safer with a predefined stop than with hope.`);
    } else if (f.momentumScore >= 45) {
      parts.push(`Momentum is neutral (${fmtPct(f.change24h)} in 24h). No strong tailwind or headwind — the setup needs another reason to act.`);
    } else {
      parts.push(`Momentum is weak (${fmtPct(f.change24h)} in 24h, score ${f.momentumScore}/100). Buying weakness only works with a clear invalidation level; averaging down is how small losses become big ones.`);
    }
    if (f.volatility >= 60) {
      parts.push(`Volatility is high (${f.volatility}). The 1% risk rule handles this mechanically: wider stop, smaller position, same maximum loss.`);
    } else {
      parts.push(`Volatility is moderate (${f.volatility}), so standard stop placement should behave predictably.`);
    }
    if (f.isTokenizedStock) {
      parts.push(`Note: ${f.symbol} is a tokenized stock on Solana. It trades 24/7 while the underlying equity is session-bound, so overnight and weekend moves need extra skepticism — compare with the underlying before acting.`);
    }
    parts.push(`What would change this verdict: ${f.liquidityScore < 35 ? "liquidity deepening above ~$3M" : f.momentumScore < 45 ? "a momentum reversal with rising volume" : "a sharp liquidity drop or a volatility spike"}. Re-run the checkup after big moves.`);
    return parts.join("\n\n");
  }

  // ---------- OpenAI explanation (via server-side proxy) ----------
  function openaiMessages(f) {
    return [
      {
        role: "system",
        content:
          "You explain Solana token risk checkups in plain English for retail traders. Be concrete, use the numbers given, never promise returns, never give financial advice beyond risk education. 120-170 words, short paragraphs.",
      },
      {
        role: "user",
        content:
          `Explain this checkup. Token ${f.symbol} (${f.name}, ${f.category}). Price ${fmtPrice(f.price)}, 24h change ${fmtPct(f.change24h)}, ` +
          `24h volume ${fmtCompact(f.volume24h)}, market cap ${fmtCompact(f.marketCap)}, estimated liquidity ${fmtCompact(f.liquidityUsd)}, volatility ${f.volatility}. ` +
          `Sentinel Score ${f.sentinelScore}/100 = momentum ${f.momentumScore} (40%) + liquidity ${f.liquidityScore} (35%) + safety ${f.safetyScore} (25%). ` +
          `Risk level ${f.risk}. A $1,000 market buy is about ${f.buyImpactPct.toFixed(2)}% of estimated liquidity. Verdict: "${f.verdict}" ` +
          `Cover: what the score means, the liquidity read with the $1,000 example, the momentum read, and what would change the verdict.` +
          (f.isTokenizedStock ? " Also note it is a tokenized stock trading 24/7 while the underlying equity is session-bound." : ""),
      },
    ];
  }

  async function openaiExplanation(f) {
    const url = CFG.openaiProxyUrl;
    if (!url) throw new Error("No OpenAI proxy configured");
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 9000) : null;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: CFG.openaiModel || "gpt-5.6-luna", messages: openaiMessages(f), temperature: 0.4 }),
        signal: ctrl ? ctrl.signal : undefined,
      });
      if (!res.ok) throw new Error(`Proxy responded ${res.status}`);
      const data = await res.json();
      const text = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (!text || !String(text).trim()) throw new Error("Empty completion");
      return String(text).trim();
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  // Returns { text, source: "openai" | "rules" }
  async function explain(f) {
    const mode = CFG.explanationMode || "auto";
    if (mode !== "rules" && CFG.openaiProxyUrl) {
      try {
        return { text: await openaiExplanation(f), source: "openai" };
      } catch (e) {
        if (typeof console !== "undefined") console.warn("[Sentinel Lite] OpenAI explanation failed, using templates:", e.message);
      }
    }
    return { text: templateExplanation(f), source: "rules" };
  }

  // ---------- Share card (canvas PNG, 1200×630) ----------
  function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const words = String(text).split(/\s+/);
    let line = "", lines = 0;
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, y); y += lineHeight; lines++;
        if (maxLines && lines >= maxLines) return y;
        line = w;
      } else line = test;
    }
    if (line) { ctx.fillText(line, x, y); y += lineHeight; }
    return y;
  }

  function drawShareCard(canvas, t, f) {
    const W = 1200, H = 630;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");
    // Background: deep navy-black gradient + top glow
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0b1226"); bg.addColorStop(0.55, "#070b18"); bg.addColorStop(1, "#04060e");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W / 2, -80, 40, W / 2, -80, 620);
    glow.addColorStop(0, "rgba(56,189,248,0.28)"); glow.addColorStop(1, "rgba(56,189,248,0)");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    // Dot grid
    ctx.fillStyle = "rgba(148,163,184,0.16)";
    for (let x = 28; x < W; x += 28) for (let y = 28; y < H; y += 28) { ctx.beginPath(); ctx.arc(x, y, 1.4, 0, Math.PI * 2); ctx.fill(); }
    // Card frame
    ctx.strokeStyle = "rgba(56,189,248,0.45)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(36, 36, W - 72, H - 72, 28); ctx.stroke();

    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#7dd3fc"; ctx.font = "600 24px system-ui, sans-serif";
    ctx.fillText("SENTINEL LITE · 60-SECOND RISK CHECKUP", 72, 104);
    ctx.fillStyle = "#f8fafc"; ctx.font = "800 64px system-ui, sans-serif";
    ctx.fillText(`${f.symbol}`, 72, 178);
    ctx.fillStyle = "#94a3b8"; ctx.font = "500 26px system-ui, sans-serif";
    ctx.fillText(`${f.name} · ${f.category} · Solana`, 72, 216);
    ctx.fillStyle = f.change24h >= 0 ? "#34d399" : "#fb7185"; ctx.font = "700 30px system-ui, sans-serif";
    ctx.fillText(`${fmtPrice(f.price)}   ${fmtPct(f.change24h)} 24h`, 72, 262);

    // Score (right side)
    ctx.textAlign = "right";
    ctx.fillStyle = "#f8fafc"; ctx.font = "800 150px system-ui, sans-serif";
    ctx.fillText(String(f.sentinelScore), W - 80, 216);
    ctx.fillStyle = "#94a3b8"; ctx.font = "600 24px system-ui, sans-serif";
    ctx.fillText("SENTINEL SCORE / 100", W - 80, 252);
    ctx.fillStyle = f.risk === "Low" ? "#34d399" : f.risk === "Medium" ? "#fbbf24" : "#fb7185";
    ctx.font = "700 26px system-ui, sans-serif";
    ctx.fillText(`RISK: ${f.risk.toUpperCase()}`, W - 80, 290);
    ctx.textAlign = "left";

    // Breakdown bars
    const bars = [
      ["Momentum · 40%", f.momentumScore, "#38bdf8"],
      ["Liquidity · 35%", f.liquidityScore, "#34d399"],
      ["Safety · 25%", f.safetyScore, "#a78bfa"],
    ];
    let by = 330;
    for (const [label, val, color] of bars) {
      ctx.fillStyle = "#cbd5e1"; ctx.font = "600 23px system-ui, sans-serif";
      ctx.fillText(label, 72, by);
      ctx.textAlign = "right"; ctx.fillText(String(val), W - 80, by); ctx.textAlign = "left";
      ctx.fillStyle = "rgba(148,163,184,0.22)";
      ctx.beginPath(); ctx.roundRect(72, by + 12, W - 152, 14, 7); ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.roundRect(72, by + 12, Math.max(14, (W - 152) * (val / 100)), 14, 7); ctx.fill();
      by += 58;
    }

    // Verdict
    ctx.fillStyle = "#f8fafc"; ctx.font = "700 32px system-ui, sans-serif";
    wrapText(ctx, `“${f.verdict}”`, 72, by + 26, W - 152, 40, 2);

    // Footer attribution
    ctx.fillStyle = "#64748b"; ctx.font = "500 20px system-ui, sans-serif";
    const snap = typeof window !== "undefined" && window.SNAPSHOT_AT ? ` · Snapshot ${window.SNAPSHOT_AT}` : "";
    ctx.fillText(`Data by CoinGecko API${snap} · Not financial advice`, 72, H - 64);
    return canvas;
  }

  function shareText(f) {
    return `${f.symbol} risk checkup — Sentinel Score ${f.sentinelScore}/100 (risk: ${f.risk})\n` +
      `Momentum ${f.momentumScore} · Liquidity ${f.liquidityScore} · Safety ${f.safetyScore}\n` +
      `“${f.verdict}”\n${fmtPrice(f.price)} (${fmtPct(f.change24h)} 24h) · Data by CoinGecko API\n` +
      `Check yours in 60 seconds with Sentinel Lite. Not financial advice.`;
  }

  // ---------- DOM app ----------
  function init() {
    const $ = (s) => document.querySelector(s);
    const tokens = (window.SAMPLE_TOKENS || []).map(scoreToken);
    const byId = (id) => tokens.find((t) => t.id === id);
    let current = null;

    if (window.SNAPSHOT_AT) $("#snapshotBadge").textContent = `Live snapshot · ${window.SNAPSHOT_AT}`;
    const desk = $("#fullDeskLink"); if (desk && CFG.fullDeskUrl) desk.href = CFG.fullDeskUrl;

    // Token picker: datalist + quick chips
    $("#tokenList").innerHTML = tokens.map((t) => `<option value="${t.symbol}">${t.name} — ${t.category}</option>`).join("");
    const chips = [
      ["nvdax", "NVDAx · tokenized stock"],
      ["kmno", "KMNO · thin-liquidity trap"],
      ["drift", "DRIFT · small & jumpy"],
      ["jup", "JUP · liquid DeFi"],
      ["popcat", "POPCAT · meme momentum"],
      ["mstrx", "MSTRx · tokenized, thin"],
    ];
    $("#quickChips").innerHTML = chips.map(([id, label]) => `<button class="chip" data-token="${id}">${label}</button>`).join("");
    $("#quickChips").addEventListener("click", (e) => {
      const b = e.target.closest("[data-token]"); if (b) runCheckup(b.dataset.token);
    });

    function findToken(query) {
      const q = String(query || "").trim().toLowerCase();
      if (!q) return null;
      return tokens.find((t) => t.symbol.toLowerCase() === q) ||
             tokens.find((t) => t.symbol.toLowerCase().startsWith(q)) ||
             tokens.find((t) => t.name.toLowerCase().includes(q)) || null;
    }

    function scoreRing(score) {
      const r = 52, c = 2 * Math.PI * r, filled = c * (score / 100);
      const color = score >= 65 ? "#34d399" : score >= 50 ? "#38bdf8" : score >= 35 ? "#fbbf24" : "#fb7185";
      return `<svg class="ring" width="132" height="132" viewBox="0 0 132 132">
        <circle cx="66" cy="66" r="${r}" fill="none" stroke="rgba(148,163,184,.2)" stroke-width="10"/>
        <circle cx="66" cy="66" r="${r}" fill="none" stroke="${color}" stroke-width="10" stroke-linecap="round"
          stroke-dasharray="${filled} ${c}" transform="rotate(-90 66 66)"/>
        <text x="66" y="66" text-anchor="middle" dominant-baseline="middle" class="ring-num">${score}</text>
        <text x="66" y="90" text-anchor="middle" class="ring-sub">/ 100</text></svg>`;
    }

    function sparkSVG(trend) {
      if (!trend || trend.length < 2) return "";
      const min = Math.min(...trend), max = Math.max(...trend), rng = max - min || 1;
      const pts = trend.map((v, i) => `${(i / (trend.length - 1)) * 116},${34 - ((v - min) / rng) * 30}`).join(" ");
      const up = trend[trend.length - 1] >= trend[0];
      return `<svg width="118" height="38" viewBox="0 0 118 38"><polyline fill="none" stroke="${up ? "#34d399" : "#fb7185"}" stroke-width="2" points="${pts}"/></svg>`;
    }

    function barRow(label, weight, val, color) {
      return `<div class="bar-row"><div class="bar-head"><span>${label} <span class="muted">· ${weight}</span></span><strong>${val}</strong></div>
        <div class="bar"><i style="width:${val}%;background:${color}"></i></div></div>`;
    }

    async function runCheckup(idOrQuery) {
      const t = byId(idOrQuery) || findToken(idOrQuery);
      const err = $("#pickerError");
      if (!t) {
        err.textContent = "Token not in the tracked 20 yet. Try NVDAx, KMNO, JUP, POPCAT… (more tokens land with the live feed).";
        err.hidden = false;
        return;
      }
      err.hidden = true;
      current = t;
      const f = checkupFacts(t);
      const v = verdictFor(t);
      $("#checkupCard").hidden = false;
      $("#resultToken").textContent = `${t.symbol} · ${t.name}`;
      $("#resultMeta").textContent = `${t.category} · Solana · mint ${t.mint}`;
      $("#resultPrice").innerHTML = `${fmtPrice(t.price)} <span class="${t.change24h >= 0 ? "pos" : "neg"}">${fmtPct(t.change24h)} 24h</span>`;
      $("#resultSpark").innerHTML = sparkSVG(t.trend);
      $("#resultRing").innerHTML = scoreRing(t.sentinelScore);
      $("#resultRisk").innerHTML = `<span class="risk ${t.risk}">${t.risk} risk</span>`;
      $("#resultBars").innerHTML =
        barRow("Momentum", "40%", t.momentumScore, "#38bdf8") +
        barRow("Liquidity", "35%", t.liquidityScore, "#34d399") +
        barRow("Safety", "25%", t.safety, "#a78bfa");
      $("#resultVerdict").textContent = `“${v.line}”`;
      $("#resultVerdict").className = "verdict " + v.tone;
      $("#resultStats").innerHTML = [
        ["24h volume", fmtCompact(t.volume24h)],
        ["Market cap", fmtCompact(t.marketCap)],
        ["Est. liquidity", fmtCompact(t.liquidityUsd)],
        ["Volatility", t.volatility],
        ["$1k buy ≈", f.buyImpactPct.toFixed(2) + "% of pool"],
      ].map(([k, val]) => `<div class="kv"><span>${k}</span><strong>${val}</strong></div>`).join("");
      $("#explanationBody").textContent = "Reading the numbers…";
      $("#explanationSource").textContent = "";
      $("#checkupCard").scrollIntoView({ behavior: "smooth", block: "nearest" });
      const ex = await explain(f);
      if (current !== t) return; // user already picked another token
      $("#explanationBody").innerHTML = ex.text.split(/\n\n+/).map((p) => `<p>${p}</p>`).join("");
      $("#explanationSource").textContent = ex.source === "openai"
        ? "Explanation: AI-generated via OpenAI · numbers by Sentinel engine · Data by CoinGecko API"
        : "Explanation: rule-based templates (OpenAI-ready — flips to AI-generated when credits land) · Data by CoinGecko API";
      drawShareCard($("#shareCanvas"), t, f);
      $("#shareTextBox").value = shareText(f);
    }

    $("#checkupForm").addEventListener("submit", (e) => { e.preventDefault(); runCheckup($("#tokenInput").value); });

    // Share actions
    $("#downloadCardBtn").addEventListener("click", () => {
      if (!current) return;
      $("#shareCanvas").toBlob((blob) => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `sentinel-lite-${current.symbol.toLowerCase()}-checkup.png`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      }, "image/png");
    });
    $("#copyTextBtn").addEventListener("click", async () => {
      const box = $("#shareTextBox");
      try { await navigator.clipboard.writeText(box.value); $("#copyTextBtn").textContent = "Copied ✓"; }
      catch { box.select(); document.execCommand("copy"); $("#copyTextBtn").textContent = "Copied ✓"; }
      setTimeout(() => { $("#copyTextBtn").textContent = "Copy share text"; }, 1800);
    });

    // Email capture (prototype: localStorage only, clearly labeled)
    $("#leadForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const email = $("#leadEmail").value.trim();
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      const msg = $("#leadMsg");
      if (!ok) { msg.textContent = "That email looks off — mind checking it?"; msg.className = "form-msg err"; return; }
      const leads = JSON.parse(localStorage.getItem("sentinel_lite_leads") || "[]");
      leads.push({ email, at: new Date().toISOString(), token: current ? current.symbol : null });
      localStorage.setItem("sentinel_lite_leads", JSON.stringify(leads));
      msg.textContent = "You're on the list ✓ (prototype: saved in this browser only — launch build connects a real form backend).";
      msg.className = "form-msg ok";
      $("#leadEmail").value = "";
    });

    // Feedback (prototype: localStorage + mailto fallback)
    $("#feedbackForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const text = $("#feedbackText").value.trim();
      if (!text) return;
      const items = JSON.parse(localStorage.getItem("sentinel_lite_feedback") || "[]");
      items.push({ text, at: new Date().toISOString(), token: current ? current.symbol : null });
      localStorage.setItem("sentinel_lite_feedback", JSON.stringify(items));
      $("#feedbackMsg").textContent = "Thanks — feedback saved ✓ (prototype storage; it shapes the next iteration).";
      $("#feedbackText").value = "";
    });

    // Default checkup so the card is alive on load
    runCheckup("nvdax");
  }

  // Expose pure functions for tests / reuse
  const api = { scoreToken, verdictFor, checkupFacts, templateExplanation, openaiMessages, explain, drawShareCard, shareText };
  if (typeof window !== "undefined") window.SentinelLite = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
  }
})();
