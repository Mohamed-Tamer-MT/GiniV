import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Bot, Clapperboard, ShieldCheck, Sparkles } from "lucide-react";

import { SiteLogo } from "@/components/shared/site-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Home",
  description:
    "giniV is a premium AI-native platform for sharing photos and videos with a media-first product experience and a future-ready discovery architecture.",
};

const featureCards = [
  {
    title: "Editorial feed framing",
    description: "Media-first cards, deliberate whitespace, and a product voice that feels premium from day one.",
    icon: Clapperboard,
  },
  {
    title: "AI-ready foundation",
    description: "Typed seams are already in place for recommendations, semantic search, and enrichment pipelines.",
    icon: Bot,
  },
  {
    title: "Trust-conscious expansion",
    description: "The app shell already accounts for moderation, settings, analytics, and social graph growth.",
    icon: ShieldCheck,
  },
];

export default function LandingPage() {
  return (
    <div className="mx-auto min-h-screen max-w-[1400px] px-4 py-4 sm:px-6 lg:px-8">
      <header className="surface-panel flex items-center justify-between px-5 py-4 sm:px-7">
        <SiteLogo />
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost">
            <Link href="/sign-in">Sign in</Link>
          </Button>
          <Button asChild variant="accent">
            <Link href="/sign-up">Start building</Link>
          </Button>
        </div>
      </header>

      <main className="space-y-8 py-8">
        <section className="surface-hero overflow-hidden px-6 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-14">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="space-y-8">
              <Badge variant="outline" className="w-fit">
                Premium social frontend
              </Badge>
              <div className="space-y-5">
                <h1 className="max-w-4xl font-display text-5xl leading-none tracking-[-0.06em] text-balance text-foreground sm:text-6xl lg:text-7xl">
                  A serious first product surface for a media platform with larger ambitions.
                </h1>
                <p className="max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
                  giniV replaces the Streamlit MVP with a scalable, server-first Next.js
                  application tuned for creators today and AI-native discovery tomorrow.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" variant="accent">
                  <Link href="/sign-up">
                    Launch the app
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/sign-in">View auth flow</Link>
                </Button>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-3xl font-display tracking-[-0.05em] text-foreground">RSC</p>
                  <p className="text-sm text-muted-foreground">Server components by default</p>
                </div>
                <div>
                  <p className="text-3xl font-display tracking-[-0.05em] text-foreground">Typed</p>
                  <p className="text-sm text-muted-foreground">Zod-backed API contracts</p>
                </div>
                <div>
                  <p className="text-3xl font-display tracking-[-0.05em] text-foreground">Future</p>
                  <p className="text-sm text-muted-foreground">Ready for search, follows, and AI</p>
                </div>
              </div>
            </div>

            <Card className="overflow-hidden p-4 sm:p-5">
              <div className="rounded-[1.7rem] border border-border/70 bg-background/70 p-4">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.28em] text-muted-foreground">
                      Product preview
                    </p>
                    <h2 className="mt-2 font-display text-3xl tracking-[-0.05em] text-foreground">
                      Feed + composer
                    </h2>
                  </div>
                  <div className="rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
                    Live architecture
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="rounded-[1.6rem] border border-border/70 bg-card p-4 shadow-sm">
                    <div className="mb-3 flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-sm font-semibold text-primary-foreground">
                        AM
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">amira@studio.io</p>
                        <p className="text-xs text-muted-foreground">Published 2 hours ago</p>
                      </div>
                    </div>
                    <div className="aspect-[4/5] rounded-[1.5rem] bg-[linear-gradient(160deg,hsl(18_80%_73%),hsl(220_36%_34%))]" />
                    <p className="mt-3 text-sm leading-7 text-muted-foreground">
                      Media-forward cards with elegant framing and strong caption rhythm.
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-[1.1fr_0.9fr]">
                    <div className="rounded-[1.5rem] border border-dashed border-border/80 bg-background/70 p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                        Upload flow
                      </p>
                      <div className="mt-4 h-3 rounded-full bg-muted">
                        <div className="h-full w-2/3 rounded-full bg-accent" />
                      </div>
                      <p className="mt-3 text-sm text-muted-foreground">
                        Progress, previews, file validation, and clean success feedback.
                      </p>
                    </div>
                    <div className="rounded-[1.5rem] border border-border/70 bg-primary p-4 text-primary-foreground">
                      <div className="flex items-center gap-2 text-sm font-medium">
                        <Sparkles className="h-4 w-4" />
                        Future modules
                      </div>
                      <p className="mt-3 text-sm leading-7 text-primary-foreground/72">
                        Likes, comments, notifications, analytics, and semantic discovery fit into
                        the same surface model.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-3">
          {featureCards.map((feature) => {
            const Icon = feature.icon;

            return (
              <Card key={feature.title} className="p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-[1.35rem] bg-accent/10 text-accent">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-5 font-display text-3xl tracking-[-0.04em] text-foreground">
                  {feature.title}
                </h2>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {feature.description}
                </p>
              </Card>
            );
          })}
        </section>
      </main>
    </div>
  );
}
