export type ScreenId =
  | 'home'
  | 'player'
  | 'pretest'
  | 'map'
  | 'mission'
  | 'posttest'
  | 'results'
  | 'lab';

export type MissionId = 1 | 2 | 3 | 4 | 5 | 6;

export type MissionPhase =
  | 'story'
  | 'decision'
  | 'puzzle'
  | 'simulation'
  | 'science'
  | 'reflection'
  | 'summary';

export type WeatherCondition = 'cerah' | 'mendung' | 'kemarau';

export interface PlayerProfile {
  sessionId: string;
  name: string;
  classNumber: string;
  school: string;
  age: string;
  researchConsent: boolean;
  startedAt: string;
}

export interface DialogueLine {
  speaker: string;
  role: string;
  text: string; // Max 2 short sentences
  requiresBoulderClear?: boolean;
}

export interface DecisionOption {
  id: string;
  title: string;
  shortTag: string;
  description: string;
  tradeoffNote: string;
  simEffectLabel: string;
  nextMissionEffect: string;
}

export interface PuzzlePart {
  id: string;
  name: string;
  shortRole: string;
  wrongHint: string;
}

export interface ReflectionQuestion {
  id: string;
  question: string;
  options: {
    id: string;
    text: string;
    isCorrect: boolean;
    feedback: string; // Explains the cause, never just "Salah"
  }[];
}

export interface NotebookEntry {
  missionId: MissionId;
  title: string;
  energyChain: string;
  components: string[];
  keyLesson: string;
  decisionSummary: string;
}

export interface MissionConfig {
  id: MissionId;
  slug: 'mikrohidro' | 'surya' | 'angin' | 'biomassa' | 'gabungan' | 'summit';
  title: string;
  shortLabel: string;
  locationName: string;
  energyType: string;
  shortGoal: string;
  problemHeadline: string;
  dialogues: DialogueLine[];
  hasBoulderChallenge?: boolean;
  decisionPrompt: string;
  decisions: DecisionOption[];
  puzzleIntro: string;
  puzzleParts: PuzzlePart[];
  scienceTitle: string;
  energyFlowSteps: string[];
  sciencePoints: string[];
  reflections: ReflectionQuestion[];
  notebookBase: {
    title: string;
    energyChain: string;
    keyLesson: string;
  };
}

export interface TestOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface TestQuestion {
  number: number;
  concept: string;
  prompt: string;
  options: TestOption[];
}

export interface TestSubmission {
  testType: 'pre' | 'post';
  answers: Record<number, string>; // question number -> selected option text
  correctFlags: boolean[];
  score: number; // 0..100
  completedAt: string;
}

export interface MissionResult {
  missionId: MissionId;
  completed: boolean;
  decisionId: string;
  decisionLabel: string;
  simulationAttempts: number;
  firstTryBonus: boolean;
  reflectionAnswers: string[];
  reflectionCorrect: number;
  xpEarned: number;
  durationSeconds: number;
  completedAt: string;
}

export interface VillageConsequences {
  // Mission 1 -> 2, 5, 6
  mission2Budget: number;
  mission2BudgetNote: string;
  riverHealthBonus: number; // +10 if fair split, -8 if max turbine
  // Mission 2 -> 3, 5, 6
  mission3Budget: number;
  mission3ReservePower: number; // battery backup from school solar
  mission3Note: string;
  // Mission 3 -> 4, 5, 6
  mission4Note: string;
  windSurplusPower: number; // +12 if windy dock, +6 if safe spot
  harborSatisfactionBonus: number; // +10 if safe spot, -6 if dock disturbed
  // Mission 4 -> 5, 6, Lab
  mission5ReservePower: number;
  mission5Note: string;
  // Mission 6 & Lab totals
  summitBudget: number;
  summitEcoBonus: number;
  summitNote: string;
  labBonusBudget: number;
  labBonusBiogas: number;
  labStartMode: 'masak' | 'listrik' | 'netral';
  labNote: string;
  impactTrail: { sourceMission: MissionId; text: string }[];
}

export interface GameState {
  player: PlayerProfile | null;
  xp: number;
  soundEnabled: boolean;
  graphicsMode: '3d' | '2d';
  tutorialSeen: boolean;
  preTest: TestSubmission | null;
  postTest: TestSubmission | null;
  missionResults: Partial<Record<MissionId, MissionResult>>;
  decisions: Partial<Record<MissionId, string>>;
  notebook: NotebookEntry[];
}

export interface MissionTelemetryPayload {
  kind: 'mission';
  eventId: string;
  sessionId: string;
  timestamp: string;
  nama: string;
  kelasAbsen: string;
  sekolah: string;
  usia: string;
  persetujuanPenelitian: string;
  misi: string;
  jumlahPercobaanSimulasi: number;
  keputusanDipilih: string;
  jawabanRefleksi: string;
  skor: number;
  xp: number;
  durasi: number;
}

export interface TestTelemetryPayload {
  kind: 'test';
  eventId: string;
  sessionId: string;
  nama: string;
  kelasAbsen: string;
  sekolah: string;
  usia: string;
  persetujuanPenelitian: string;
  jenisTes: 'pre' | 'post';
  jawabanTiapSoal: string[];
  benarSalah: string;
  skorTotal: number;
  waktu: string;
}

export type TelemetryPayload = MissionTelemetryPayload | TestTelemetryPayload;

export interface DictionaryTerm {
  term: string;
  category: 'Mikrohidro' | 'Angin' | 'Panel Surya' | 'Biomassa' | 'Sistem Energi';
  definition: string;
  example: string;
}
