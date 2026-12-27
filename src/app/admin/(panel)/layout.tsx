import { LogOut } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { AdminNav, AdminNavLinks } from "@/components/admin/admin-nav";
import { requireStaff } from "@/lib/admin/auth";
import { logout } from "@/lib/admin/session-actions";

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="bg-navy-950 px-4 py-4 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:py-6">
        <div className="flex items-center justify-between gap-3 lg:block">
          <Link href="/admin" className="inline-flex items-center rounded-xl bg-white px-3 py-2">
            <Image src="/brand/logo-alkawader.png" alt="Alkwader Recruitment" width={73} height={32} className="h-8 w-auto" />
          </Link>
          <p className="text-xs font-semibold tracking-widest text-gold-300 uppercase lg:mt-4 lg:px-3">Espace équipe</p>
        </div>
        <div className="mt-4 lg:mt-6">
          <Suspense fallback={<AdminNavLinks pathname="" />}>
            <StaffNav />
          </Suspense>
        </div>
        <div className="mt-4 border-t border-white/10 pt-4 lg:mt-auto">
          <Suspense fallback={<div className="h-10 animate-pulse rounded-xl bg-white/10" />}>
            <CurrentStaff />
          </Suspense>
        </div>
      </aside>
      <main className="min-w-0 px-4 py-8 sm:px-8 lg:py-10">{children}</main>
    </div>
  );
}

async function StaffNav() {
  const staff = await requireStaff();
  return <AdminNav isAdmin={staff.role === "admin"} />;
}

async function CurrentStaff() {
  const staff = await requireStaff();
  return (
    <div className="flex items-center justify-between gap-3 px-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{staff.name}</p>
        <p className="text-xs text-white/60">{staff.role === "admin" ? "Administrateur" : "Recruteur"}</p>
      </div>
      <form action={logout}>
        <button
          type="submit"
          title="Se déconnecter"
          className="flex size-9 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
        >
          <LogOut aria-hidden className="size-4" />
          <span className="sr-only">Se déconnecter</span>
        </button>
      </form>
    </div>
  );
}
