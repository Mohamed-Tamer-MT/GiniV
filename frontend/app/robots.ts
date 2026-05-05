import type { MetadataRoute } from "next";

import { serverEnv } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/feed",
          "/create",
          "/saved",
          "/notifications",
          "/profile",
          "/settings",
          "/sign-in",
          "/sign-up",
        ],
      },
    ],
    sitemap: `${serverEnv.APP_URL}/sitemap.xml`,
    host: serverEnv.APP_URL,
  };
}
