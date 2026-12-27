"use client";

import { Briefcase, Building2, ExternalLink, Inbox, LayoutDashboard, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard, exact: true },
  { href: "/admin/applications", label: "Candidatures", icon: Users },
  { href: "/admin/jobs", label: "Offres", icon: Briefcase },
  { href: "/admin/messages", label: "Messages", icon: Inbox },
  { href: "/admin/clients", label: "Clients", icon: Building2 },
];

/** Visible seulement des administrateurs. */
const adminItems = [{ href: "/admin/team", label: "Équipe", icon: ShieldCheck, exact: false }];

/** Menu avec la page en cours mise en évidence. */
export function AdminNav({ isAdmin = false }: { isAdmin?: boolean }) {
  return <AdminNavLinks pathname={usePathname()} isAdmin={isAdmin} />;
}

/** Même menu, sans page active : affiché le temps que l'adresse soit connue. */
export function AdminNavLinks({ pathname, isAdmin = false }: { pathname: string; isAdmin?: boolean }) {
  return (
    <nav aria-label="Menu admin" className="flex gap-1 overflow-x-auto lg:flex-col">
      {(isAdmin ? [...items, ...adminItems] : items).map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
              active ? "bg-white/15 text-white" : "text-white/70 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon aria-hidden className="size-4.5" />
            {label}
          </Link>
        );
      })}
      <a
        href="/fr"
        target="_blank"
        rel="noopener"
        className="flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/70 hover:bg-white/10 hover:text-white lg:mt-4"
      >
        <ExternalLink aria-hidden className="size-4.5" />
        Voir le site
      </a>
    </nav>
  );
}
