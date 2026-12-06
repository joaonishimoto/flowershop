import { Flower2 } from "lucide-react";
import type { Metadata } from "next";

import { SignInForm } from "@/features/dashboard/sign-in-form";

export const metadata: Metadata = { title: "Entrar" };

export default function SignInPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="flex w-full max-w-(--c-sheet-width) flex-col gap-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex size-12 items-center justify-center rounded-lg bg-brand text-on-brand">
            <Flower2 className="size-6" aria-hidden />
          </span>
          <div>
            <h1 className="text-title font-semibold">Entrar no painel</h1>
            <p className="text-body-sm text-text-muted">
              Pedidos, produção e caixa da sua floricultura.
            </p>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-surface p-6 shadow-sm">
          <SignInForm />
        </div>
        <p className="text-center text-body-sm text-text-muted">
          Demonstração: qualquer e-mail e uma senha de 6 caracteres abrem o painel.
        </p>
      </div>
    </main>
  );
}
