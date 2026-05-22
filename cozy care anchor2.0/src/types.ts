export interface AcceptanceEntry {
  id: number;
  text: string;
  date: string;
}

export interface RealityCheckEntry {
  id: number;
  thought: string;
  evidenceAgainst?: string;
  balancedThought: string;
  date: string;
}

export type TabType = 'interceptor' | 'impermanence' | 'play';

export type ImpulseStage = 'idle' | 'countdown' | 'typing' | 'sent';

export interface BreathSession {
  id: number;
  durationSeconds: number;
  date: string;
}
