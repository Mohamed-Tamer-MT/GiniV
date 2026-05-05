"use client";

import type { Route } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Clapperboard, ShieldCheck, Sparkles } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { SiteLogo } from "@/components/shared/site-logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  signInFormSchema,
  signUpFormSchema,
  type SignInFormValues,
  type SignUpFormValues,
} from "@/lib/forms/schemas";
import { getErrorMessage } from "@/lib/api/fetcher";
import {
  useSignInMutation,
  useSignUpMutation,
} from "@/features/auth/hooks/use-auth-mutations";

const sellingPoints = [
  {
    title: "Media-first design",
    description: "Publishing and browsing are framed like a product, not a prototype.",
    icon: Clapperboard,
  },
  {
    title: "Reliable auth",
    description: "Sessions persist cleanly with server-owned cookies and protected routing.",
    icon: ShieldCheck,
  },
  {
    title: "AI-native path",
    description: "The shell is prepared for recommendations, moderation, and semantic discovery.",
    icon: Sparkles,
  },
];

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  return (
    <div className="mx-auto grid min-h-screen max-w-[1500px] gap-8 px-4 py-4 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
      <section className="surface-hero flex flex-col justify-between overflow-hidden p-6 sm:p-8 lg:p-10">
        <div className="space-y-8">
          <SiteLogo />
          <div className="space-y-5">
            <span className="editorial-kicker">Premium creator release</span>
            <h1 className="max-w-xl font-display text-5xl leading-none tracking-[-0.06em] text-balance text-foreground">
              {mode === "sign-in"
                ? "Return to a cleaner, faster publishing experience."
                : "Create your giniV account and launch the serious frontend."}
            </h1>
            <p className="max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
              A refined auth surface matters because it sets the tone for the rest of the
              product. This flow uses typed validation, durable session handling, and a
              brand system that already feels launch-ready.
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-4">
          {sellingPoints.map((point) => {
            const Icon = point.icon;

            return (
              <div key={point.title} className="rounded-[1.5rem] bg-background/72 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-[1.2rem] bg-accent/10 text-accent">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{point.title}</p>
                    <p className="text-sm text-muted-foreground">{point.description}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="flex items-center justify-center">
        {mode === "sign-in" ? <SignInCard /> : <SignUpCard />}
      </section>
    </div>
  );
}

function SignInCard() {
  const mutation = useSignInMutation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = resolveRedirectTarget(searchParams.get("next"));

  const form = useForm<SignInFormValues>({
    resolver: zodResolver(signInFormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const submit = form.handleSubmit(async (values) => {
    try {
      await mutation.mutateAsync(values);
      toast.success("Welcome back to giniV.");
      router.replace(redirectTarget);
      router.refresh();
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to sign in right now."));
    }
  });

  return (
    <Card className="w-full max-w-xl p-6 sm:p-8">
      <div className="space-y-3">
        <span className="editorial-kicker">Sign in</span>
        <h2 className="font-display text-4xl tracking-[-0.05em] text-foreground">
          Access your workspace
        </h2>
        <p className="text-sm leading-7 text-muted-foreground">
          Use the same JWT-backed account from the existing FastAPI backend.
        </p>
      </div>

      <form className="mt-8 space-y-5" onSubmit={submit}>
        <Field
          label="Email"
          htmlFor="sign-in-email"
          error={form.formState.errors.email?.message}
        >
          <Input id="sign-in-email" type="email" {...form.register("email")} />
        </Field>

        <Field
          label="Password"
          htmlFor="sign-in-password"
          error={form.formState.errors.password?.message}
        >
          <Input
            id="sign-in-password"
            type="password"
            autoComplete="current-password"
            {...form.register("password")}
          />
        </Field>

        <Button type="submit" size="lg" className="w-full" disabled={mutation.isPending}>
          {mutation.isPending ? "Signing in..." : "Sign in"}
          {!mutation.isPending ? <ArrowRight className="h-4 w-4" /> : null}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted-foreground">
        Need an account?{" "}
        <Link href="/sign-up" className="font-medium text-foreground underline underline-offset-4">
          Create one
        </Link>
      </p>
    </Card>
  );
}

function resolveRedirectTarget(nextTarget: string | null): Route {
  const allowedRoutes = [
    "/feed",
    "/create",
    "/saved",
    "/notifications",
    "/profile",
    "/settings",
  ] as const;

  if (nextTarget && allowedRoutes.includes(nextTarget as (typeof allowedRoutes)[number])) {
    return nextTarget as Route;
  }

  return "/feed";
}

function SignUpCard() {
  const mutation = useSignUpMutation();
  const router = useRouter();

  const form = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpFormSchema),
    defaultValues: {
      displayName: "",
      email: "",
      password: "",
    },
  });

  const submit = form.handleSubmit(async (values) => {
    try {
      await mutation.mutateAsync(values);
      toast.success("Your giniV account is ready.");
      router.replace("/feed");
      router.refresh();
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to create your account."));
    }
  });

  return (
    <Card className="w-full max-w-xl p-6 sm:p-8">
      <div className="space-y-3">
        <span className="editorial-kicker">Create account</span>
        <h2 className="font-display text-4xl tracking-[-0.05em] text-foreground">
          Start publishing on giniV
        </h2>
        <p className="text-sm leading-7 text-muted-foreground">
          Create a secure account now and drop straight into the new creator-first feed.
        </p>
      </div>

      <form className="mt-8 space-y-5" onSubmit={submit}>
        <Field
          label="Display name"
          htmlFor="sign-up-display-name"
          error={form.formState.errors.displayName?.message}
        >
          <Input id="sign-up-display-name" {...form.register("displayName")} />
        </Field>

        <Field
          label="Email"
          htmlFor="sign-up-email"
          error={form.formState.errors.email?.message}
        >
          <Input id="sign-up-email" type="email" {...form.register("email")} />
        </Field>

        <Field
          label="Password"
          htmlFor="sign-up-password"
          error={form.formState.errors.password?.message}
        >
          <Input
            id="sign-up-password"
            type="password"
            autoComplete="new-password"
            {...form.register("password")}
          />
        </Field>

        <Button type="submit" size="lg" className="w-full" disabled={mutation.isPending}>
          {mutation.isPending ? "Creating account..." : "Create account"}
          {!mutation.isPending ? <ArrowRight className="h-4 w-4" /> : null}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted-foreground">
        Already registered?{" "}
        <Link href="/sign-in" className="font-medium text-foreground underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </Card>
  );
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
