import { NextResponse } from "next/server";
import { getStaff } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

/**
 * Ouvre le CV d'une candidature par un lien temporaire (2 minutes), jamais public.
 * Réservé à l'équipe ; chaque ouverture est inscrite au journal.
 * ?download=1 pour télécharger au lieu d'afficher.
 */
export async function GET(request: Request, { params }: RouteContext<"/admin/cv/[id]">) {
  const staff = await getStaff();
  if (!staff) return new NextResponse("Accès refusé", { status: 403 });

  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new NextResponse("Introuvable", { status: 404 });
  const download = new URL(request.url).searchParams.get("download") === "1";

  const supabase = await createClient();
  const { data: app } = await supabase.from("applications").select("cv_path, full_name").eq("id", id).maybeSingle();
  if (!app) return new NextResponse("Introuvable", { status: 404 });

  const ext = app.cv_path.split(".").pop() ?? "pdf";
  const fileName = `CV ${app.full_name}.${ext}`.replace(/[\\/:*?"<>|]/g, "");
  const { data, error } = await supabase.storage
    .from("cvs")
    .createSignedUrl(app.cv_path, 120, download ? { download: fileName } : undefined);
  if (error || !data) return new NextResponse("CV introuvable dans le stockage", { status: 404 });

  await supabase.from("application_events").insert({
    application_id: id,
    actor_id: staff.id,
    action: download ? "cv_download" : "cv_view",
    details: {},
  });

  const response = NextResponse.redirect(data.signedUrl, 303);
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
