const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders }
  });
}

function equalSecret(a, b) {
  const encoder = new TextEncoder();
  const left = encoder.encode(a);
  const right = encoder.encode(b);
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let i = 0; i < left.length; i++) difference |= left[i] ^ right[i];
  return difference === 0;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/youtube-edit-auth") {
      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers: corsHeaders });
      }
      if (request.method !== "POST") {
        return json({ error: "Méthode non autorisée." }, 405);
      }
      if (!env.YOUTUBE_EDIT_PASSWORD) {
        return json({ error: "La protection n'est pas configurée sur le serveur." }, 503);
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: "Requête invalide." }, 400);
      }

      const password = typeof body.password === "string" ? body.password : "";
      if (!password || !equalSecret(password, env.YOUTUBE_EDIT_PASSWORD)) {
        return json({ error: "Mot de passe incorrect." }, 401);
      }

      return json({ authorized: true });
    }

    return env.ASSETS.fetch(request);
  }
};
