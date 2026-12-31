// What the page for running clubs says has to be what the app does with a team.
// Run: npm test
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { CLUBS_EMAIL, clubsCopy, clubsScreen, SCREENS } from "../src/lib/clubs-i18n.ts";
import { localePath, locales } from "../src/lib/site-i18n.ts";

const llms = readFileSync(new URL("../public/llms.txt", import.meta.url), "utf8");

/** Every text of [value], however deep. */
const texts = (value) =>
  typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(texts) : [];

test("the page for running clubs says the same in the three languages, and answers what they ask", () => {
  const facts = [
    // What each answer rests on: team_board.js, team_share.js, conquest_commit.js, team_eligibility.js.
    { pt: /5 melhores.*cinco pessoas/, en: /top 5.*five people/, es: /5 mejores.*cinco personas/ },
    {
      pt: /até 3 horas depois fica com o seu território.*de fora da equipa pode a qualquer momento/,
      en: /up to 3 hours later keeps their own territory.*outside the team can at any time/,
      es: /hasta 3 horas después se queda con su territorio.*de fuera del equipo en cualquier momento/,
    },
    { pt: /ecrã bloqueado.*GPX.*não conta/, en: /screen locked.*GPX.*doesn't count/, es: /pantalla bloqueada.*GPX.*no cuenta/ },
    { pt: /^Em cada mês, assim que 5 pessoas/, en: /^In any month, as soon as 5 people/, es: /^Cada mes, en cuanto 5 personas/ },
    { pt: /^Para a equipa, não\./, en: /^Not for the team\./, es: /^Para el equipo, no\./ },
  ];
  for (const locale of locales) {
    const copy = clubsCopy[locale];
    assert.equal(copy.steps.length, 3, locale);
    assert.equal(copy.shots.length, SCREENS.length, locale);
    for (const screen of SCREENS) {
      assert.ok(existsSync(new URL(`../public${clubsScreen(screen, locale)}`, import.meta.url)), `${screen} ${locale}`);
    }
    assert.equal(copy.asks.length, facts.length, locale);
    facts.forEach((fact, i) => assert.match(copy.asks[i].answer, fact[locale], `${locale} ${i}`));
    assert.ok(texts(copy).every((text) => text.trim() === text && text.length > 0), locale);
    assert.ok(copy.meta.description.length <= 160, `${locale}: ${copy.meta.description.length}`);
    // Only the best five of a team count: whoever reads just the summary has to know.
    for (const text of [copy.meta.description, copy.invite.body]) assert.match(text, /5/, locale);
  }
  assert.equal(CLUBS_EMAIL, "info@flowtr.app");
});

test("it promises no price, counts nobody and calls nobody the owner of anything", () => {
  const never = /gr[áa]tis|gratuit|\bfree\b|\bprice|preço|precio|\bdon[oa]s?\b|\bowners?\b|due[ñn]|hect[áa]r|campos? de fu?tebol|football|soccer|fútbol/i;
  for (const locale of locales) {
    for (const text of texts(clubsCopy[locale])) {
      assert.doesNotMatch(text, never, text);
      // The only numbers are the ones of the rules.
      assert.deepEqual((text.match(/\d+/g) ?? []).filter((n) => !["3", "5"].includes(n)), [], text);
    }
  }
  // In Portugal it is «a Flowtr»: na, da, à, pela.
  for (const text of texts(clubsCopy.pt)) assert.doesNotMatch(text, /\b(no|do|ao|pelo|o) Flowtr/i, text);
});

test("each language has its own address for it", () => {
  assert.deepEqual(locales.map((locale) => localePath(locale, "/clubes")), ["/clubes", "/en/clubs", "/es/clubes"]);
  assert.deepEqual(locales.map((locale) => localePath(locale, "/lisboa")), ["/lisboa", "/en/lisboa", "/es/lisboa"]);
  assert.deepEqual(locales.map((locale) => localePath(locale)), ["/", "/en", "/es"]);
  for (const locale of locales) assert.ok(llms.includes(`https://flowtr.app${localePath(locale, "/clubes")}`), locale);
});
