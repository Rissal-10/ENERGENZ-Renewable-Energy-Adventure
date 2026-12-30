import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateMissionXp,
  computeVillageConsequences,
  evaluateLabGrid,
  evaluateMission1,
  evaluateMission2,
  evaluateMission3,
  evaluateMission4,
  evaluateMission5,
  evaluateMission6,
  gradeTest,
} from './simulation';
import { POST_TEST_QUESTIONS, PRE_TEST_QUESTIONS, shuffleOptions } from '../data/tests';
import { buildTeacherClassLink, generateTelemetryCsv } from '../lib/telemetry';

test('Mission 1 (Mikrohidro): boulder blocks power, high debit dries rice paddies, balanced passes', () => {
  const blocked = evaluateMission1({
    debit: 80,
    headHeight: 80,
    decisionId: 'm1_fair_split',
    boulderCleared: false,
  });
  assert.equal(blocked.passed, false);

  const dryRice = evaluateMission1({
    debit: 95,
    headHeight: 80,
    decisionId: 'm1_max_turbine',
    boulderCleared: true,
  });
  assert.equal(dryRice.passed, false);
  assert.ok(dryRice.riceWaterLevel < 35);

  const balanced = evaluateMission1({
    debit: 65,
    headHeight: 85,
    decisionId: 'm1_fair_split',
    boulderCleared: true,
  });
  assert.equal(balanced.passed, true);
});

test('Mission 2 (Sun Power): shade/dust fail, clean tilted panel passes even with reduced budget from M1', () => {
  const shady = evaluateMission2({
    tilt: 25,
    shade: 60,
    dust: 10,
    batteries: 3,
    decisionId: 'm2_more_battery',
    budget: 100,
  });
  assert.equal(shady.passed, false);

  const consequences = computeVillageConsequences({ 1: 'm1_max_turbine' });
  assert.equal(consequences.mission2Budget, 80);

  const winnable = evaluateMission2({
    tilt: 25,
    shade: 5,
    dust: 5,
    batteries: 3,
    decisionId: 'm2_more_battery',
    budget: consequences.mission2Budget,
  });
  assert.equal(winnable.withinBudget, true);
  assert.equal(winnable.passed, true);
  assert.ok(winnable.lampHours >= 8);
});

test('Mission 3 (Wind Hunter): behind building fails, open coastal spots pass even with reduced budget from M2', () => {
  const blocked = evaluateMission3({
    towerHeight: 80,
    location: 'belakang_bangunan',
    decisionId: 'm3_safe_hill',
    budget: 100,
  });
  assert.equal(blocked.passed, false);

  const consequences = computeVillageConsequences({ 2: 'm2_more_panel' });
  assert.equal(consequences.mission3Budget, 85);

  const safeHill = evaluateMission3({
    towerHeight: 75,
    location: 'bukit_pesisir',
    decisionId: 'm3_safe_hill',
    budget: consequences.mission3Budget,
  });
  assert.equal(safeHill.withinBudget, true);
  assert.equal(safeHill.passed, true);
});

test('Mission 4 (Biomassa): leaking digester fails, airtight balanced mix passes', () => {
  const leaky = evaluateMission4({
    mixBalance: 50,
    sealQuality: 45,
    decisionId: 'm4_cooking',
  });
  assert.equal(leaky.passed, false);

  const clean = evaluateMission4({
    mixBalance: 52,
    sealQuality: 95,
    decisionId: 'm4_electricity',
  });
  assert.equal(clean.passed, true);
  assert.ok(clean.gasVolume >= 72);
});

test('Mission 5 (System Under Pressure): broken cable & unfixed incidents fail; diagnosing all 3 + backup passes', () => {
  const unfixed = evaluateMission5({
    riverFixed: false,
    solarCleaned: false,
    cableRepaired: false,
    reserveActive: false,
    loadSaving: 0,
    weatherSeverity: 'ekstrem',
    decisionId: 'm5_prio_puskesmas',
    bonusReservePower: 25,
  });
  assert.equal(unfixed.passed, false);
  assert.ok(unfixed.deficit > 0);

  const resolved = evaluateMission5({
    riverFixed: true,
    solarCleaned: true,
    cableRepaired: true,
    reserveActive: true,
    loadSaving: 15,
    weatherSeverity: 'ekstrem',
    decisionId: 'm5_prio_puskesmas',
    bonusReservePower: 25,
  });
  assert.equal(resolved.passed, true);
  assert.equal(resolved.deficit, 0);
});

test('Mission 6 (Energy Decision Summit): balanced multi-source plan passes both Hujan and Kemarau within budget', () => {
  const consequences = computeVillageConsequences({
    1: 'm1_max_turbine',
    2: 'm2_more_panel',
    3: 'm3_safe_hill',
    4: 'm4_electricity',
    5: 'm5_prio_puskesmas',
  });

  // Even worst-case budget (152) is still winnable!
  const singleSourceFail = evaluateMission6({
    mikrohidro: 4,
    surya: 0,
    angin: 0,
    biomassa: 0,
    season: 'kemarau',
    decisionId: 'm6_reason_balanced',
    budget: consequences.summitBudget,
    ecoBonus: consequences.summitEcoBonus,
    harborBonus: consequences.harborSatisfactionBonus,
  });
  assert.equal(singleSourceFail.passed, false);

  const balanced = evaluateMission6({
    mikrohidro: 1,
    surya: 2,
    angin: 2,
    biomassa: 2,
    season: 'kemarau',
    decisionId: 'm6_reason_balanced',
    budget: consequences.summitBudget,
    ecoBonus: consequences.summitEcoBonus,
    harborBonus: consequences.harborSatisfactionBonus,
  });
  assert.equal(balanced.withinBudget, true);
  assert.equal(balanced.passed, true);
  assert.ok(balanced.rainSupply >= balanced.demand);
  assert.ok(balanced.drySupply >= balanced.demand);
});

test('XP calculation rewards 100 base + 20 first-try bonus + 10 per correct reflection', () => {
  assert.equal(calculateMissionXp(1, 3).totalXp, 150);
  assert.equal(calculateMissionXp(2, 3).totalXp, 130);
  assert.equal(calculateMissionXp(5, 0).totalXp, 100);
});

test('Pre-test and Post-test grading and deterministic option shuffling', () => {
  assert.equal(PRE_TEST_QUESTIONS.length, 10);
  assert.equal(POST_TEST_QUESTIONS.length, 10);

  const shuffled1 = shuffleOptions(PRE_TEST_QUESTIONS[0].options, 'sess-1-q1');
  const shuffled2 = shuffleOptions(PRE_TEST_QUESTIONS[0].options, 'sess-1-q1');
  assert.deepEqual(shuffled1, shuffled2);
  assert.equal(shuffled1.length, 4);

  const allCorrect: Record<number, string> = {};
  for (const q of PRE_TEST_QUESTIONS) {
    allCorrect[q.number] = q.options.find((o) => o.isCorrect)!.text;
  }
  const graded = gradeTest(PRE_TEST_QUESTIONS, allCorrect);
  assert.equal(graded.score, 100);
  assert.equal(graded.correctCount, 10);
});

test('ENERGENZ LAB evaluates balanced multi-source grid across Cerah, Mendung, and Kemarau', () => {
  const consequences = computeVillageConsequences({
    1: 'm1_fair_split',
    2: 'm2_more_battery',
    3: 'm3_safe_hill',
    4: 'm4_cooking',
  });
  assert.equal(consequences.labBonusBudget, 20);

  const balancedAlloc = { mikrohidro: 2, angin: 2, surya: 2, biomassa: 1 };
  const cerah = evaluateLabGrid(balancedAlloc, 'cerah', consequences);
  const mendung = evaluateLabGrid(balancedAlloc, 'mendung', consequences);
  const kemarau = evaluateLabGrid(balancedAlloc, 'kemarau', consequences);

  assert.equal(cerah.allPowered, true);
  assert.equal(mendung.allPowered, true);
  assert.equal(kemarau.allPowered, true);
});

test('Teacher CSV export and class link generator format payloads safely', () => {
  const csv = generateTelemetryCsv([
    {
      kind: 'mission',
      eventId: 'EGZ_1_MISI_1',
      sessionId: 'EGZ_1',
      timestamp: '2026-01-01T00:00:00Z',
      nama: 'S-01',
      kelasAbsen: 'X IPA 2',
      sekolah: 'SMA Nusantara',
      usia: '15',
      persetujuanPenelitian: 'Setuju',
      misi: 'Misi 1 - Mikrohidro',
      jumlahPercobaanSimulasi: 1,
      keputusanDipilih: 'Bagi air, adil untuk sawah',
      jawabanRefleksi: 'A | B | C',
      skor: 3,
      xp: 150,
      durasi: 80,
    },
  ]);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('"Bagi air, adil untuk sawah"'));
  assert.ok(csv.includes('S-01'));

  const link = buildTeacherClassLink('https://script.google.com/macros/s/abc/exec', true, true);
  assert.ok(link.includes('sheets=https%3A%2F%2Fscript.google.com%2Fmacros%2Fs%2Fabc%2Fexec'));
  assert.ok(link.includes('research=1'));
  assert.ok(link.includes('mode=2d'));
});
