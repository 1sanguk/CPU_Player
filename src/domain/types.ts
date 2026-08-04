export type Importance = "low" | "normal" | "high";
export type GameStatus = "playing" | "paused" | "won" | "lost";
export type KeyAction =
  | "job1" | "job2" | "job3" | "job4" | "job5" | "job6" | "job7" | "job8" | "job9"
  | "worker1" | "worker2" | "worker3" | "worker4"
  | "cooling" | "pause" | "mute" | "help" | "dock";
export type KeyBindings = Record<KeyAction, string>;

export type Job = {
  id: string;
  arrivalOrder: number;
  name: string;
  icon: string;
  durationMs: number;
  remainingMs: number;
  deadlineMs: number;
  bonusEligible?: boolean;
  requiredWorkerId?: number;
  heatOnAssign?: number;
  spawnCount?: number;
  completionUnits?: number;
  importance: Importance;
  score: number;
};

export type WorkerSlot = {
  id: number;
  job: Job | null;
};

export type GameState = {
  status: GameStatus;
  gameDurationMs: number;
  remainingGameMs: number;
  nextJobInMs: number;
  waitingJobs: Job[];
  workers: WorkerSlot[];
  score: number;
  completedJobs: number;
  temperature: number;
  coolingRemainingMs: number;
  expiredJobs: number;
  bonusJobs: number;
  maxTemperature: number;
  activeEvent: import("./stageDesign").StageEventType | null;
  eventRemainingMs: number;
  nextEventInMs: number;
  skillCooldowns: Record<string, number>;
  message: string;
  modifiers: GameModifiers;
};

export type GameModifiers = {
  level: number;
  arrivalIntervalMultiplier: number;
  processingSpeedMultiplier: number;
  jobDurationMultiplier: number;
  bonusTimeMultiplier: number;
  scoreMultiplier: number;
  coolingMultiplier: number;
};

export type PlayerSettings = {
  bgmEnabled: boolean;
  soundEnabled: boolean;
  bgmVolume: number;
  soundVolume: number;
  screenShakeEnabled: boolean;
  volume: number;
  keyBindings: KeyBindings;
};

export type Player = {
  id: string;
  username: string;
  highScore: number;
  highScoreAchievedAt: string | null;
  coins: number;
  lifetimeCoins: number;
  purchasedItems: string[];
  equippedTheme: string;
  equippedAvatar: string;
  achievementIds: string[];
  seenAchievementIds: string[];
  stats: PlayerStats;
  settings: PlayerSettings;
};

export type PlayerStats = {
  gamesPlayed: number;
  wins: number;
  totalScore: number;
  totalCoinsEarned: number;
  totalJobsCompleted: number;
  totalBonusJobs: number;
  bestJobsCompleted: number;
};

export type GameResultSummary = {
  score: number;
  earnedCoins: number;
  completedJobs: number;
  bonusJobs: number;
  won: boolean;
};

export type RankingEntry = Pick<Player, "id" | "username" | "highScore" | "highScoreAchievedAt" | "equippedAvatar">;

export type LoginResult =
  | { status: "loggedIn"; player: Player; created: boolean }
  | { status: "invalidPassword" }
  | { status: "captchaRequired" }
  | { status: "invalidInput"; message: string };

export type LoginCredentials = {
  username: string;
  password: string;
  captchaToken?: string;
  robotVerified?: boolean;
};
