import { Save } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Badge, btn, Card, Empty, field, PageTitle, Skeleton } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin/auth";
import { formatDate, formatDateTime } from "@/lib/admin/labels";
import { isAdmin, listTeam, teamRoleLabel, teamRoles, type TeamMember } from "@/lib/admin/team";
import { updateMember } from "@/lib/admin/team-actions";

export const metadata: Metadata = { title: "Équipe" };

const roleTone: Record<TeamMember["role"], string> = {
  admin: "bg-navy-900 text-white",
  recruiter: "bg-emerald-100 text-emerald-800",
  employer: "bg-rose-100 text-rose-700",
};

export default function TeamPage() {
  return (
    <>
      <PageTitle
        title="Équipe"
        subtitle="Les comptes qui peuvent se connecter et leur accès à l'admin. Réservé aux administrateurs."
      />
      <Suspense fallback={<Skeleton rows={5} />}>
        <Team />
      </Suspense>
    </>
  );
}

async function Team() {
  const staff = await requireStaff();
  if (!isAdmin(staff)) {
    return (
      <div className="mt-8">
        <Empty>Cette page est réservée aux administrateurs.</Empty>
      </div>
    );
  }

  const members = await listTeam();
  const pending = members.filter((m) => m.role === "employer");
  const team = members.filter((m) => m.role !== "employer");

  return (
    <>
      <Card className="mt-8 text-sm leading-6 text-ink">
        <p>
          <strong>Ajouter quelqu&apos;un :</strong> créez son compte dans Supabase (Authentication → Users → Add user). Il
          apparaît ici en « Sans accès à l&apos;admin » : choisissez <strong>Recruteur</strong> puis enregistrez.
        </p>
        <p className="mt-2 text-muted">
          Recruteur : candidatures, CV, offres, messages et clients. Administrateur : tout, plus cette page et la purge des
          anciennes données.
        </p>
      </Card>

      {pending.length > 0 && (
        <section className="mt-8">
          <h2 className="font-semibold text-navy-900">
            En attente d&apos;accès <span className="ml-1 rounded-full bg-rose-600 px-2 text-xs text-white">{pending.length}</span>
          </h2>
          <ul className="mt-3 space-y-3">
            {pending.map((m) => (
              <MemberRow key={m.id} member={m} self={m.id === staff.id} />
            ))}
          </ul>
        </section>
      )}

      <section className="mt-8">
        <h2 className="font-semibold text-navy-900">Membres de l&apos;équipe</h2>
        <ul className="mt-3 space-y-3">
          {team.map((m) => (
            <MemberRow key={m.id} member={m} self={m.id === staff.id} />
          ))}
        </ul>
      </section>
    </>
  );
}

function MemberRow({ member: m, self }: { member: TeamMember; self: boolean }) {
  return (
    <li className="rounded-2xl bg-white p-5 ring-1 ring-line">
      <form key={`${m.role}|${m.name ?? ""}`} action={updateMember} className="flex flex-col gap-4 lg:flex-row lg:items-end">
        <input type="hidden" name="id" value={m.id} />
        <div className="min-w-0 lg:w-72">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-semibold text-navy-900">{m.email}</p>
            {self && <Badge tone="bg-gold-100 text-gold-700">Vous</Badge>}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
            <Badge tone={roleTone[m.role]}>{teamRoleLabel[m.role]}</Badge>
            <span>créé le {formatDate(m.createdAt)}</span>
            <span>· {m.lastSignInAt ? `dernière connexion ${formatDateTime(m.lastSignInAt)}` : "jamais connecté"}</span>
            {!m.confirmed && <span className="text-rose-700">· e-mail non confirmé</span>}
          </div>
        </div>
        <label className="flex-1 text-sm font-semibold text-navy-900">
          Nom affiché
          <input name="name" defaultValue={m.name ?? ""} placeholder="Prénom Nom" maxLength={120} className={field} />
        </label>
        <label className="text-sm font-semibold text-navy-900 lg:w-60">
          Accès
          <select name="role" defaultValue={m.role} disabled={self} className={field}>
            {teamRoles.map((r) => (
              <option key={r} value={r}>
                {teamRoleLabel[r]}
              </option>
            ))}
          </select>
          {/* Un champ désactivé n'est pas envoyé : on garde son propre rôle. */}
          {self && <input type="hidden" name="role" value={m.role} />}
        </label>
        <button type="submit" className={btn.primary}>
          <Save aria-hidden className="size-4" />
          Enregistrer
        </button>
      </form>
    </li>
  );
}
