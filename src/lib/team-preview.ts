// Server-only data for the team invite page (/e/[code]) and its link preview.
// It comes from the `teamInvitePreview` Cloud Function, which only returns the
// team's public facts (name, kind, size, month place, picture, language) and never
// a member's name. What is said with it lives in `invite-i18n.ts`.

import { cache } from "react";
import { siteLanguage } from "@/lib/invite-i18n";
import type { Locale } from "@/lib/site-i18n";

export type TeamPreview = {
  name: string;
  kind: "club" | "company";
  memberCount: number;
  monthRank: number | null;
  /** Where the app keeps the team's picture; only `team-picture.ts` goes there. */
  imageUrl: string | null;
  /** The app language of who created the team; null when it isn't known. */
  language: Locale | null;
  /** The code is unknown (the function answered 404). */
  missing?: boolean;
};

const DEFAULT_PREVIEW_URL =
  "https://europe-west1-flowtr-bfa58.cloudfunctions.net/teamInvitePreview";

/** Team codes: 6 characters, no 0/O/1/I/L. */
export function normalizeTeamCode(raw: string): string | null {
  const code = raw.replace(/[\s-]/g, "").toUpperCase();
  return /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/.test(code) ? code : null;
}

/**
 * Fetches the team's public preview, waiting `patience` ms at most (`patience.ts`).
 * Never throws: any failure returns null and the page shows the generic copy.
 * `TEAM_PREVIEW_URL` overrides the endpoint for local tests.
 */
export const fetchTeamPreview = cache(async (code: string, patience: number): Promise<TeamPreview | null> => {
  const base = process.env.TEAM_PREVIEW_URL || DEFAULT_PREVIEW_URL;
  try {
    const url = `${base}${base.includes("?") ? "&" : "?"}code=${encodeURIComponent(code)}`;
    const res = await fetch(url, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(patience),
    });
    if (res.status === 404) return { name: "", kind: "club", memberCount: 0, monthRank: null, imageUrl: null, language: null, missing: true };
    if (!res.ok) return null;
    const body = (await res.json()) as Record<string, unknown>;
    if (body?.ok !== true || typeof body.name !== "string") return null;
    return {
      // Exactly as the team wrote it (only Unicode-normalized for drawing).
      name: body.name.normalize("NFC").trim().slice(0, 30),
      kind: body.kind === "company" ? "company" : "club",
      memberCount: typeof body.memberCount === "number" ? Math.max(0, Math.floor(body.memberCount)) : 0,
      monthRank:
        typeof body.monthRank === "number" && body.monthRank >= 1 ? Math.floor(body.monthRank) : null,
      imageUrl: typeof body.imageUrl === "string" ? body.imageUrl : null,
      language: siteLanguage(body.language),
    };
  } catch {
    return null;
  }
});
