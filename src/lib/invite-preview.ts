// Server-only data for the invite page (/c/[code]) and its link preview. It
// comes from the `invitePreview` Cloud Function, which only ever returns the
// inviter's first name and app language and the invite's public details.
// What is said with it lives in `invite-i18n.ts`.

import { cache } from "react";
import { siteLanguage } from "@/lib/invite-i18n";
import type { Locale } from "@/lib/site-i18n";

export type InviteKind = "target" | "together" | "friendly" | "duel" | "group" | "other";

export type InvitePreview = {
  kind: InviteKind;
  firstName: string;
  meetAtMillis: number | null;
  timeZone: string;
  active: boolean;
  /** The inviter's language in the app; null when the server doesn't know it. */
  language: Locale | null;
  /** The code is unknown (the function answered 404). */
  missing?: boolean;
};

const DEFAULT_PREVIEW_URL =
  "https://europe-west1-flowtr-bfa58.cloudfunctions.net/invitePreview";
const DEFAULT_TIME_ZONE = "Europe/Lisbon";
const KINDS: readonly InviteKind[] = ["target", "together", "friendly", "duel", "group", "other"];

export function isValidInviteCode(code: string) {
  return /^[A-Za-z0-9_-]{1,64}$/.test(code);
}

function validTimeZone(tz: unknown): string {
  if (typeof tz !== "string" || !tz) return DEFAULT_TIME_ZONE;
  try {
    new Intl.DateTimeFormat("pt-PT", { timeZone: tz });
    return tz;
  } catch {
    return DEFAULT_TIME_ZONE;
  }
}

/**
 * Fetches the invite's public preview, waiting `patience` ms at most
 * (`patience.ts`). Never throws: any failure (timeout, unknown code, malformed
 * body) returns null and the page falls back to the generic copy.
 * `INVITE_PREVIEW_URL` overrides the endpoint for local tests.
 */
export const fetchInvitePreview = cache(
  async (code: string, patience: number): Promise<InvitePreview | null> => {
    if (!isValidInviteCode(code)) return null;
    const base = process.env.INVITE_PREVIEW_URL || DEFAULT_PREVIEW_URL;
    try {
      const url = `${base}${base.includes("?") ? "&" : "?"}code=${encodeURIComponent(code)}`;
      const res = await fetch(url, {
        next: { revalidate: 60 },
        signal: AbortSignal.timeout(patience),
      });
      if (res.status === 404) {
        // Known not to exist: say so, instead of guessing what it was.
        return { kind: "other", firstName: "", meetAtMillis: null, timeZone: DEFAULT_TIME_ZONE, active: false, language: null, missing: true };
      }
      if (!res.ok) return null;
      const body = (await res.json()) as Record<string, unknown>;
      if (body?.ok !== true) return null;
      const kind = KINDS.includes(body.kind as InviteKind)
        ? (body.kind as InviteKind)
        : "other";
      const firstName =
        typeof body.firstName === "string"
          ? body.firstName.normalize("NFC").trim().slice(0, 40)
          : "";
      // A time already gone is not shown (the invite may still be open).
      const meetAtMillis =
        typeof body.meetAtMillis === "number" &&
        Number.isFinite(body.meetAtMillis) &&
        body.meetAtMillis > Date.now()
          ? body.meetAtMillis
          : null;
      return {
        kind,
        firstName,
        meetAtMillis,
        timeZone: validTimeZone(body.timeZone),
        active: body.active !== false,
        language: siteLanguage(body.language),
      };
    } catch {
      return null;
    }
  },
);
