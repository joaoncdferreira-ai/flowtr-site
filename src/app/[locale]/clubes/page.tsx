import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LocalizedClubsPage } from "@/components/LocalizedClubsPage";
import { clubsCopy } from "@/lib/clubs-i18n";
import { localizedPageMetadata } from "@/lib/seo";

// Only /es/clubes: each language has its own address (localePath).

type Props = { params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return [{ locale: "es" }];
}

export const metadata: Metadata = localizedPageMetadata({
  locale: "es",
  suffix: "/clubes",
  ...clubsCopy.es.meta,
});

export default async function ClubsPage({ params }: Props) {
  if ((await params).locale !== "es") notFound();
  return <LocalizedClubsPage locale="es" />;
}
