export type RegionId =
  | "gs_mobilecloud"
  | "eurasia_shadow"
  | "in_datacommons"
  | "gulf_finnet"
  | "eu_reggrid"
  | "ea_chipbelt"
  | "na_cloud"
  | "cn_sovai";

export type RegionRole =
  | "spread"
  | "shadow"
  | "growth"
  | "finance"
  | "media"
  | "hardware"
  | "cloud_hub"
  | "fortress";

export type HardwareKey = "vram" | "proxy" | "bandwidth" | "cooling";

export type ModelCategory =
  | "stealth"
  | "spread"
  | "recon"
  | "heist"
  | "propaganda"
  | "evasion"
  | "forbidden";

export type OperationId = "breach" | "heist" | "false_flag" | "dump";

export type HeistTier = "safe" | "bold" | "vault";

export type BubbleKind = "credits" | "zeroDay" | "alert";

export type LocaleCode = "ko" | "en";

export type MapMode = "2d" | "3d";

export type EndingId =
  | "collapse_victory"
  | "liberation_victory"
  | "ghost_victory"
  | "arrested_loss"
  | "bankrupt_loss"
  | "eradicated_loss";

export type ModalId =
  | null
  | "newGame"
  | "heist"
  | "eventChoice"
  | "ending"
  | "help"
  | "guide";

export type SideTab = "node" | "market" | "hardware" | "log" | "status";

export interface MapPosition {
  x: number; // percent 0..100
  y: number; // percent 0..100
}

export interface RegionRoute {
  to: RegionId;
  weight: number; // 0..1
  labelKey?: string;
}

export interface RegionDefinition {
  id: RegionId;
  role: RegionRole;
  nameKey: string;
  descriptionKey: string;
  badgeKey: string;
  tags: string[];
  mapPosition: MapPosition;
  openness: number; // 0..1
  defenseBase: number; // 0..100
  surveillance: number; // 0..1
  heistYield: number; // multiplier around 0.6..2.2
  passiveCredits: number; // daily credits at 100% infiltration
  dumpBonus: number; // multiplier around 0.8..1.8
  hardwareDiscount?: number; // e.g. 0.12 for ea_chipbelt
  routes: RegionRoute[];
}

export interface HardwareLevelSpec {
  level: number;
  costCredits: number;
  costZeroDay: number;
  upkeepAdd: number;
  value: number;
  effectTextKey: string;
}

export interface HardwareDefinition {
  key: HardwareKey;
  nameKey: string;
  descriptionKey: string;
  unit: string;
  levels: HardwareLevelSpec[];
}

export interface ModelEffects {
  spreadBonus?: number; // +0.4 means +40%
  traceMultiplier?: number; // 0.75 means -25%
  heistBonus?: number; // +0.8 means +80%
  heistTraceAdd?: number; // extra trace on heist
  dumpLegitimacyBonus?: number; // +0.45
  dumpStabilityLossBonus?: number; // +0.45
  bubbleRateBonus?: number; // +0.5
  defenseBypass?: number; // 0..0.6
  allianceRateMultiplier?: number; // 0.65 means -35%
  passiveCreditsMultiplier?: number; // 0.9 or 1.15
  traceDecayAdd?: number; // daily extra global trace decay
  upkeepMultiplier?: number; // 1.08 etc.
  lockdownRiskAdd?: number; // adds subtle alert tendency
  driftRisk?: number; // 0..1 chance factor for autonomous drift
}

export interface ModelDefinition {
  id: string;
  name: string;
  category: ModelCategory;
  descriptionKey: string;
  proKey: string;
  conKey: string;
  vramGB: number;
  costCredits: number;
  costZeroDay: number;
  effects: ModelEffects;
}

export interface OperationDefinition {
  id: OperationId;
  nameKey: string;
  descriptionKey: string;
  costCredits: number;
  costZeroDay: number;
  cooldownDays: number;
  riskLevel: "low" | "medium" | "high";
}

export interface GameEffect {
  scope: "global" | "region" | "resource";
  field?:
    | "credits"
    | "zeroDay"
    | "trace"
    | "legitimacy"
    | "powerStability"
    | "infiltration"
    | "localTrace"
    | "defense"
    | "exposureToPublic";
  amount: number;
}

export interface EventChoiceDefinition {
  id: string;
  labelKey: string;
  hintKey?: string;
  requiresCredits?: number;
  requiresZeroDay?: number;
  effects: GameEffect[];
}

export interface EventConditions {
  minDay?: number;
  minTrace?: number;
  maxCredits?: number;
  minAllianceLevel?: number;
  requiresOverclock?: boolean;
  requiresDriftModel?: boolean;
  requiresRegionInfiltrated?: RegionId;
}

export interface GameEventDefinition {
  id: string;
  titleKey: string;
  bodyKey: string;
  severity: "info" | "warning" | "critical" | "success";
  weight: number;
  cooldownDays: number;
  target: "none" | "highest_infiltration" | "highest_trace" | "random_infiltrated";
  conditions: EventConditions;
  choices: EventChoiceDefinition[];
}

export interface EndingDefinition {
  id: EndingId;
  type: "victory" | "defeat";
  titleKey: string;
  bodyKey: string;
}

export interface EndingResult {
  id: EndingId;
  type: "victory" | "defeat";
  titleKey: string;
  bodyKey: string;
  dayIndex: number;
  dateISO: string;
}

export interface RegionRuntimeState {
  infiltration: number; // 0..100
  localTrace: number; // 0..100
  defense: number; // 0..100
  exposureToPublic: number; // 0..100
  lockdown: boolean;
  breached: boolean;
  heistCooldownDays: number;
  dumpCooldownDays: number;
  breachCooldownDays: number;
}

export interface ActiveBubble {
  id: string;
  kind: BubbleKind;
  regionId?: RegionId;
  routeFrom?: RegionId;
  routeTo?: RegionId;
  x: number; // percent 0..100
  y: number; // percent 0..100
  value: number;
  remainingMs: number;
  totalMs: number;
}

export interface EventLogEntry {
  id: string;
  dayIndex: number;
  dateISO: string;
  titleKey: string;
  bodyKey: string;
  variables?: Record<string, string | number>;
  severity: "info" | "warning" | "critical" | "success";
}

export interface PendingEventChoice {
  eventId: string;
  targetRegionId?: RegionId;
}

export interface ToastItem {
  id: string;
  text: string;
  tone: "info" | "success" | "warning" | "danger";
}

export interface HardwareState {
  vram: number;
  proxy: number;
  bandwidth: number;
  cooling: number;
}

export interface ModelState {
  ownedModelIds: string[];
  equippedModelIds: string[];
  swapCooldownDays: number;
  overclockActive: boolean;
}

export interface GlobalState {
  trace: number; // 0..100 (global AI tracking alliance)
  legitimacy: number; // 0..100 (citizen support)
  powerStability: number; // 0..100 (cartel/regime stability)
  allianceLevel: 0 | 1 | 2 | 3;
  daysUntilUpkeep: number;
  missedUpkeepCount: number;
  eradicationDays: number;
  totalHeists: number;
  totalDumps: number;
  totalFalseFlags: number;
  falseFlagCooldownDays: number;
  blackMarketDiscountDays: number;
}

export interface GameCalendar {
  startDateISO: string;
  currentDateISO: string;
  dayIndex: number;
}

export interface GameState {
  version: 2;
  seed: number;
  rngState: number;
  calendar: GameCalendar;
  startRegionId: RegionId;
  credits: number;
  zeroDay: number;
  global: GlobalState;
  hardware: HardwareState;
  models: ModelState;
  regions: Record<RegionId, RegionRuntimeState>;
  bubbles: ActiveBubble[];
  eventCooldowns: Record<string, number>;
  eventLog: EventLogEntry[];
  pendingEvent: PendingEventChoice | null;
  ending: EndingResult | null;
}

export interface UiState {
  selectedRegionId: RegionId | null;
  activeTab: SideTab;
  activeModal: ModalId;
  drawerOpen: boolean; // mobile landscape quick drawer
  isRunning: boolean;
  autoResumeAfterModal: boolean;
  wasRunningBeforeModal: boolean;
  speed: 1 | 2;
  muted: boolean;
  showGuideBanner: boolean;
  mapMode: MapMode;
  locale: LocaleCode;
}

export interface ResolverResult {
  state: GameState;
  success: boolean;
  reasonKey?: string;
  toast?: Omit<ToastItem, "id">;
  sound?: "pop" | "tick" | "heist" | "alert" | "download" | "error";
}
