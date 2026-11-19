export default async (request) => {
  if (request.method !== "POST") {
    return Response.json({ error: "Méthode non autorisée." }, { status: 405 });
  }

  const token = Netlify.env.get("AUDD_API_TOKEN");
  if (!token) {
    return Response.json({
      error: "Le moteur de reconnaissance n'est pas encore configuré. Ajoute la clé AUDD_API_TOKEN dans les variables d'environnement Netlify (scope Functions), puis redéploie."
    }, { status: 503 });
  }

  try {
    const incoming = await request.formData();
    const audio = incoming.get("audio");
    if (!(audio instanceof File) || audio.size === 0) {
      return Response.json({ error: "Aucun extrait audio reçu." }, { status: 400 });
    }
    if (audio.size > 4 * 1024 * 1024) {
      return Response.json({ error: "L'extrait est trop volumineux. Réessaie avec un enregistrement plus court." }, { status: 413 });
    }
    if (audio.type && !audio.type.startsWith("audio/")) {
      return Response.json({ error: "Le format reçu n'est pas reconnu comme audio." }, { status: 415 });
    }

    const payload = new FormData();
    payload.append("api_token", token);
    payload.append("file", audio, audio.name || "extrait-audio.webm");
    payload.append("return", "spotify,apple_music");

    const response = await fetch("https://api.audd.io/", {
      method: "POST",
      body: payload,
      signal: AbortSignal.timeout(25000)
    });
    const result = await response.json();
    if (!response.ok || result.status !== "success") {
      const message = result.error?.error_message || result.error?.message || "Le service de reconnaissance n'a pas pu identifier cet extrait.";
      return Response.json({ error: message }, { status: response.status >= 400 ? response.status : 422 });
    }
    if (!result.result) {
      return Response.json({ error: "Aucun morceau reconnu. Essaie un passage plus distinctif, avec la musique audible." }, { status: 404 });
    }

    const track = result.result;
    return Response.json({
      result: {
        title: track.title || "",
        artist: track.artist || "",
        album: track.album || "",
        releaseDate: track.release_date || "",
        label: track.label || "",
        songLink: track.song_link || "",
        spotify: track.spotify?.external_urls?.spotify || "",
        appleMusic: track.apple_music?.url || "",
        isrc: track.isrc || ""
      }
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return Response.json({
      error: error.name === "TimeoutError"
        ? "Le service met trop de temps à répondre. Réessaie."
        : "Impossible de contacter le service de reconnaissance pour le moment."
    }, { status: 502 });
  }
};

export const config = { path: "/api/recognize", method: "POST" };
