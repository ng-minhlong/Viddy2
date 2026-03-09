import type { Metadata } from "next/types";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://viddy.app";

export function createMetadata(override: Metadata): Metadata {
  return {
    ...override,
    openGraph: {
      title: override.title ?? undefined,
      description: override.description ?? undefined,
      url: appUrl,
      images: "/banner.png",
      siteName: "Viddy",
      ...override.openGraph
    },
    twitter: {
      card: "summary_large_image",
      creator: "@Viddy",
      title: override.title ?? undefined,
      description: override.description ?? undefined,
      images: "/banner.png",
      ...override.twitter
    },
    icons: {
      icon: "/icon.svg"
    }
  };
}

export const baseUrl =
  process.env.NODE_ENV === "development"
    ? new URL("http://localhost:3000")
    : new URL(appUrl);
