import type {
  MissionId,
  TestQuestion,
  VillageConsequences,
  WeatherCondition,
} from '../types/game';

/* ======================== MISSION 1: MIKROHIDRO ======================== */
export interface Mission1SimInput {
  debit: number; // 10..100
  headHeight: number; // 10..100
  decisionId: string;
  boulderCleared: boolean;
}

export interface Mission1SimOutput {
  turbineRpm: number; // 0..100 relative
  lightLevel: number; // 0..100 relative
  riceWaterLevel: number; // 0..100 relative
  passed: boolean;
  statusLabel: string;
  causeSentence: string;
  hintSentence: string | null;
}

export function evaluateMission1(input: Mission1SimInput): Mission1SimOutput {
  const effectiveDebit = input.boulderCleared ? input.debit : Math.round(input.debit * 0.35);
  const heightFactor = 0.45 + (input.headHeight / 100) * 0.75;
  const turbineRpm = Math.min(100, Math.round(effectiveDebit * heightFactor));
  const lightLevel = Math.min(100, Math.round(turbineRpm * 1.05));

  const decisionExtraDrain = input.decisionId === 'm1_max_turbine' ? 12 : 0;
  const riceWaterLevel = Math.max(
    5,
    Math.min(100, Math.round(112 - input.debit * 0.9 - decisionExtraDrain)),
  );

  let passed = false;
  let statusLabel = 'Perlu Penyesuaian';
  let causeSentence = '';
  let hintSentence: string | null = null;

  if (!input.boulderCleared) {
    causeSentence = 'Lampu masih redup karena batu masih menghalangi pintu air menuju turbin.';
    hintSentence = 'Singkirkan batu penghalang aliran sungai terlebih dahulu agar debit air naik.';
  } else if (lightLevel < 65) {
    causeSentence =
      'Lampu basecamp masih redup karena putaran turbin pelan akibat debit air atau beda tinggi terlalu kecil.';
    hintSentence =
      'Naikkan beda tinggi pipa pesat atau tambah debit air sedikit sampai lampu mencapai terang stabil (>= 65%).';
  } else if (riceWaterLevel < 35) {
    statusLabel = 'Air Sawah Kering!';
    causeSentence =
      'Lampu sangat terang, tetapi air sawah dan ikan menyusut drastis karena debit ke turbin terlalu besar.';
    hintSentence =
      'Turunkan debit air turbin sedikit lalu manfaatkan beda tinggi air yang lebih besar agar lampu tetap terang dan sawah aman (>= 35%).';
  } else {
    passed = true;
    statusLabel = 'Sistem Seimbang & Terang';
    causeSentence =
      'Lampu Basecamp Rinjani menyala terang stabil karena beda tinggi dan debit air memutar turbin optimal sambil menjaga sawah dan ikan tetap aman!';
  }

  return {
    turbineRpm,
    lightLevel,
    riceWaterLevel,
    passed,
    statusLabel,
    causeSentence,
    hintSentence,
  };
}

/* ======================== MISSION 2: SUN POWER (SURYA) ======================== */
export interface Mission2SimInput {
  tilt: number; // 0..60 degrees (optimal around 15..35)
  shade: number; // 0..100 % shade
  dust: number; // 0..100 % dust
  batteries: number; // 1..4 units
  decisionId: string;
  budget: number; // 80 or 100 (from Mission 1)
}

export interface Mission2SimOutput {
  solarCapture: number; // 0..100
  batteryCharge: number; // 0..100
  lampHours: number; // 0..12 hours
  lightLevel: number; // 0..100
  cost: number;
  withinBudget: boolean;
  passed: boolean;
  statusLabel: string;
  causeSentence: string;
  hintSentence: string | null;
}

export function evaluateMission2(input: Mission2SimInput): Mission2SimOutput {
  const optimalTilt = 25;
  const tiltEfficiency = Math.max(0.45, 1 - Math.abs(input.tilt - optimalTilt) * 0.014);
  const clearSkyFactor = Math.max(0.1, (1 - input.shade / 110) * (1 - input.dust / 120));
  const panelBoost = input.decisionId === 'm2_more_panel' ? 1.2 : 1.0;

  const solarCapture = Math.min(100, Math.round(100 * tiltEfficiency * clearSkyFactor * panelBoost));
  const batteryBonus = input.decisionId === 'm2_more_battery' ? 1 : 0;
  const effectiveBatteries = input.batteries + batteryBonus;

  const batteryCharge = Math.min(100, Math.round(solarCapture * 0.92));
  const lampHours = Math.min(
    12,
    Math.round((batteryCharge / 100) * (effectiveBatteries * 3.0 + 1.4) * 10) / 10,
  );
  const lightLevel = Math.min(100, Math.round((lampHours / 10) * 100));

  const panelExtraCost = input.decisionId === 'm2_more_panel' ? 10 : 0;
  const cost = Math.round(20 + input.batteries * 14 + panelExtraCost);
  const withinBudget = cost <= input.budget;

  let passed = false;
  let statusLabel = 'Perlu Penyesuaian';
  let causeSentence = '';
  let hintSentence: string | null = null;

  if (input.shade > 30) {
    causeSentence =
      'Isi baterai rendah karena bayangan pohon menghalangi sebagian besar cahaya matahari ke panel atap sekolah.';
    hintSentence = 'Pindahkan posisi dari bayangan pohon (<= 25%) agar sel surya menerima sinar penuh.';
  } else if (input.dust > 30) {
    causeSentence =
      'Listrik ruang kelas cepat habis karena lapisan debu tebal menutupi kaca panel surya.';
    hintSentence = 'Bersihkan debu panel (<= 25%) supaya cahaya matahari bisa diubah menjadi listrik.';
  } else if (Math.abs(input.tilt - optimalTilt) > 15) {
    causeSentence =
      'Kemiringan panel kurang menghadap matahari sehingga tangkapan cahaya belum maksimal.';
    hintSentence = 'Atur kemiringan panel di kisaran 15°–35° agar menangkap cahaya matahari optimal.';
  } else if (!withinBudget) {
    statusLabel = 'Melebihi Anggaran';
    causeSentence = `Jumlah baterai membuat biaya (${cost}) melebihi anggaran sekolah saat ini (${input.budget}).`;
    hintSentence = `Kurangi 1 unit baterai agar biaya <= ${input.budget}, lalu pastikan panel bersih tanpa bayangan.`;
  } else if (lampHours < 8) {
    causeSentence = `Baterai terisi ${batteryCharge}%, tetapi lampu sekolah baru bertahan ${lampHours} jam (butuh minimal 8 jam).`;
    hintSentence = 'Tambah jumlah baterai atau optimalkan kemiringan dan kebersihan panel agar tahan >= 8 jam.';
  } else {
    passed = true;
    statusLabel = 'Sekolah Terang Sepanjang Hari';
    causeSentence = `Isi baterai mencapai ${batteryCharge}% dan lampu kelas menyala ${lampHours} jam karena panel bersih, bebas bayangan, dan miring tepat!`;
  }

  return {
    solarCapture,
    batteryCharge,
    lampHours,
    lightLevel,
    cost,
    withinBudget,
    passed,
    statusLabel,
    causeSentence,
    hintSentence,
  };
}

/* ======================== MISSION 3: WIND HUNTER (ANGIN) ======================== */
export type WindSpot = 'belakang_bangunan' | 'bukit_pesisir' | 'ujung_dermaga';

export interface Mission3SimInput {
  towerHeight: number; // 20..100
  location: WindSpot;
  decisionId: string;
  budget: number; // 85 or 100
}

export interface Mission3SimOutput {
  windSpeed: number; // 0..100 relative
  rotorSpeed: number; // 0..100 relative
  powerOutput: number; // 0..100 relative
  lightLevel: number; // 0..100 relative
  cost: number;
  withinBudget: boolean;
  passed: boolean;
  statusLabel: string;
  causeSentence: string;
  hintSentence: string | null;
}

export function evaluateMission3(input: Mission3SimInput): Mission3SimOutput {
  const spotMult =
    input.location === 'belakang_bangunan'
      ? 0.35
      : input.location === 'ujung_dermaga'
        ? 1.12
        : 0.96;
  const baseWind = 24 + input.towerHeight * 0.7;
  const windSpeed = Math.min(100, Math.round(baseWind * spotMult));
  const rotorSpeed = Math.min(100, Math.round(windSpeed * 0.98));

  // Steep cubic-like response: small wind speed boost raises power sharply
  const normalizedWind = windSpeed / 100;
  const powerOutput = Math.min(100, Math.round(Math.pow(normalizedWind, 1.75) * 135));
  const lightLevel = Math.min(100, powerOutput);

  const spotCost = input.location === 'belakang_bangunan' ? 0 : 12;
  const cost = Math.round(22 + input.towerHeight * 0.52 + spotCost);
  const withinBudget = cost <= input.budget;

  let passed = false;
  let statusLabel = 'Perlu Penyesuaian';
  let causeSentence = '';
  let hintSentence: string | null = null;

  if (input.location === 'belakang_bangunan') {
    causeSentence =
      'Pendingin ikan tetap padam karena bangunan pesisir menghalangi angin sehingga aliran udara lemah dan berputar-putar.';
    hintSentence = 'Pindahkan turbin ke Bukit Pesisir atau Ujung Dermaga yang bebas penghalang angin.';
  } else if (!withinBudget) {
    statusLabel = 'Melebihi Anggaran';
    causeSentence = `Daya turbin kuat, tetapi biaya tiang (${cost}) melebihi anggaran desa pesisir (${input.budget}).`;
    hintSentence = `Turunkan tinggi tiang sedikit hingga biaya <= ${input.budget} sambil menjaga daya >= 65%.`;
  } else if (lightLevel < 65) {
    causeSentence =
      'Putaran baling-baling masih pelan karena tiang terlalu rendah sehingga kecepatan angin belum cukup memutar pendingin ikan.';
    hintSentence = 'Naikkan tinggi tiang agar menangkap angin lebih kencang sampai daya >= 65%.';
  } else {
    passed = true;
    statusLabel = 'Pendingin Ikan Aktif Stabil';
    causeSentence =
      input.location === 'ujung_dermaga'
        ? 'Angin kencang di ujung dermaga membuat daya naik tajam dan pendingin ikan menyala penuh (dengan catatan jalur perahu perlu ditata ulang)!'
        : 'Turbin di bukit pesisir berputar stabil tanpa mengganggu dermaga nelayan sehingga pendingin ikan menyala aman!';
  }

  return {
    windSpeed,
    rotorSpeed,
    powerOutput,
    lightLevel,
    cost,
    withinBudget,
    passed,
    statusLabel,
    causeSentence,
    hintSentence,
  };
}

/* ======================== MISSION 4: WASTE TO POWER (BIOMASSA) ======================== */
export interface Mission4SimInput {
  mixBalance: number; // 0..100 (optimal 40..65 = balanced 1:1 manure & water)
  sealQuality: number; // 0..100 (100 = airtight, low = leaky)
  decisionId: string;
}

export interface Mission4SimOutput {
  gasVolume: number; // 0..100 relative
  lightLevel: number; // 0..100 relative
  leakLoss: number; // 0..100
  passed: boolean;
  statusLabel: string;
  causeSentence: string;
  hintSentence: string | null;
}

export function evaluateMission4(input: Mission4SimInput): Mission4SimOutput {
  const balanceError = Math.abs(input.mixBalance - 50);
  const mixFactor = Math.max(0.25, 1 - balanceError / 62);
  const leakLoss = Math.max(0, 100 - input.sealQuality);
  const sealFactor = Math.max(0.1, input.sealQuality / 100);

  const gasVolume = Math.min(100, Math.round(108 * mixFactor * sealFactor));
  const lightLevel = gasVolume;
  const targetOutput = input.decisionId === 'm4_electricity' ? 'lampu genset' : 'api kompor biogas';

  let passed = false;
  let statusLabel = 'Perlu Penyesuaian';
  let causeSentence = '';
  let hintSentence: string | null = null;

  if (input.sealQuality < 80) {
    statusLabel = 'Digester Bocor!';
    causeSentence = `Jumlah biogas berkurang drastis (${leakLoss}% hilang) karena digester bocor sehingga gas keluar dan oksigen masuk.`;
    hintSentence = 'Tutup kebocoran sampai kerapatan digester >= 85% agar ruang benar-benar kedap udara.';
  } else if (input.mixBalance < 35) {
    causeSentence =
      'Campuran terlalu kental (kurang air) sehingga mikroba sulit mengurai kotoran menjadi biogas.';
    hintSentence = 'Seimbangkan campuran kotoran dan air ke kisaran 40%–65% (perbandingan sekitar 1:1).';
  } else if (input.mixBalance > 68) {
    causeSentence =
      'Campuran terlalu encer (kebanyakan air) sehingga bahan organik terlalu sedikit untuk membentuk gas.';
    hintSentence = 'Kurangi air agar campuran kotoran dan air berada di kisaran 40%–65%.';
  } else if (gasVolume < 72) {
    causeSentence = `Produksi gas baru ${gasVolume}%, belum cukup kuat menyalakan ${targetOutput} secara stabil.`;
    hintSentence = 'Perbaiki kerapatan digester mendekati 95% dan buat campuran kotoran-air mendekati 50%.';
  } else {
    passed = true;
    statusLabel = 'Biogas Melimpah & Aman';
    causeSentence = `Tekanan biogas mencapai ${gasVolume}% dan menyalakan ${targetOutput} dengan stabil karena campuran seimbang di ruang kedap udara!`;
  }

  return {
    gasVolume,
    lightLevel,
    leakLoss,
    passed,
    statusLabel,
    causeSentence,
    hintSentence,
  };
}

/* ======================== MISSION 5: SYSTEM UNDER PRESSURE (GABUNGAN) ======================== */
export interface Mission5SimInput {
  riverFixed: boolean; // Incident 1: debit turun -> alihkan cadangan + optimalkan pintu air
  solarCleaned: boolean; // Incident 2: panel berdebu -> bersihkan panel surya
  cableRepaired: boolean; // Incident 3: kabel putus -> sambung & isolasi kabel jaringan
  reserveActive: boolean; // Activate cross-source battery/biogas backup
  loadSaving: number; // 0..30% non-critical load trimming
  weatherSeverity: 'ringan' | 'ekstrem'; // kemarau + mendung
  decisionId: string;
  bonusReservePower: number; // from Mission 1-4 decisions!
}

export interface Mission5SimOutput {
  supply: number; // available power
  demand: number; // required power
  deficit: number; // max(0, demand - supply)
  lightLevel: number; // 0..100
  incidentsFixedCount: number;
  passed: boolean;
  statusLabel: string;
  causeSentence: string;
  hintSentence: string | null;
}

export function evaluateMission5(input: Mission5SimInput): Mission5SimOutput {
  const incidentsFixedCount =
    (input.riverFixed ? 1 : 0) + (input.solarCleaned ? 1 : 0) + (input.cableRepaired ? 1 : 0);

  const weatherDrop = input.weatherSeverity === 'ekstrem' ? 12 : 4;
  const hydroPower = input.riverFixed ? 28 : 11;
  const solarPower = input.solarCleaned ? 26 : 8;
  const windAndBiogas = 24;
  const reserveBoost = input.reserveActive ? 16 + Math.round(input.bonusReservePower * 0.45) : 0;

  // Broken main cable drops delivered power sharply until repaired
  const rawSupply = Math.max(0, hydroPower + solarPower + windAndBiogas + reserveBoost - weatherDrop);
  const supply = input.cableRepaired ? rawSupply : Math.round(rawSupply * 0.52);

  const baseDemand = input.decisionId === 'm5_prio_rumah' ? 98 : 92;
  const demand = Math.max(66, Math.round(baseDemand - input.loadSaving * 0.7));
  const deficit = Math.max(0, demand - supply);
  const lightLevel = Math.min(100, Math.round((supply / demand) * 100));

  let passed = false;
  let statusLabel = 'Jaringan Tertekan';
  let causeSentence = '';
  let hintSentence: string | null = null;

  if (!input.cableRepaired) {
    statusLabel = 'Kabel Utama Putus!';
    causeSentence = `Pasokan hanya ${supply}/${demand} karena kabel distribusi utama masih putus sehingga listrik dari pembangkit tidak tersalur penuh.`;
    hintSentence = 'Diagnosis dan perbaiki gangguan Kabel Putus agar seluruh pasokan bisa mengalir ke warga.';
  } else if (!input.riverFixed) {
    causeSentence = `Pasokan (${supply}/${demand}) melemah karena debit sungai turun saat kemarau belum diseimbangkan dengan sumber cadangan.`;
    hintSentence = 'Diagnosis dan atasi gangguan Debit Sungai Turun pada panel kejadian di bawah.';
  } else if (!input.solarCleaned) {
    causeSentence = `Pasokan (${supply}/${demand}) masih kurang karena permukaan panel surya berdebu tebal saat langit mendung.`;
    hintSentence = 'Diagnosis dan bersihkan gangguan Panel Berdebu agar pasokan surya pulih.';
  } else if (supply < demand) {
    causeSentence = `Semua kerusakan sudah diperbaiki, tetapi pasokan (${supply}) masih di bawah beban puncak (${demand}).`;
    hintSentence = 'Aktifkan Cadangan Antar Sumber atau geser Penghematan Beban non-darurat sampai pasokan >= kebutuhan.';
  } else {
    passed = true;
    statusLabel = 'Krisis Terkendali!';
    causeSentence = `Pasokan gabungan (${supply}) melampaui kebutuhan (${demand}) karena ketiga gangguan telah didiagnosis dengan tepat dan cadangan jaringan aktif!`;
  }

  return {
    supply,
    demand,
    deficit,
    lightLevel,
    incidentsFixedCount,
    passed,
    statusLabel,
    causeSentence,
    hintSentence,
  };
}

/* ======================== MISSION 6: ENERGY DECISION SUMMIT ======================== */
export interface Mission6SimInput {
  mikrohidro: number; // 0..4
  surya: number; // 0..4
  angin: number; // 0..4
  biomassa: number; // 0..4
  season: 'hujan' | 'kemarau';
  decisionId: string; // reason chosen
  budget: number; // 155..190 from Misi 1-5
  ecoBonus: number;
  harborBonus: number;
}

export interface Mission6SimOutput {
  rainSupply: number;
  drySupply: number;
  activeSupply: number;
  demand: number;
  totalCost: number;
  withinBudget: boolean;
  ecoScore: number; // 0..100 (higher = cleaner/greener)
  citizenSatisfaction: number; // 0..100
  lightLevel: number; // 0..100
  passed: boolean;
  statusLabel: string;
  causeSentence: string;
  hintSentence: string | null;
}

export function evaluateMission6(input: Mission6SimInput): Mission6SimOutput {
  const demand = 95;
  const totalCost =
    input.mikrohidro * 24 + input.surya * 20 + input.angin * 22 + input.biomassa * 21;
  const withinBudget = totalCost <= input.budget;

  // Rainy season: strong hydro & wind, weaker solar; biogas steady
  const rainSupply =
    input.mikrohidro * 28 + input.surya * 11 + input.angin * 24 + input.biomassa * 20;
  // Dry season: weaker hydro, very strong solar, steady wind & biogas
  const drySupply =
    input.mikrohidro * 12 + input.surya * 28 + input.angin * 20 + input.biomassa * 21;

  const activeSupply = input.season === 'hujan' ? rainSupply : drySupply;
  const diversityCount =
    (input.mikrohidro > 0 ? 1 : 0) +
    (input.surya > 0 ? 1 : 0) +
    (input.angin > 0 ? 1 : 0) +
    (input.biomassa > 0 ? 1 : 0);

  // Over-extracting hydro (>3 units) hurts river ecosystem; biogas & solar boost eco score
  const ecoPenalty = input.mikrohidro >= 4 ? 20 : input.mikrohidro === 3 ? 8 : 0;
  const ecoReasonBoost = input.decisionId === 'm6_reason_eco' ? 6 : 0;
  const ecoScore = Math.max(
    25,
    Math.min(100, 66 + input.biomassa * 6 + input.surya * 4 + input.ecoBonus + ecoReasonBoost - ecoPenalty),
  );

  const supplyOkBoth = rainSupply >= demand && drySupply >= demand;
  const citizenSatisfaction = Math.max(
    20,
    Math.min(
      100,
      Math.round(
        48 +
          (supplyOkBoth ? 24 : activeSupply >= demand ? 12 : 0) +
          diversityCount * 4 +
          (withinBudget ? 10 : -15) +
          input.harborBonus +
          (ecoScore >= 75 ? 6 : 0),
      ),
    ),
  );

  const lightLevel = Math.min(100, Math.round((Math.min(rainSupply, drySupply) / demand) * 100));

  let passed = false;
  let statusLabel = 'Rencana Belum Seimbang';
  let causeSentence = '';
  let hintSentence: string | null = null;

  if (!withinBudget) {
    statusLabel = 'Melebihi Anggaran Pulau';
    causeSentence = `Biaya rencana (${totalCost}) melampaui anggaran pulau (${input.budget}). Kurangi sebagian unit agar terjangkau warga.`;
    hintSentence = `Atur komposisi hingga total biaya <= ${input.budget} tanpa mengorbankan pasokan di kedua musim.`;
  } else if (rainSupply < demand) {
    causeSentence = `Pada Musim Hujan, pasokan hanya ${rainSupply}/${demand} karena panel surya melemah saat langit sering mendung.`;
    hintSentence = 'Tambahkan Mikrohidro, Turbin Angin, atau Biogas agar pasokan Musim Hujan >= 95.';
  } else if (drySupply < demand) {
    causeSentence = `Pada Musim Kemarau, pasokan hanya ${drySupply}/${demand} karena debit sungai menyusut.`;
    hintSentence = 'Tambahkan Panel Surya atau Biogas agar pasokan Musim Kemarau >= 95.';
  } else if (diversityCount < 3) {
    causeSentence =
      'Pasokan memang cukup, tetapi pulau terlalu bergantung pada sedikit sumber energi sehingga rentan jika terjadi kerusakan.';
    hintSentence = 'Gunakan minimal 3 jenis sumber energi terbarukan agar sistem pulau saling menopang.';
  } else {
    passed = true;
    statusLabel = 'Rencana Masa Depan Disetujui!';
    causeSentence = `Bauran energimu memasok ${rainSupply} daya (Hujan) dan ${drySupply} daya (Kemarau) dalam anggaran (${totalCost}/${input.budget}) dengan skor lingkungan ${ecoScore}% dan kepuasan warga ${citizenSatisfaction}%!`;
  }

  return {
    rainSupply,
    drySupply,
    activeSupply,
    demand,
    totalCost,
    withinBudget,
    ecoScore,
    citizenSatisfaction,
    lightLevel,
    passed,
    statusLabel,
    causeSentence,
    hintSentence,
  };
}

/* ======================== CONNECTED VILLAGE CONSEQUENCES ======================== */
export function computeVillageConsequences(
  decisions: Partial<Record<MissionId, string>>,
): VillageConsequences {
  const trail: { sourceMission: MissionId; text: string }[] = [];

  // Mission 1 -> Mission 2, 5, 6
  const m1Max = decisions[1] === 'm1_max_turbine';
  const mission2Budget = m1Max ? 80 : 100;
  const riverHealthBonus = m1Max ? -6 : decisions[1] ? 8 : 0;
  const mission2BudgetNote = m1Max
    ? 'Dari Misi 1 (Basecamp Rinjani): Karena aliran sawah sempat dikurangi, panen turun sehingga anggaran Misi 2 menjadi 80 poin.'
    : decisions[1]
      ? 'Dari Misi 1 (Basecamp Rinjani): Pembagian air sungai yang adil menjaga panen desa, sehingga anggaran Misi 2 penuh (100 poin) dan sungai sehat.'
      : 'Anggaran awal sekolah: 100 poin.';
  if (decisions[1]) {
    trail.push({ sourceMission: 1, text: mission2BudgetNote });
  }

  // Mission 2 (Sun Power) -> Mission 3, 5, 6
  const m2Panel = decisions[2] === 'm2_more_panel';
  const m2Battery = decisions[2] === 'm2_more_battery';
  const mission3Budget = m2Panel ? 85 : 100;
  const mission3ReservePower = m2Battery ? 16 : decisions[2] ? 8 : 10;
  const mission3Note = m2Panel
    ? 'Dari Misi 2 (Atap Sekolah): Menambah panel surya membuat anggaran Misi 3 lebih hemat (85 poin), namun daya siang pulau kuat.'
    : decisions[2]
      ? 'Dari Misi 2 (Atap Sekolah): Menambah baterai memberi cadangan listrik kuat (+16) untuk krisis Misi 5 dan anggaran Misi 3 tetap penuh (100 poin).'
      : 'Anggaran awal pesisir: 100 poin.';
  if (decisions[2]) {
    trail.push({ sourceMission: 2, text: mission3Note });
  }

  // Mission 3 (Wind Hunter) -> Mission 4, 5, 6
  const m3Dock = decisions[3] === 'm3_windy_dock';
  const m3Safe = decisions[3] === 'm3_safe_hill';
  const windSurplusPower = m3Dock ? 12 : m3Safe ? 6 : 6;
  const harborSatisfactionBonus = m3Safe ? 8 : m3Dock ? -5 : 0;
  const mission4Note = m3Dock
    ? 'Dari Misi 3 (Desa Pesisir): Turbin di ujung dermaga memberi surplus daya angin (+12) untuk Misi 5, walau ruang berlabuh nelayan menyempit.'
    : decisions[3]
      ? 'Dari Misi 3 (Desa Pesisir): Turbin di bukit pesisir menjaga dermaga aman sehingga kepuasan warga naik (+8) menuju Misi 6.'
      : 'Pasokan angin pesisir siap terhubung ke jaringan pulau.';
  if (decisions[3]) {
    trail.push({ sourceMission: 3, text: mission4Note });
  }

  // Mission 4 (Biomassa) -> Mission 5, 6, Lab
  const m4Cook = decisions[4] === 'm4_cooking';
  const m4Elec = decisions[4] === 'm4_electricity';
  const labBonusBudget = m4Cook ? 20 : 0;
  const labBonusBiogas = m4Elec ? 18 : 0;
  const labStartMode = m4Cook ? 'masak' : m4Elec ? 'listrik' : 'netral';

  const mission5ReservePower = mission3ReservePower + windSurplusPower + (m4Elec ? 16 : 6);
  const mission5Note = `Dari Misi 1–4: Total cadangan lintas sumber saat krisis mencapai +${mission5ReservePower} daya (baterai sekolah +${mission3ReservePower}, angin pesisir +${windSurplusPower}, biogas +${m4Elec ? 16 : 6}).`;
  if (decisions[4]) {
    trail.push({
      sourceMission: 4,
      text: m4Cook
        ? 'Dari Misi 4 (Peternakan): Biogas untuk memasak menghemat biaya warga sehingga anggaran Misi 6 & LAB bertambah +20 poin.'
        : 'Dari Misi 4 (Peternakan): Biogas untuk genset listrik memberi cadangan daya stabil anti-cuaca (+16) saat krisis Misi 5 & LAB.',
    });
  }

  // Mission 5 -> Mission 6
  const m5FishBonus = decisions[5] === 'm5_prio_pendingin' ? 10 : 0;
  const m5ClinicBonus = decisions[5] === 'm5_prio_puskesmas' ? 6 : 0;
  if (decisions[5]) {
    trail.push({
      sourceMission: 5,
      text:
        decisions[5] === 'm5_prio_pendingin'
          ? 'Dari Misi 5 (Krisis Jaringan): Menjaga pendingin ikan menyelamatkan hasil tangkapan (+10 anggaran Misi 6).'
          : decisions[5] === 'm5_prio_puskesmas'
            ? 'Dari Misi 5 (Krisis Jaringan): Mendahulukan puskesmas meningkatkan kepercayaan dan kepuasan warga di Misi 6.'
            : 'Dari Misi 5 (Krisis Jaringan): Pengalaman mengatasi tiga gangguan memperkuat kesiapan rencana pulau di Misi 6.',
    });
  }

  const summitBudget = 160 + labBonusBudget + m5FishBonus - (m1Max ? 8 : 0);
  const summitEcoBonus = riverHealthBonus;
  const summitNote = `Dari Misi 1–5: Anggaran rencana pulau saat ini ${summitBudget} poin${m4Cook ? ' (termasuk hemat dapur biogas +20)' : ''}${m5FishBonus ? ' (+10 ekonomi ikan)' : ''}${m1Max ? ' (-8 akibat panen Misi 1 sempat turun)' : ''}.`;

  const labNote = m4Cook
    ? 'Dari Misi 4: Biogas untuk memasak menghemat biaya warga sehingga ENERGENZ LAB mendapat bonus anggaran +20 poin!'
    : m4Elec
      ? 'Dari Misi 4: Biogas untuk listrik memberi ENERGENZ LAB bonus pasokan listrik biomassa stabil (+18 daya)!'
      : 'Selesaikan semua 6 misi untuk membuka dan memanfaatkan bonus keputusanmu di ENERGENZ LAB.';

  return {
    mission2Budget,
    mission2BudgetNote,
    riverHealthBonus,
    mission3Budget,
    mission3ReservePower,
    mission3Note,
    mission4Note,
    windSurplusPower,
    harborSatisfactionBonus: harborSatisfactionBonus + m5ClinicBonus,
    mission5ReservePower,
    mission5Note,
    summitBudget,
    summitEcoBonus,
    summitNote,
    labBonusBudget,
    labBonusBiogas,
    labStartMode,
    labNote,
    impactTrail: trail,
  };
}

export function calculateMissionXp(attempts: number, reflectionCorrect: number): {
  baseXp: number;
  firstTryBonus: number;
  reflectionXp: number;
  totalXp: number;
} {
  const baseXp = 100;
  const firstTryBonus = attempts <= 1 ? 20 : 0;
  const safeCorrect = Math.max(0, Math.min(3, Math.round(reflectionCorrect)));
  const reflectionXp = safeCorrect * 10;
  return {
    baseXp,
    firstTryBonus,
    reflectionXp,
    totalXp: baseXp + firstTryBonus + reflectionXp,
  };
}

export function gradeTest(
  questions: TestQuestion[],
  selectedTexts: Record<number, string>,
): {
  correctFlags: boolean[];
  correctCount: number;
  score: number;
  orderedAnswers: string[];
} {
  const correctFlags: boolean[] = [];
  const orderedAnswers: string[] = [];
  let correctCount = 0;

  for (const q of questions) {
    const picked = selectedTexts[q.number] ?? '';
    orderedAnswers.push(picked);
    const correctOption = q.options.find((o) => o.isCorrect);
    const isCorrect = Boolean(correctOption && picked === correctOption.text);
    correctFlags.push(isCorrect);
    if (isCorrect) correctCount += 1;
  }

  const score = Math.round((correctCount / questions.length) * 100);
  return { correctFlags, correctCount, score, orderedAnswers };
}

export interface LabAllocation {
  mikrohidro: number; // 0..4 units
  angin: number; // 0..4 units
  surya: number; // 0..4 units
  biomassa: number; // 0..4 units
}

export interface LabEvaluation {
  weather: WeatherCondition;
  totalCost: number;
  maxBudget: number;
  withinBudget: boolean;
  powerBySource: {
    mikrohidro: number;
    angin: number;
    surya: number;
    biomassa: number;
  };
  totalPower: number;
  demandTotal: number; // Rumah (30) + Sekolah (25) + Puskesmas (35) = 90
  poweredBuildings: {
    rumah: boolean;
    sekolah: boolean;
    puskesmas: boolean;
  };
  allPowered: boolean;
  summarySentence: string;
}

export const LAB_UNIT_COSTS = {
  mikrohidro: 26,
  angin: 24,
  surya: 20,
  biomassa: 22,
};

export function evaluateLabGrid(
  allocation: LabAllocation,
  weather: WeatherCondition,
  consequences: VillageConsequences,
): LabEvaluation {
  const maxBudget = 160 + consequences.labBonusBudget;
  const totalCost =
    allocation.mikrohidro * LAB_UNIT_COSTS.mikrohidro +
    allocation.angin * LAB_UNIT_COSTS.angin +
    allocation.surya * LAB_UNIT_COSTS.surya +
    allocation.biomassa * LAB_UNIT_COSTS.biomassa;

  const weatherMult: Record<
    WeatherCondition,
    { mikrohidro: number; angin: number; surya: number; biomassa: number }
  > = {
    cerah: { mikrohidro: 22, angin: 16, surya: 24, biomassa: 18 },
    mendung: { mikrohidro: 24, angin: 22, surya: 9, biomassa: 18 },
    kemarau: { mikrohidro: 10, angin: 18, surya: 25, biomassa: 18 },
  };

  const m = weatherMult[weather];
  const powerBySource = {
    mikrohidro: Math.round(allocation.mikrohidro * m.mikrohidro),
    angin: Math.round(allocation.angin * m.angin),
    surya: Math.round(allocation.surya * m.surya),
    biomassa: Math.round(allocation.biomassa * m.biomassa + consequences.labBonusBiogas),
  };

  const totalPower =
    powerBySource.mikrohidro +
    powerBySource.angin +
    powerBySource.surya +
    powerBySource.biomassa;

  const demandTotal = 90;
  const withinBudget = totalCost <= maxBudget;

  const puskesmas = totalPower >= 35;
  const rumah = totalPower >= 65;
  const sekolah = totalPower >= 90;
  const allPowered = withinBudget && puskesmas && rumah && sekolah;

  let summarySentence = '';
  if (!withinBudget) {
    summarySentence = `Biaya kombinasi (${totalCost}) melebihi anggaran pulau (${maxBudget}). Kurangi sebagian unit agar hemat dan seimbang.`;
  } else if (allPowered) {
    summarySentence = `Hebat! Pada cuaca ${weather}, bauran energimu menghasilkan ${totalPower} daya sehingga Rumah, Sekolah, dan Puskesmas menyala terang!`;
  } else if (weather === 'mendung' && allocation.surya >= 3 && allocation.angin + allocation.biomassa < 2) {
    summarySentence =
      'Saat mendung, panel surya turun drastis. Gabungkan dengan turbin angin, mikrohidro, atau biomassa agar listrik tetap cukup.';
  } else if (weather === 'kemarau' && allocation.mikrohidro >= 3 && allocation.surya + allocation.biomassa < 2) {
    summarySentence =
      'Saat kemarau, debit sungai mengecil sehingga daya mikrohidro turun. Tambahkan panel surya atau biomassa sebagai penyeimbang.';
  } else {
    summarySentence = `Total daya baru ${totalPower}/${demandTotal}. Tambah kombinasi sumber energi yang saling melengkapi sesuai cuaca ${weather}.`;
  }

  return {
    weather,
    totalCost,
    maxBudget,
    withinBudget,
    powerBySource,
    totalPower,
    demandTotal,
    poweredBuildings: { rumah, sekolah, puskesmas },
    allPowered,
    summarySentence,
  };
}
