"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Feedback } from "@/components/ui/feedback";
import { Field } from "@/components/ui/field";
import { login, register } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/types";
import { authHref } from "@/lib/auth-navigation";
import { useSession } from "./session-provider";

type AuthField = "name" | "email" | "password" | "password_confirmation";
const authFields: AuthField[] = ["name", "email", "password", "password_confirmation"];

type FormProblems = {
  fields?: Partial<Record<AuthField, string>>;
  message?: string;
};

function errorProblems(error: unknown): FormProblems {
  if (error instanceof ApiError) {
    if (error.status === 422) {
      const fields: NonNullable<FormProblems["fields"]> = {};
      for (const field of authFields) {
        const message = error.errors?.[field]?.[0];
        if (message) fields[field] = message;
      }
      return Object.keys(fields).length ? { fields } : { message: error.message };
    }
    if (error.status === 429) return { message: "Too many attempts. Wait a minute and try again." };
    if (error.status === 419) return { message: "Your session couldn’t be refreshed. Reload the page and try again." };
    if (error.kind === "csrf") {
      return { message: "The sign-in cookie is unavailable. Check that cookies are enabled and reload this page." };
    }
  }

  return { message: "The request couldn’t be completed. Try again." };
}

export function AuthForm({ mode, destination }: { mode: "login" | "register"; destination: string }) {
  const registering = mode === "register";
  const title = registering ? "Create an account" : "Log in";
  const { session, refresh } = useSession();
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const submitting = useRef(false);
  const [pending, setPending] = useState(false);
  const [problems, setProblems] = useState<FormProblems>();

  useEffect(() => {
    if (session.status === "signed-in") router.replace(destination);
  }, [destination, router, session.status]);

  useEffect(() => {
    if (!problems) return;
    const field = authFields.find((name) => problems.fields?.[name]);
    const input = field ? form.current?.elements.namedItem(field) : null;
    if (input instanceof HTMLInputElement) input.focus();
    else summary.current?.focus();
  }, [problems]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;

    const data = new FormData(event.currentTarget);
    const emailInput = event.currentTarget.elements.namedItem("email") as HTMLInputElement;
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const confirmation = String(data.get("password_confirmation") ?? "");
    const fields: NonNullable<FormProblems["fields"]> = {};

    if (!email || emailInput.validity.typeMismatch || email.length > 255) {
      fields.email = "Enter a valid email address.";
    }
    if (!password) fields.password = "Enter your password.";

    if (registering) {
      if (!name || name.length > 255) fields.name = "Enter a name of up to 255 characters.";
      if (password && Array.from(password).length < 8) fields.password = "Use at least eight characters.";
      if (new TextEncoder().encode(password).length > 72) fields.password = "Use a password of up to 72 bytes.";
      if (password.includes("\0")) fields.password = "The password contains an unsupported character.";
      if (!confirmation || confirmation !== password) fields.password_confirmation = "Enter the same password again.";
    }

    if (Object.keys(fields).length) {
      setProblems({ fields });
      return;
    }

    submitting.current = true;
    setPending(true);
    setProblems(undefined);
    try {
      try {
        if (registering) await register({ name, email, password, password_confirmation: confirmation });
        else await login({ email, password });
      } catch (error) {
        // Laravel redirects auth requests when another tab has already signed in.
        if (error instanceof ApiError && error.kind === "redirect" && await refresh()) return;
        throw error;
      }

      if (!await refresh()) {
        setProblems({ message: "The session couldn’t be started. Check that cookies are enabled and try again." });
      }
    } catch (error) {
      setProblems(errorProblems(error));
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  return (
    <section aria-labelledby="auth-title" className="w-full max-w-md rounded-2xl border bg-card p-5 sm:p-8">
      <h1 id="auth-title" className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
      {session.status === "loading" || session.status === "signed-in" ? (
        <p role="status" className="mt-4 text-muted-foreground">
          {session.status === "signed-in" ? "Returning to the marketplace…" : "Checking your session…"}
        </p>
      ) : (
        <>
          <p className="mt-2 text-sm text-muted-foreground">
            {registering ? "Already have an account?" : "New to the marketplace?"}{" "}
            <Link
              href={authHref(registering ? "/login" : "/register", destination)}
              className="font-semibold text-primary underline-offset-4 hover:underline"
            >
              {registering ? "Log in" : "Create an account"}
            </Link>
          </p>
          <form ref={form} onSubmit={submit} method="post" noValidate className="mt-6 grid gap-4">
            {problems?.message && (
              <div ref={summary} tabIndex={-1}>
                <Feedback title={problems.message} variant="error" announce />
              </div>
            )}
            {registering && (
              <Field id={`${mode}-name`} name="name" label="Name" autoComplete="name" required maxLength={255} error={problems?.fields?.name} />
            )}
            <Field id={`${mode}-email`} name="email" label="Email" type="email" autoComplete="email" required maxLength={255} error={problems?.fields?.email} />
            <Field
              id={`${mode}-password`} name="password" label="Password" type="password"
              autoComplete={registering ? "new-password" : "current-password"} required
              description={registering ? "Use at least eight characters." : undefined} error={problems?.fields?.password}
            />
            {registering && (
              <Field
                id={`${mode}-confirmation`} name="password_confirmation" label="Confirm password"
                type="password" autoComplete="new-password" required error={problems?.fields?.password_confirmation}
              />
            )}
            <Button type="submit" pending={pending} className="mt-1">
              {pending ? (registering ? "Creating account…" : "Logging in…") : title}
            </Button>
          </form>
        </>
      )}
    </section>
  );
}
