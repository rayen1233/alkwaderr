import "server-only";
import { publicFileUrl } from "@/lib/images";
import { createClient } from "@/lib/supabase/server";
import { assertStaff } from "./auth";

export type AdminClient = {
  id: string;
  name: string;
  logoUrl: string | null;
  website: string | null;
  country_code: string | null;
  visible: boolean;
  sort_order: number;
};

const columns = "id, name, logo_path, website, country_code, visible, sort_order";
const toClient = ({ logo_path, ...c }: Omit<AdminClient, "logoUrl"> & { logo_path: string | null }): AdminClient => ({
  ...c,
  logoUrl: publicFileUrl("client-logos", logo_path),
});

export async function listAdminClients(): Promise<AdminClient[]> {
  await assertStaff();
  const supabase = await createClient();
  const { data, error } = await supabase.from("clients").select(columns).order("sort_order").order("created_at");
  if (error) throw new Error(error.message);
  return (data ?? []).map(toClient);
}

export async function getAdminClient(id: string): Promise<AdminClient | null> {
  await assertStaff();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("clients").select(columns).eq("id", id).maybeSingle();
  return data ? toClient(data) : null;
}
