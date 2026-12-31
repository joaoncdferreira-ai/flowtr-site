import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LocalizedClubsPage } from "@/components/LocalizedClubsPage";
import { clubsCopy } from "@/lib/clubs-i18n";
import { localizedPageMetadata } from "@/lib/seo";

// Only /en/clubs: each language has its own address (localePath).

type Props = { params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return [{ locale: "en" }];
}

export const metadata: Metadata = localizedPageMetadata({
  locale: "en",
  suffix: "/clubes",
  ...clubsCopy.en.meta,
});

export default async function ClubsPage({ params }: Props) {
  if ((await params).locale !== "en") notFound();
  return <LocalizedClubsPage locale="en" />;
}
