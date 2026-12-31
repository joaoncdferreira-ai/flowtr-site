// The QR code of an invite is made here (src/lib/qr.ts), so that nobody else hears of it.
// Run: npm test
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { withoutInvite } from "../src/lib/invite-privacy.ts";
import { QR_MARGIN, qrModules, qrPath } from "../src/lib/qr.ts";

const picture = (text) => qrModules(text).map((row) => row.map((dark) => (dark ? "1" : "0")).join("")).join("\n");

// Apple's own reader read these, and 56 more of every length, on 31/12/2026. A code
// that comes out any other way has to be read by a phone before it goes out.
test("the codes are the ones that a phone's reader has read", () => {
  const read = {
    "https://flowtr.app/e/ABC234": [29, "6281dcb012058246"],
    "https://flowtr.app/e/K7MPQ2?r=abcDEF123ghiJKL456mnoPQR789x&l=pt-BR": [37, "6c0cd84e54236d37"],
    ["x".repeat(213)]: [57, "f8a692e420006d88"],
  };
  for (const [text, [size, print]] of Object.entries(read)) {
    assert.equal(qrModules(text).length, size, text);
    assert.equal(createHash("sha256").update(picture(text)).digest("hex").slice(0, 16), print, text);
  }
});

test("each text has its own, as small as it can be; one that doesn't fit is refused", () => {
  const sizes = [1, 14, 15, 26, 42, 62, 84, 106, 122, 152, 180, 213].map((n) => qrModules("a".repeat(n)).length);
  assert.deepEqual(sizes, [21, 21, 25, 25, 29, 33, 37, 41, 45, 49, 53, 57]);
  assert.notEqual(picture("https://flowtr.app/e/ABC234"), picture("https://flowtr.app/e/ABC235"));
  assert.throws(() => qrModules("a".repeat(214)), RangeError);
  assert.throws(() => qrModules("ã".repeat(107)), RangeError, "bytes, not letters");
});

test("it is drawn whole, with its margin", () => {
  const text = "https://flowtr.app/e/ABC234";
  const { size, d } = qrPath(text);
  assert.equal(size, qrModules(text).length + 2 * QR_MARGIN);
  const drawn = [...d.matchAll(/M(\d+) (\d+)h(\d+)v1h-(\d+)z/g)].map((m) => m.slice(1).map(Number));
  assert.equal(drawn.reduce((sum, [, , width]) => sum + width, 0), picture(text).replaceAll(/[^1]/g, "").length);
  for (const [x, y, width] of drawn) {
    assert.ok(x >= QR_MARGIN && y >= QR_MARGIN && x + width <= size - QR_MARGIN && y < size - QR_MARGIN);
  }
});

test("our statistics never keep which invite it was, nor who sent it", () => {
  const cases = {
    "https://flowtr.app/e/K7MPQ2?r=abcDEF&l=pt-BR": "https://flowtr.app/e/[code]",
    "https://flowtr.app/c/AB-1_2?k=volta#x": "https://flowtr.app/c/[code]",
    "/e/K7MPQ2/card?v=1": "/e/[code]",
    "https://flowtr.app/": "https://flowtr.app/",
    "https://flowtr.app/en/clubs?utm_source=clubes": "https://flowtr.app/en/clubs?utm_source=clubes",
    "https://flowtr.app/es": "https://flowtr.app/es",
  };
  for (const [visited, kept] of Object.entries(cases)) assert.equal(withoutInvite(visited), kept);
});
