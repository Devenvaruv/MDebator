import type { AgentId } from "./domain";

export interface AgentAudioPlayer {
  enqueue(agentId: AgentId, audio: ArrayBuffer | Uint8Array, mimeType?: string): void;
  stop(agentId?: AgentId): void;
}

export interface HumanVoiceInputState {
  permission: "unknown" | "granted" | "denied";
  listening: boolean;
  processing: boolean;
  transcript: string;
  voiceActivity: number;
}

export interface HumanVoiceInput {
  getState(): HumanVoiceInputState;
  requestPermission(): Promise<HumanVoiceInputState["permission"]>;
  startListening(): Promise<void>;
  stopListening(): Promise<void>;
  resetTranscript(): void;
}
