import "server-only";

/**
 * Publication sur la Page Facebook et le compte Instagram professionnel de l'agence,
 * par l'API Graph de Meta, avec un jeton de Page longue durée.
 * Variables (serveur uniquement) : META_PAGE_ID, META_PAGE_ACCESS_TOKEN, META_IG_USER_ID.
 */

const version = () => process.env.META_GRAPH_VERSION || "v27.0";
const pageId = () => process.env.META_PAGE_ID;
const igUserId = () => process.env.META_IG_USER_ID;
const token = () => process.env.META_PAGE_ACCESS_TOKEN;

export const isFacebookConfigured = () => Boolean(pageId() && token());
export const isInstagramConfigured = () => Boolean(igUserId() && token());

export type PostResult = { ok: true; id: string; permalink: string | null } | { ok: false; error: string };

async function graph(method: "GET" | "POST", path: string, params: Record<string, string>) {
  const url = new URL(`https://graph.facebook.com/${version()}/${path}`);
  const body = new URLSearchParams({ ...params, access_token: token()! });
  const init: RequestInit = { method, signal: AbortSignal.timeout(30_000) };
  if (method === "GET") url.search = body.toString();
  else init.body = body;

  const res = await fetch(url, init);
  const json = (await res.json().catch(() => ({}))) as Record<string, unknown> & {
    error?: { message?: string; code?: number; error_user_msg?: string };
  };
  if (!res.ok || json.error) {
    const e = json.error;
    throw new Error(e?.error_user_msg || e?.message || `Erreur HTTP ${res.status}`);
  }
  return json;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Photo + texte sur la Page ; sans image, publication avec le lien. */
export async function postToFacebook(p: { imageUrl: string | null; caption: string; link: string }): Promise<PostResult> {
  if (!isFacebookConfigured()) return { ok: false, error: "Facebook n'est pas encore connecté (variables META_* manquantes)." };
  try {
    const res = p.imageUrl
      ? await graph("POST", `${pageId()}/photos`, { url: p.imageUrl, caption: p.caption })
      : await graph("POST", `${pageId()}/feed`, { message: p.caption, link: p.link });
    const postId = String(res.post_id ?? res.id);
    return { ok: true, id: postId, permalink: `https://www.facebook.com/${postId}` };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

/** Instagram : création du conteneur, attente du traitement, puis publication. */
export async function postToInstagram(p: { imageUrl: string; caption: string }): Promise<PostResult> {
  if (!isInstagramConfigured()) return { ok: false, error: "Instagram n'est pas encore connecté (variables META_* manquantes)." };
  try {
    const container = await graph("POST", `${igUserId()}/media`, { image_url: p.imageUrl, caption: p.caption });
    const creationId = String(container.id);

    // Une image est en général prête en quelques secondes.
    for (let i = 0; i < 10; i++) {
      const { status_code } = await graph("GET", creationId, { fields: "status_code" });
      if (status_code === "FINISHED") break;
      if (status_code === "ERROR" || status_code === "EXPIRED") throw new Error(`Image refusée par Instagram (${status_code}).`);
      await sleep(3000);
    }

    const published = await graph("POST", `${igUserId()}/media_publish`, { creation_id: creationId });
    const mediaId = String(published.id);
    let permalink: string | null = null;
    try {
      permalink = String((await graph("GET", mediaId, { fields: "permalink" })).permalink ?? "") || null;
    } catch {
      // Le lien n'est qu'un plus : la publication a réussi.
    }
    return { ok: true, id: mediaId, permalink };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}
