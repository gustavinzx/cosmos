import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CREW_VOTE_DESTINATIONS,
  computeCrewVoteWinner,
  createRateLimiter,
  getSquadEmoteById,
  normalizePartyPin,
  sanitizeNickname,
  SQUAD_PRESET_EMOTES,
} from "./moderation.ts";

describe("multiplayer moderation & safety (M6)", () => {
  it("sanitizes nicknames removing HTML, emails, phones and links", () => {
    assert.equal(sanitizeNickname("  Ana_Estrela  "), "Ana_Estrela");
    assert.equal(sanitizeNickname("<b>Lucas</b>"), "bLucasb");
    assert.equal(sanitizeNickname("contato@teste.com"), "Astronauta");
    assert.equal(sanitizeNickname("11 98765-4321"), "Astronauta");
    assert.equal(sanitizeNickname("https://spam.example.com"), "Astronauta");
    assert.equal(sanitizeNickname("  "), "Astronauta");
  });

  it("blocks offensive nicknames with safe fallback", () => {
    assert.equal(sanitizeNickname("idiota123"), "Astronauta");
    assert.equal(sanitizeNickname("Otário"), "Astronauta");
    assert.equal(sanitizeNickname("superfuck"), "Astronauta");
  });

  it("truncates long nicknames to 16 chars", () => {
    const out = sanitizeNickname("AstronautaSuperGalactico");
    assert.equal(out.length, 16);
  });

  it("only allows preset safe emotes", () => {
    assert.equal(SQUAD_PRESET_EMOTES.length, 8);
    assert.ok(getSquadEmoteById("decolar"));
    assert.equal(getSquadEmoteById("texto-livre-inexistente"), null);
  });

  it("computes crew vote winner and detects ties deterministically", () => {
    assert.equal(CREW_VOTE_DESTINATIONS.length, 6);

    const empty = computeCrewVoteWinner({});
    assert.equal(empty.winnerId, null);
    assert.equal(empty.totalVotes, 0);
    assert.equal(empty.isTie, false);

    const clearWin = computeCrewVoteWinner({
      a: "marte",
      b: "saturno",
      c: "marte",
      d: "destino-invalido",
    });
    assert.equal(clearWin.winnerId, "marte");
    assert.equal(clearWin.winnerCount, 2);
    assert.equal(clearWin.totalVotes, 3);
    assert.equal(clearWin.isTie, false);

    const tie = computeCrewVoteWinner({
      a: "andromeda-m31",
      b: "marte",
    });
    assert.equal(tie.winnerId, "marte");
    assert.equal(tie.winnerCount, 1);
    assert.equal(tie.totalVotes, 2);
    assert.equal(tie.isTie, true);
  });

  it("rate limits burst events inside sliding window", () => {
    const limiter = createRateLimiter(3, 1000);
    assert.equal(limiter.allow(100), true);
    assert.equal(limiter.allow(200), true);
    assert.equal(limiter.allow(300), true);
    assert.equal(limiter.allow(400), false);
    assert.equal(limiter.allow(1150), true);
  });

  it("normalizes party room PINs to safe uppercase alphanumeric (>= 8 chars)", () => {
    assert.equal(normalizePartyPin(" ab-9!k2 "), "");
    assert.equal(normalizePartyPin("ABCDEFGHIJ"), "ABCDEFGHIJ");
  });
});
