import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { generatePartyPin, normalizePartyPin } from "./moderation.ts";
import {
  evaluateAuthoritativeAnswer,
  ROUND_DURATION_MS,
} from "./room-engine.ts";

describe("Segurança autoritativa de salas multiplayer (Bloqueador 2)", () => {
  it("gera PIN criptográfico com >= 8 caracteres sem ambiguidades e rejeita fallbacks curtos", () => {
    const pins = new Set<string>();
    for (let i = 0; i < 40; i += 1) {
      const pin = generatePartyPin();
      assert.equal(pin.length, 8);
      assert.match(pin, /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/);
      pins.add(pin);
    }
    assert.equal(pins.size, 40);
    assert.equal(normalizePartyPin("COSMOS"), "");
    assert.equal(normalizePartyPin("MARS-74"), "");
    assert.equal(normalizePartyPin("ab23 cd45"), "AB23CD45");
  });

  it("rejeita não-membro, expulso, sala expirada, rodada fechada e resposta duplicada", () => {
    const base = {
      roomPhase: "question",
      roomRoundIdx: 0,
      roomExpiresAtMs: 100_000,
      roundStartedAtMs: 10_000,
      nowMs: 15_000,
      isMember: true,
      isKicked: false,
      alreadyAnswered: false,
      chosenIndex: 1,
      correctIndex: 1,
    };

    const nonMember = evaluateAuthoritativeAnswer({ ...base, isMember: false });
    assert.equal(nonMember.ok, false);
    if (!nonMember.ok) assert.equal(nonMember.status, 403);

    const kicked = evaluateAuthoritativeAnswer({ ...base, isKicked: true });
    assert.equal(kicked.ok, false);
    if (!kicked.ok) assert.equal(kicked.status, 403);

    const expired = evaluateAuthoritativeAnswer({
      ...base,
      nowMs: 101_000,
    });
    assert.equal(expired.ok, false);
    if (!expired.ok) assert.equal(expired.status, 410);

    const wrongPhase = evaluateAuthoritativeAnswer({
      ...base,
      roomPhase: "lobby",
    });
    assert.equal(wrongPhase.ok, false);
    if (!wrongPhase.ok) assert.equal(wrongPhase.status, 409);

    const duplicate = evaluateAuthoritativeAnswer({
      ...base,
      alreadyAnswered: true,
    });
    assert.equal(duplicate.ok, false);
    if (!duplicate.ok) assert.equal(duplicate.status, 409);
  });

  it("calcula pontuação exclusivamente pelo relógio do servidor (imune a spoof de elapsedMs)", () => {
    const fast = evaluateAuthoritativeAnswer({
      roomPhase: "question",
      roomRoundIdx: 0,
      roomExpiresAtMs: 100_000,
      roundStartedAtMs: 10_000,
      nowMs: 10_000,
      isMember: true,
      isKicked: false,
      alreadyAnswered: false,
      chosenIndex: 2,
      correctIndex: 2,
    });
    assert.equal(fast.ok, true);
    if (fast.ok) {
      assert.equal(fast.isCorrect, true);
      assert.equal(fast.pointsEarned, 1000);
    }

    const late = evaluateAuthoritativeAnswer({
      roomPhase: "question",
      roomRoundIdx: 0,
      roomExpiresAtMs: 100_000,
      roundStartedAtMs: 10_000,
      nowMs: 10_000 + ROUND_DURATION_MS + 500,
      isMember: true,
      isKicked: false,
      alreadyAnswered: false,
      chosenIndex: 2,
      correctIndex: 2,
    });
    assert.equal(late.ok, true);
    if (late.ok) {
      assert.equal(late.timedOut, true);
      assert.equal(late.isCorrect, false);
      assert.equal(late.pointsEarned, 0);
    }
  });
});
