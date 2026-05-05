import type { Metadata } from "next";
import type { ReactNode } from "react";

import "@/app/globals.css";

import { AppProviders } from "@/components/providers/app-providers";
import { siteConfig, serverEnv } from "@/lib/env";

export const metadata: Metadata = {
  metadataBase: new URL(serverEnv.APP_URL),
  applicationName: siteConfig.name,
  title: {
    default: `${siteConfig.name} | AI-native photo and video platform`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [
    "giniV",
    "AI media platform",
    "photo sharing app",
    "video sharing platform",
    "creator publishing",
    "semantic media discovery",
    "social media startup",
  ],
  authors: [{ name: "giniV" }],
  creator: "giniV",
  publisher: "giniV",
  category: "technology",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: ["/icon.svg"],
    apple: [{ url: "/apple-icon" }],
  },
  openGraph: {
    type: "website",
    url: "/",
    title: `${siteConfig.name} | AI-native photo and video platform`,
    description: siteConfig.description,
    siteName: siteConfig.name,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "giniV product preview card",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} | AI-native photo and video platform`,
    description: siteConfig.description,
    images: ["/twitter-image"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: siteConfig.name,
              url: serverEnv.APP_URL,
              description: siteConfig.description,
              applicationCategory: "SocialNetworkingApplication",
              potentialAction: {
                "@type": "SearchAction",
                target: `${serverEnv.APP_URL}/?q={search_term_string}`,
                "query-input": "required name=search_term_string",
              },
            }),
          }}
        />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
