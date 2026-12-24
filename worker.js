const ALLOWED_ORIGIN = "https://aarrjjuunnn.github.io";
const MODEL = "llama-3.2-3b-preview";

function cors(origin) {
  const allowed = origin === ALLOWED_ORIGIN;
  return {
    "Access-Control-Allow-Origin": allowed ? ALLOWED_ORIGIN : "null",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = cors(origin);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }
    if (origin !== ALLOWED_ORIGIN) {
      return Response.json({ error: "Origin not allowed." }, { status: 403, headers });
    }
    const url = new URL(request.url);
    if (url.pathname !== "/api/chat" || request.method !== "POST") {
      return Response.json({ error: "Not found." }, { status: 404, headers });
    }
    if (!env.GROQ_API_KEY) {
      return Response.json({ error: "Backend is missing its GROQ_API_KEY secret." }, { status: 503, headers });
    }

    // Per-IP throttle to stop casual abuse of the public endpoint.
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const limit = await env.LIMITER.limit({ key: ip });
    if (!limit.success) {
      return Response.json({ error: "Rate limit reached. Wait a minute and try again." }, { status: 429, headers });
    }

    let body;
    try { body = await request.json(); }
    catch { return Response.json({ error: "Invalid JSON body." }, { status: 400, headers }); }

    if (!Array.isArray(body.messages) || body.messages.length > 12) {
      return Response.json({ error: "Invalid conversation payload." }, { status: 400, headers });
    }

    const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: MODEL,
        messages: body.messages,
        temperature: 0.4,
        max_tokens: 900
      })
    });

    const raw = await upstream.text();
    if (!upstream.ok) {
      return new Response(JSON.stringify({ error: "Groq request failed.", detail: raw.slice(0, 500) }), {
        status: upstream.status, headers: { ...headers, "Content-Type": "application/json" }
      });
    }

    let data;
    try { data = JSON.parse(raw); }
    catch { return Response.json({ error: "Groq returned invalid JSON." }, { status: 502, headers }); }
    const answer = data.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) {
      return Response.json({ error: "Groq returned an empty answer." }, { status: 502, headers });
    }
    return Response.json({ answer }, { headers });
  }
};
