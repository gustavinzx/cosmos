import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ALIEN_EASTER_EGG_MISSIONS,
  applyXpAndStreak,
  buildKahootDeck,
  getAcademyRank,
  getPlanetFieldChallenge,
  STUDY_TRACKS,
} from "./cosmos-academy.ts";

describe("Cosmos Academy (Duolingo Streak/XP + Trilhas + Kahoot Party + Alien Easter Egg)", () => {
  it("contém 4 trilhas 100% espaciais (Sistema Solar, Cosmologia, Mitos/Fakes e Astrobiologia) com questões válidas", () => {
    assert.equal(STUDY_TRACKS.length, 4);
    for (const track of STUDY_TRACKS) {
      assert.ok(track.questions.length >= 4);
      for (const q of track.questions) {
        assert.equal(q.options.length, 4);
        assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3);
        assert.ok(q.explanation.length > 20);
      }
    }
    assert.ok(ALIEN_EASTER_EGG_MISSIONS.length >= 3);
  });

  it("incrementa XP e ofensiva diária corretamente em dias consecutivos", () => {
    const base = {
      xp: 0,
      dailyXp: 0,
      streakDays: 0,
      lastActiveDate: null,
      completedTracks: [],
      conqueredPlanets: [],
      alienMissionsDone: [],
    };
    const day1 = applyXpAndStreak(base, 120, "2026-12-18");
    assert.equal(day1.xp, 120);
    assert.equal(day1.streakDays, 1);

    const day2 = applyXpAndStreak(day1, 100, "2026-12-19");
    assert.equal(day2.xp, 220);
    assert.equal(day2.streakDays, 2);
    assert.equal(getAcademyRank(day2.xp).title, "Navegador Orbital");
  });

  it("gera decks determinísticos estilo Kahoot para o mesmo código de sala e desafios de campo por planeta", () => {
    const deckA = buildKahootDeck("MARS-42", "misto");
    const deckB = buildKahootDeck("MARS-42", "misto");
    assert.equal(deckA.length, 6);
    assert.deepEqual(
      deckA.map((q) => q.id),
      deckB.map((q) => q.id)
    );

    const earthMission = getPlanetFieldChallenge("terra", "Terra");
    assert.equal(earthMission.sampleLabels.length, 3);
  });
});
