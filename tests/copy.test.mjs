// What the site says about the game has to be what the app does.
// Run: npm test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { flowtrFacts } from "../src/lib/comparisons.ts";
import { locales, siteCopy } from "../src/lib/site-i18n.ts";

const llms = readFileSync(new URL("../public/llms.txt", import.meta.url), "utf8");

test("the activity is the one the person chooses before starting, never one that is detected", () => {
  const said = {
    pt: /Escolhes a atividade antes de começar: .*60%.*50%/,
    en: /You choose the activity before you start: .*60%.*50%/,
    es: /Eliges la actividad antes de empezar: .*60%.*50%/,
  };
  for (const locale of locales) {
    const answers = siteCopy[locale].faq.questions.map((q) => q.answer).join("\n");
    assert.match(answers, said[locale], locale);
    assert.match(flowtrFacts.activities[locale], said[locale], locale);
    for (const text of [answers, flowtrFacts.activities[locale]]) {
      assert.doesNotMatch(text, /velocidade média|average speed|velocidad media/i, locale);
    }
  }
  assert.match(llms, /The player chooses one before starting/);
  assert.doesNotMatch(llms, /average speed/i);
});
