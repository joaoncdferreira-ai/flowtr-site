// The functions behind the invites are nearly always asleep, and a chat asks for a link's
// card only once. On 31/12/2026 the first to ask, in WhatsApp, got a card with no name.
// Run: npm test
import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { registerHooks } from "node:module";
import { test } from "node:test";

// The site's files call each other «@/…», which only its compiler understands.
registerHooks({
  resolve: (name, context, next) =>
    next(name.startsWith("@/") ? new URL(`../src/${name.slice(2)}.ts`, import.meta.url).href : name, context),
});
const { fetchInvitePreview } = await import("../src/lib/invite-preview.ts");
const { patienceWith } = await import("../src/lib/patience.ts");
const { fetchTeamPreview } = await import("../src/lib/team-preview.ts");

const WHATSAPP = "WhatsApp/2.24.6.77 A";
const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";

test("the card of an invite waits for a server that was asleep; a person gets the page as soon as always", async (t) => {
  const ASLEEP_MS = 6000;
  const server = createServer((request, response) => {
    const answer = request.url.startsWith("/team")
      ? { ok: true, name: "Ribeira Runners", kind: "club", memberCount: 26, imageUrl: "https://example.com/a.jpg" }
      : { ok: true, kind: "duel", firstName: "Mariana", active: true };
    setTimeout(() => response.end(JSON.stringify(answer)), ASLEEP_MS);
  }).listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.closeAllConnections() ?? server.close());
  process.env.TEAM_PREVIEW_URL = `http://127.0.0.1:${server.address().port}/team`;
  process.env.INVITE_PREVIEW_URL = `http://127.0.0.1:${server.address().port}/invite`;

  const began = performance.now();
  const answered = async (asked) => ({ answer: await asked, after: performance.now() - began });
  const ask = (userAgent) => [
    answered(fetchTeamPreview("ABC234", patienceWith(userAgent))),
    answered(fetchInvitePreview("DEF567", patienceWith(userAgent))),
  ];
  const [team, invite, teamForPerson, inviteForPerson] = await Promise.all([...ask(WHATSAPP), ...ask(IPHONE)]);
  assert.equal(team.answer?.name, "Ribeira Runners");
  assert.equal(team.answer?.imageUrl, "https://example.com/a.jpg");
  assert.equal(invite.answer?.firstName, "Mariana");
  for (const { answer, after } of [teamForPerson, inviteForPerson]) {
    assert.equal(answer, null);
    assert.ok(after < 2900, `a person waited ${Math.round(after)} ms`);
  }
});

test("only who makes the card of a link waits longer, never somebody reading it", () => {
  const cards = [
    WHATSAPP,
    "WhatsApp/2.23.20.0 i",
    "WhatsApp/2", // Signal says it is WhatsApp
    "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)", // Messenger and Instagram too
    // iMessage
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_11_1) AppleWebKit/601.2.4 (KHTML, like Gecko) Version/9.0.1 Safari/601.2.4 facebookexternalhit/1.1 Facebot Twitterbot/1.0",
    "TelegramBot (like TwitterBot)",
    "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)",
    "Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)",
    "LinkedInBot/1.0 (compatible; Mozilla/5.0; Apache-HttpClient +http://www.linkedin.com)",
    "Mozilla/5.0 (Windows NT 6.1; WOW64) SkypeUriPreview Preview/0.5", // Teams
  ];
  const people = [
    IPHONE,
    "Mozilla/5.0 (Linux; Android 15; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36",
    // Links opened inside other apps.
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36 WhatsApp/2.24.6.77",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/500.0.0.0]",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 350.0.0.0",
    "Dart/3.10 (dart:io)",
    "",
  ];
  for (const userAgent of cards) assert.ok(patienceWith(userAgent) >= 6500, userAgent);
  for (const userAgent of people) assert.equal(patienceWith(userAgent), 2500, userAgent);
});
