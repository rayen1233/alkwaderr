import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Connexion" };

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="flex justify-center">
          <Image src="/brand/logo-alkawader.png" alt="Alkwader Recruitment" width={145} height={64} priority className="h-16 w-auto" />
        </div>
        <div className="mt-8 rounded-3xl bg-white p-8 shadow-[0_20px_60px_-20px_rgba(11,39,69,0.25)] ring-1 ring-line">
          <h1 className="font-display text-3xl font-semibold text-navy-900">Espace équipe</h1>
          <p className="mt-2 text-sm text-muted">Connectez-vous pour gérer les offres et les candidatures.</p>
          <Suspense>
            <ForbiddenNotice searchParams={searchParams} />
          </Suspense>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}

async function ForbiddenNotice({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const { error } = await searchParams;
  if (error !== "forbidden") return null;
  return (
    <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
      Ce compte n&apos;a pas accès à l&apos;espace équipe. Demandez à un administrateur de vous donner les droits.
    </p>
  );
}
