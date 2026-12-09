// Sentinel Lite — runtime configuration
// ------------------------------------------------------------
// Explanation layer switch:
//   - Leave openaiProxyUrl EMPTY to use the built-in rule-based
//     explanation templates (works today, zero setup).
//   - To enable OpenAI-generated explanations, deploy a tiny
//     server-side proxy that holds the OpenAI API key and forwards
//     chat-completion requests, then put its URL here.
//
// NEVER put an OpenAI API key in this file or anywhere in browser
// code — anyone can view-source and steal it. The proxy pattern is
// documented in README.md ("Switching on OpenAI explanations").
//
// The proxy should accept POST JSON:
//   { "model": "...", "messages": [{role, content}, ...] }
// and return an OpenAI-compatible chat completion response
// ({ choices: [{ message: { content: "..." } }] }).
// ------------------------------------------------------------
window.SENTINEL_LITE_CONFIG = {
  // e.g. "https://your-proxy.example.com/v1/chat/completions"
  openaiProxyUrl: "",
  // Model the proxy should use (only sent when a proxy is configured).
  openaiModel: "gpt-5.6-luna",
  // "auto"  -> use OpenAI when a proxy URL is set, templates otherwise
  // "rules" -> always use rule-based templates
  explanationMode: "auto",
  // Full LongTail Sentinel desk (sister product) for cross-linking.
  fullDeskUrl: "https://albertgrinsticx2n.github.io/longtail-sentinel/",
};
