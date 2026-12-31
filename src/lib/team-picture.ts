// Server-only: the team's picture for its invite page and for the link's card.
//
// It lives where the app keeps it, on a service that isn't ours, under an address
// with the account of whoever made the team in it. So it is always this site that
// goes there: whoever opens an invite only ever talks to flowtr.app, and that
// service never hears of the invite.

import { createHash } from "node:crypto";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import sharp from "sharp";

/** The app keeps team pictures here and nowhere else (IMAGE_RE of functions/teams.js). */
const KEPT_AT = "https://res.cloudinary.com/di3aiyu4o/";
const FETCH_TIMEOUT_MS = 1500;
const KEPT_S = 3600; // a new picture has a new address; one that is deleted is gone from here too
const SIDE = 480;
// What phones make. A drawing is a program: a few hundred bytes of SVG can keep a
// machine busy for as long as whoever wrote them likes.
const PHOTOS = new Set(["jpeg", "png", "webp", "heif"]);
const MAX_PIXELS = 16_000_000; // the app sends them 800 px wide

/**
 * Square, upright and made anew: nothing that the phone wrote in the file is left in
 * it. Null when there is no such photo, which is kept like any other answer. What may
 * be better in a moment is thrown instead: then nothing is kept, or what we had stays.
 */
const prepared = unstable_cache(
  async (address: string): Promise<string | null> => {
    const res = await fetch(address, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (res.status === 429 || res.status >= 500) throw new Error(`team picture: ${res.status}`);
    if (!res.ok) return null;
    const bytes = Buffer.from(await res.arrayBuffer());
    try {
      const file = sharp(bytes, { limitInputPixels: MAX_PIXELS });
      const { format } = await file.metadata();
      if (!format || !PHOTOS.has(format)) return null;
      const picture = await file
        .rotate()
        .resize(SIDE, SIDE, { fit: "cover" })
        .flatten({ background: "#14141a" })
        .jpeg({ quality: 82 })
        .toBuffer();
      return picture.toString("base64");
    } catch {
      return null;
    }
  },
  ["team-picture"],
  { revalidate: KEPT_S },
);

/**
 * The team's picture, ready to show; null if there is none or if anything at all
 * goes wrong with it, and then the invite is as if the team had no picture.
 */
export const fetchTeamPicture = cache(async (url: string | null | undefined): Promise<Buffer | null> => {
  if (!url || !URL.canParse(url)) return null;
  const { href } = new URL(url);
  if (!href.startsWith(KEPT_AT)) return null;
  try {
    const picture = await prepared(href);
    return picture ? Buffer.from(picture, "base64") : null;
  } catch {
    return null;
  }
});

/** What tells a team's picture from the one it had before, without saying where either is. */
export function pictureVersion(url: string) {
  return createHash("sha256").update(url).digest("hex").slice(0, 8);
}

/** The picture as the page carries it: nothing else to ask for, and so nothing that can fail later. */
export function dataUrl(picture: Buffer) {
  return `data:image/jpeg;base64,${picture.toString("base64")}`;
}

/**
 * The picture of the link's card in a chat, 1200 × 630: the team's, over itself out
 * of focus. No words: the chat writes the team's name right below.
 */
export async function drawTeamCard(picture: Buffer): Promise<Buffer> {
  const [width, height, side] = [1200, 630, 510];
  const rounded = (stroke: string) =>
    Buffer.from(
      `<svg width="${side}" height="${side}"><rect x="2" y="2" width="${side - 4}" height="${side - 4}" rx="56" ${stroke}/></svg>`,
    );
  const front = await sharp(picture)
    .resize(side, side)
    .composite([
      { input: rounded('fill="#fff"'), blend: "dest-in" },
      { input: rounded('fill="none" stroke="#ff5733" stroke-width="4"') },
    ])
    .png()
    .toBuffer();
  return sharp(picture)
    .resize(width, height, { fit: "cover" })
    .blur(36)
    .modulate({ brightness: 0.45 })
    .composite([{ input: front }])
    .jpeg({ quality: 85 })
    .toBuffer();
}
