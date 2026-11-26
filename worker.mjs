function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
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

    const secretName = url.pathname === "/api/youtube-edit-auth"
      ? "YOUTUBE_EDIT_PASSWORD"
      : url.pathname === "/api/jamendo-edit-auth"
        ? "JAMENDO_EDIT_PASSWORD"
        : null;

    if (secretName) {
      if (request.headers.get("Origin") !== url.origin) {
        return json({ error: "Origine non autorisée." }, 403);
      }
      if (request.method !== "POST") {
        return json({ error: "Méthode non autorisée." }, 405);
      }

      // Compatibilité temporaire : si le secret Jamendo dédié n'est pas
      // encore défini dans Cloudflare, l'ancien secret commun reste accepté.
      const expectedPassword = env[secretName] ||
        (secretName === "JAMENDO_EDIT_PASSWORD" ? env.YOUTUBE_EDIT_PASSWORD : "");

      if (!expectedPassword) {
        return json({
          error: "La protection n'est pas configurée sur le serveur."
        }, 503);
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: "Requête invalide." }, 400);
      }

      const password = typeof body.password === "string" ? body.password : "";
      if (!password || !equalSecret(password, expectedPassword)) {
        return json({ error: "Mot de passe incorrect." }, 401);
      }

      return json({ authorized: true });
    }

    return env.ASSETS.fetch(request);
  }
};
