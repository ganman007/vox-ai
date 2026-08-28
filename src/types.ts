export type ScreenType = 'home' | 'dashboard' | 'models' | 'stack' | 'enterprise' | 'tts';

export type KokoroPrecision = 'q4' | 'q8' | 'fp32';

export interface KokoroPrecisionConfig {
  precision: KokoroPrecision;
  name: string;
  memoryMB: number;
  speedMultiplier: number;
  latencyMs: number;
  tokensPerSec: number;
  qualityScore: string;
  spectralDistortion: string;
  recommendedFor: string;
  description: string;
}

export interface KokoroVoice {
  id: string;
  name: string;
  gender: 'Female' | 'Male';
  accent: 'American' | 'British' | 'Japanese' | 'Mandarin' | 'Neutral';
  language: string;
  langCode: string;
  tone: string;
  description: string;
  avatar: string;
  tags: string[];
  sampleText: string;
  basePitch: number;
  baseRate: number;
}

export interface TTSGenerationState {
  isGenerating: boolean;
  progress: number;
  currentStage: string;
  tokensDecoded: number;
  totalTokens: number;
  audioBlob: Blob | null;
  audioUrl: string | null;
  waveformData: number[];
  latencyMs: number;
  rtf: number;
  phonemes: string;
  durationSecs: number;
  precision: KokoroPrecision;
  voice: KokoroVoice;
}

export interface TTSHistoryItem {
  id: string;
  text: string;
  voiceId: string;
  voiceName: string;
  precision: KokoroPrecision;
  timestamp: string;
  durationSecs: number;
  audioUrl?: string;
  blob?: Blob;
  latencyMs: number;
}

export interface TranscriptSegment {
  id: string;
  timecode: string;
  seconds: number;
  speaker: string;
  speakerId: number;
  text: string;
  confidence: number;
  isHighlighted?: boolean;
}

export interface ActiveGeneration {
  id: string;
  filename: string;
  status: 'Processing' | 'Optimizing' | 'Completed' | 'Queued';
  progress: number;
  duration: string;
  size: string;
  model: string;
}

export interface AcousticModel {
  id: string;
  name: string;
  version: string;
  description: string;
  accuracyWER: string;
  latency: string;
  latencyNumber: number;
  languageSupport: string;
  tags: string[];
  category: 'Industry-Specific' | 'Global Languages' | 'Ultra-Fast' | 'Broadcast' | 'IoT' | 'Text-to-Speech (TTS)';
  architecture: 'Conformer' | 'Transformer' | 'Hybrid RNN-T' | 'Kokoro Diffusion / StyleTTS';
  icon: string;
  isPopular?: boolean;
  isTTS?: boolean;
  quantizations?: KokoroPrecision[];
  sampleTranscription?: string;
}

export interface TranscriptionSettings {
  language: string;
  model: string;
  speakerDiarization: boolean;
  profanityFilter: boolean;
  customVocabulary: string;
  punctuation: boolean;
  boostKeywords: boolean;
}

