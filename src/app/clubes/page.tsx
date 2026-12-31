import type { Metadata } from "next";
import { LocalizedClubsPage } from "@/components/LocalizedClubsPage";
import { clubsCopy } from "@/lib/clubs-i18n";
import { localizedPageMetadata } from "@/lib/seo";

export const metadata: Metadata = localizedPageMetadata({
  locale: "pt",
  suffix: "/clubes",
  ...clubsCopy.pt.meta,
});

export default function ClubsPage() {
  return <LocalizedClubsPage locale="pt" />;
}
