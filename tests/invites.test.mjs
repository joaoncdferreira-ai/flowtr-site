// Languages and texts of the invite pages and of their link cards.
// Run: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  cardLanguage,
  inviteCard,
  inviteCopy,
  inviteTexts,
  meetingTime,
  readerLanguage,
  siteLanguage,
  teamCard,
  teamFacts,
  teamTitle,
} from "../src/lib/invite-i18n.ts";

const invite = (over = {}) => ({
  kind: "duel",
  firstName: "Ana",
  meetAtMillis: null,
  timeZone: "Europe/Lisbon",
  active: true,
  language: null,
  ...over,
});
const team = (over = {}) => ({
  name: "Hilversum Runners",
  kind: "club",
  memberCount: 26,
  monthRank: null,
  language: null,
  ...over,
});
const LANGUAGES = ["pt", "en", "es"];
const KINDS = ["target", "together", "friendly", "duel", "group", "other"];

test("the page follows the phone's languages, English for any other", () => {
  const cases = {
    "pt-PT,pt;q=0.9,en-US;q=0.8,en;q=0.7": "pt",
    "pt-BR": "pt",
    "en-GB,en;q=0.9": "en",
    "es-419,es;q=0.9,en;q=0.8": "es",
    "nl-NL,nl;q=0.9": "en",
    "nl-NL,nl;q=0.9,en-US;q=0.8,en;q=0.7": "en",
    "de-DE,de;q=0.9,fr;q=0.8": "en",
    // Their own order counts, not ours: a Catalan phone that also lists Spanish.
    "ca-ES,ca;q=0.9,es-ES;q=0.8,es;q=0.7,en;q=0.6": "es",
    "en;q=0.5, PT-pt ; q=0.9": "pt",
    "pt;q=0,en": "en",
    "ptx,esperanto": "en",
    "*": "en",
    ";;q=,,q=1;pt": "en",
    "pt;q=abc,es": "es",
  };
  for (const [header, expected] of Object.entries(cases)) {
    assert.equal(readerLanguage(header), expected, header);
  }
  for (const missing of [null, undefined, ""]) assert.equal(readerLanguage(missing), "en");
});

test("the card follows who invites, Portuguese while nobody says", () => {
  assert.equal(siteLanguage("pt-BR"), "pt");
  assert.equal(siteLanguage("es"), "es");
  for (const unknown of ["nl", "", null, undefined, 7, {}]) assert.equal(siteLanguage(unknown), null);
  assert.equal(cardLanguage(invite({ language: "en" })), "en");
  assert.equal(cardLanguage(invite()), "pt");
  assert.equal(cardLanguage(null), "pt");
});

test("the card speaks the language the link says its sender uses", () => {
  assert.equal(cardLanguage(null, "en"), "en");
  assert.equal(cardLanguage(invite(), "es"), "es");
  // What the server knows may be old: the link was written just now.
  assert.equal(cardLanguage(invite({ language: "en" }), "pt-BR"), "pt");
  // Not one of ours, or not a single value: as if the link didn't say.
  for (const odd of ["nl", "", undefined, ["en", "es"]]) {
    assert.equal(cardLanguage(invite({ language: "en" }), odd), "en");
    assert.equal(cardLanguage(invite(), odd), "pt");
  }
});

test("every card says what it is in English, and it comes first", () => {
  for (const kind of KINDS) {
    for (const firstName of ["Ana", ""]) {
      for (const together of [true, false]) {
        const preview = invite({ kind, firstName });
        const english = inviteCopy(preview, together, "en").title;
        assert.equal(inviteCard(preview, together, "en").title, english);
        for (const locale of ["pt", "es"]) {
          const card = inviteCard(preview, together, locale);
          assert.ok(card.description.startsWith(`${english} · `), card.description);
          assert.notEqual(card.title, english);
          // WhatsApp shows about 80 characters of the description.
          assert.ok(english.length <= 60, english);
        }
      }
    }
  }
  for (const locale of ["pt", "es"]) {
    assert.ok(teamCard(team(), locale).description.startsWith("Join this team on Flowtr · "));
    assert.ok(teamCard(null, locale).description.startsWith("You're invited to a Flowtr team · "));
  }
});

test("a Dutch club's card is all in English", () => {
  const now = new Date(Date.UTC(2027, 0, 15));
  const card = teamCard(team({ language: "en", monthRank: 1 }), "en", now);
  assert.equal(card.title, "Join Hilversum Runners on Flowtr");
  assert.equal(
    card.description,
    "Running club · 26 members · 1st in January · On Flowtr, your runs and walks count for you and for your team. Every month there's a new team ranking.",
  );
});

test("a Portuguese card keeps its words and adds the English line", () => {
  const meetAtMillis = Date.UTC(2027, 10, 16, 18, 30);
  assert.deepEqual(inviteCard(invite({ kind: "target", meetAtMillis }), false, "pt"), {
    title: "Ana convida-te para uma volta",
    description:
      "Ana invites you for a loop · Terça-feira, 16 de novembro, 18:30 · A Flowtr é um jogo no mapa real: corres, caminhas ou pedalas e conquistas território.",
  });
});

test("without data, only the link's own hint is used", () => {
  assert.equal(inviteCopy(null, true, "pt").title, "Convite para uma volta");
  assert.equal(inviteCopy(null, false, "en").title, "You're invited to Flowtr");
  assert.equal(inviteCopy(invite({ kind: "duel" }), true, "es").title, "Ana te reta a un duelo");
  assert.equal(teamTitle(null, "es"), "Invitación a un equipo de Flowtr");
  assert.equal(teamTitle(team({ name: "", missing: true }), "pt"), "Convite para uma equipa da Flowtr");
});

test("meeting times are told in each language, in the invite's time zone", () => {
  const at = Date.UTC(2027, 10, 16, 23, 30); // already the 17th in Amsterdam
  const lisbon = { meetAtMillis: at, timeZone: "Europe/Lisbon" };
  const amsterdam = { meetAtMillis: at, timeZone: "Europe/Amsterdam" };
  const now = Date.UTC(2027, 10, 16, 12);
  assert.equal(meetingTime(lisbon, "pt", { now }), "Hoje, 23:30");
  assert.equal(meetingTime(amsterdam, "en", { now }), "Tomorrow, 00:30");
  assert.equal(meetingTime(amsterdam, "es", { now }), "Mañana, 00:30");
  const full = { relative: false, now };
  assert.equal(meetingTime(lisbon, "pt", full), "Terça-feira, 16 de novembro, 23:30");
  assert.equal(meetingTime(lisbon, "en", full), "Tuesday, 16 November, 23:30");
  assert.equal(meetingTime(lisbon, "es", full), "Martes, 16 de noviembre, 23:30");
  assert.equal(meetingTime({ meetAtMillis: null, timeZone: "Europe/Lisbon" }, "pt"), null);
  assert.equal(meetingTime(null, "pt"), null);
});

test("team facts count people and places properly", () => {
  const december = new Date(Date.UTC(2027, 11, 31, 23, 59));
  const facts = (over, locale) => teamFacts(team(over), locale, december);
  assert.equal(facts({ monthRank: 3 }, "pt"), "Clube de corrida · 26 membros · 3.º em dezembro");
  assert.equal(facts({ monthRank: 3 }, "es"), "Club de running · 26 miembros · 3.º en diciembre");
  assert.equal(facts({ kind: "company", memberCount: 1 }, "pt"), "Empresa · 1 membro");
  assert.equal(facts({ kind: "company", memberCount: 1 }, "en"), "Company · 1 member");
  assert.equal(facts({ kind: "company", memberCount: 1 }, "es"), "Empresa · 1 miembro");
  const places = { 1: "1st", 2: "2nd", 3: "3rd", 4: "4th", 11: "11th", 12: "12th", 13: "13th", 21: "21st", 22: "22nd", 103: "103rd", 111: "111th" };
  for (const [place, words] of Object.entries(places)) {
    assert.equal(facts({ monthRank: Number(place) }, "en"), `Running club · 26 members · ${words} in December`);
  }
});

test("no text is missing or left in another language", () => {
  const keys = Object.keys(inviteTexts.pt).sort();
  for (const locale of LANGUAGES) {
    assert.deepEqual(Object.keys(inviteTexts[locale]).sort(), keys);
    for (const key of keys) assert.ok(inviteTexts[locale][key].trim(), `${locale}.${key}`);
  }
  for (const key of keys) {
    const said = new Set(LANGUAGES.map((locale) => inviteTexts[locale][key]));
    assert.equal(said.size, 3, `${key} is the same in two languages`);
  }
  // How a team wins isn't told here: the page can't tell which ranking the
  // reader's version of the app shows.
  for (const locale of LANGUAGES) {
    assert.doesNotMatch(inviteTexts[locale].teamPitch, /por pessoa|per person|por persona/);
  }
});
