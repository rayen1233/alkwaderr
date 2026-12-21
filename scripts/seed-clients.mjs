// Importe les clients du portfolio (supabase/seed/clients.json + logos) dans Supabase.
// Ne recrée pas un client déjà présent (même nom). Usage : node scripts/seed-clients.mjs
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

process.loadEnvFile(".env.local");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SECRET_KEY doivent être dans .env.local");

const supabase = createClient(url, key, { auth: { persistSession: false } });
const dir = "supabase/seed";
const list = JSON.parse(fs.readFileSync(path.join(dir, "clients.json"), "utf8"));

const { data: existing, error } = await supabase.from("clients").select("name");
if (error) throw new Error(`Table clients inaccessible (migration appliquée ?) : ${error.message}`);
const known = new Set(existing.map((c) => c.name.toLowerCase()));

let added = 0;
for (const [i, c] of list.entries()) {
  if (known.has(c.name.toLowerCase())) continue;
  const { data: row, error: insertError } = await supabase
    .from("clients")
    .insert({ name: c.name, country_code: c.country, sort_order: (i + 1) * 10, visible: true })
    .select("id")
    .single();
  if (insertError) throw new Error(`${c.name} : ${insertError.message}`);

  if (c.file) {
    const logoPath = `${row.id}/${c.file}`;
    const { error: uploadError } = await supabase.storage
      .from("client-logos")
      .upload(logoPath, fs.readFileSync(path.join(dir, "client-logos", c.file)), {
        contentType: "image/webp",
        cacheControl: "31536000",
      });
    if (uploadError) throw new Error(`Logo de ${c.name} : ${uploadError.message}`);
    await supabase.from("clients").update({ logo_path: logoPath }).eq("id", row.id);
  }
  added++;
}
console.log(`${added} client(s) ajouté(s), ${list.length - added} déjà présent(s).`);
