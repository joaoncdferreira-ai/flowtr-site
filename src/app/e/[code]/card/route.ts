import type { NextRequest } from "next/server";
import { CARD_MS } from "@/lib/patience";
import { drawTeamCard, fetchTeamPicture, pictureVersion } from "@/lib/team-picture";
import { fetchTeamPreview, normalizeTeamCode } from "@/lib/team-preview";

// The picture of a team invite's link card: /e/<code>/card?v=<version>. Only for a
// team that has one; the page doesn't point here for the others. Each picture has
// this one address, so it is drawn once an hour at most, however many ask for it.

type CardProps = { params: Promise<{ code: string }> };

export async function GET(request: NextRequest, { params }: CardProps) {
  const { code } = await params;
  const url = code === normalizeTeamCode(code) ? (await fetchTeamPreview(code, CARD_MS))?.imageUrl : null;
  const current = url && request.nextUrl.search === `?v=${pictureVersion(url)}`;
  const picture = current ? await fetchTeamPicture(url) : null;
  if (!picture) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(await drawTeamCard(picture)), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
