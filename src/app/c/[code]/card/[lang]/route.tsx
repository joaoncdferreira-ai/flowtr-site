import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { inviteCopy, inviteTexts, meetingTime } from "@/lib/invite-i18n";
import { fetchInvitePreview, isValidInviteCode } from "@/lib/invite-preview";
import { CARD_MS } from "@/lib/patience";
import { locales } from "@/lib/site-i18n";

// The picture of an invite's link card: /c/<code>/card/<pt|en|es>. The
// language is part of the address (never read from the request), so a stored
// copy can't be handed out in another language.

const CORAL = "#ff5733";
const BG = "#0a0a0d";

type ImageProps = { params: Promise<{ code: string; lang: string }> };

export async function GET(request: NextRequest, { params }: ImageProps) {
  const { code, lang } = await params;
  const locale = locales.find((known) => known === lang);
  if (!locale || !isValidInviteCode(code)) {
    return new Response(null, { status: 404 });
  }
  const preview = await fetchInvitePreview(code, CARD_MS);
  const together = request.nextUrl.searchParams.get("k") === "volta";
  const { title } = inviteCopy(preview, together, locale);
  // Kept by the messaging app: always the full date.
  const when = meetingTime(preview, locale, { relative: false });

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: BG,
          color: "#f5f5f7",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 40,
            fontWeight: 700,
            letterSpacing: 8,
            color: CORAL,
          }}
        >
          FLOWTR
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: title.length > 34 ? 68 : 80,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: -1,
            }}
          >
            {title}
          </div>
          {when ? (
            <div style={{ display: "flex", marginTop: 28, fontSize: 44, color: CORAL }}>
              {when}
            </div>
          ) : null}
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#a1a1aa" }}>
          {inviteTexts[locale].imagePitch}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      // As fresh as the invite's own data.
      headers: { "Cache-Control": "public, max-age=60, s-maxage=60" },
    },
  );
}
