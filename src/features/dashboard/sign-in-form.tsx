"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/design-system/components/button";
import { Field } from "@/design-system/components/field";
import { Input } from "@/design-system/components/input";
import { routes } from "@/lib/routes";

const schema = z.object({
  email: z.email("Informe um e-mail válido"),
  password: z.string().min(6, "A senha tem pelo menos 6 caracteres"),
});

/** Visual sign-in only: there is no account yet, so any valid input opens the dashboard. */
export function SignInForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit(() => router.push(routes.dashboard))}
      className="flex flex-col gap-4"
    >
      <Field label="E-mail" error={errors.email?.message}>
        {(field) => (
          <Input
            placeholder="voce@floricultura.com.br"
            {...field}
            type="email"
            autoComplete="email"
            {...register("email")}
          />
        )}
      </Field>
      <Field label="Senha" error={errors.password?.message}>
        {(field) => (
          <Input
            placeholder="Sua senha"
            {...field}
            type="password"
            autoComplete="current-password"
            {...register("password")}
          />
        )}
      </Field>
      <Button type="submit" size="lg" disabled={isSubmitting}>
        Entrar
      </Button>
    </form>
  );
}
