import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { JobRow } from "@/lib/jobs/types";
import { posterUrl } from "@/lib/jobs/types";
import { buildCaption, jobLink } from "./caption";
import { postToFacebook, postToInstagram, type PostResult } from "./meta";

type Network = "facebook" | "instagram";

/**
 * Publie une offre sur Facebook et Instagram.
 * Un réseau déjà publié n'est jamais republié (pas de doublon) ;
 * un réseau en échec est retenté seulement si `retry` est vrai.
 * Utilise la clé serveur : à n'appeler qu'après avoir vérifié que la personne est de l'équipe.
 */
export async function publishJobToSocial(jobId: string, { retry = false } = {}) {
  const supabase = createAdminClient();
  const { data: job } = await supabase
    .from("jobs")
    .select("id, slug, status, title, city, country_code, positions, category, social_caption, social_image_path")
    .eq("id", jobId)
    .maybeSingle();
  if (!job || job.status !== "published") return;

  const { data: existing } = await supabase.from("job_social_posts").select("network, status, updated_at").eq("job_id", jobId);
  // Un envoi « en cours » depuis plus de 5 minutes a été interrompu : on peut le retenter.
  const stale = Date.now() - 5 * 60 * 1000;
  const state = new Map(
    (existing ?? []).map((r) => [
      r.network as Network,
      r.status === "pending" && new Date(r.updated_at).getTime() < stale ? "failed" : (r.status as string),
    ]),
  );

  const caption = job.social_caption?.trim() || buildCaption(job as unknown as JobRow);
  const image = posterUrl(job.social_image_path);

  const run = async (network: Network, post: () => Promise<PostResult | null>) => {
    const current = state.get(network);
    if (current === "published" || current === "pending") return;
    if (current && !retry) return;

    // Réserve la ligne avant d'appeler Meta : deux enregistrements rapprochés ne publient pas deux fois.
    if (current) {
      const { data } = await supabase
        .from("job_social_posts")
        .update({ status: "pending", error: null })
        .eq("job_id", jobId)
        .eq("network", network)
        .neq("status", "published")
        .or(`status.neq.pending,updated_at.lt.${new Date(stale).toISOString()}`)
        .select("id");
      if (!data?.length) return;
    } else {
      const { error } = await supabase.from("job_social_posts").insert({ job_id: jobId, network, status: "pending" });
      if (error) return; // déjà réservée par un autre envoi
    }

    const result = await post();
    await supabase
      .from("job_social_posts")
      .update(
        result === null
          ? { status: "skipped", error: "Pas d'affiche : Instagram n'accepte que les publications avec image." }
          : result.ok
            ? { status: "published", external_id: result.id, permalink: result.permalink, error: null }
            : { status: "failed", error: result.error.slice(0, 500) },
      )
      .eq("job_id", jobId)
      .eq("network", network);
  };

  await Promise.all([
    run("facebook", () => postToFacebook({ imageUrl: image, caption, link: jobLink(job.slug) })),
    run("instagram", async () => (image ? postToInstagram({ imageUrl: image, caption }) : null)),
  ]);
}
