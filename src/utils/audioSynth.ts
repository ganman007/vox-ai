/**
 * Kokoro-82M Audio Synthesizer Engine & WAV Generator
 * Handles text-to-phoneme conversion, Web Audio API synthesis,
 * quantization artifacts simulation (q4 / q8 / fp32), and RIFF WAV encoding.
 */

import { KokoroPrecision, KokoroVoice } from '../types';

// Map of words to phonetic approximations (IPA) for Kokoro-82M neural tokenizer visualization
const PHONETIC_MAP: Record<string, string> = {
  welcome: 'ˈwɛlkəm',
  to: 'tuː',
  the: 'ðə',
  kokoro: 'kəˈkɔːroʊ',
  neural: 'ˈnjʊərəl',
  engine: 'ˈɛndʒɪn',
  speech: 'spiːtʃ',
  intelligence: 'ɪnˈtɛlɪdʒəns',
  audio: 'ˈɔːdioʊ',
  voice: 'vɔɪs',
  synthesis: 'ˈsɪnθəsɪs',
  model: 'ˈmɒdəl',
  latency: 'ˈleɪtənsi',
  precision: 'prɪˈsɪʒən',
  parameters: 'pəˈræmɪtərz',
  fast: 'fæst',
  accurate: 'ˈækjʊrət',
  future: 'ˈfjuːtʃər',
  quantum: 'ˈkwɒntəm',
  technology: 'tɛkˈnɒlədʒi',
  realtime: 'ˈrɪəltaɪm',
  market: 'ˈmɑːrkɪt',
  growth: 'ɡroʊθ',
  system: 'ˈsɪstəm',
  online: 'ˈɒnlaɪn',
};

/**
 * Converts input text into Kokoro IPA phoneme stream representation
 */
export function convertTextToPhonemes(text: string): string {
  const words = text
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/);

  const phonemes = words.map((w) => {
    if (PHONETIC_MAP[w]) return PHONETIC_MAP[w];
    // Rule-based phonetic approximation fallback
    return w
      .replace(/th/g, 'θ')
      .replace(/sh/g, 'ʃ')
      .replace(/ch/g, 'tʃ')
      .replace(/ee|ea/g, 'iː')
      .replace(/oo/g, 'uː')
      .replace(/ai|ay/g, 'eɪ')
      .replace(/ou|ow/g, 'aʊ')
      .replace(/ing/g, 'ɪŋ')
      .replace(/tion/g, 'ʃən');
  });

  return `/${phonemes.join(' · ')}/`;
}

/**
 * Generate simulated waveform amplitude points for visualization
 */
export function generateWaveformSamples(
  length: number = 64,
  seed: number = 42,
  precision: KokoroPrecision = 'fp32'
): number[] {
  const samples: number[] = [];
  const noiseFloor = precision === 'q4' ? 0.08 : precision === 'q8' ? 0.03 : 0.005;

  for (let i = 0; i < length; i++) {
    const angle = (i / length) * Math.PI * 8;
    const base = Math.sin(angle) * 0.4 + Math.sin(angle * 2.3 + seed) * 0.3 + Math.cos(angle * 0.7) * 0.3;
    const noise = (Math.sin(i * 99 + seed) * 0.5 + 0.5) * noiseFloor;
    const normalized = Math.max(12, Math.min(98, Math.round((Math.abs(base) + noise) * 85 + 15)));
    samples.push(normalized);
  }
  return samples;
}

/**
 * Encodes Float32Array PCM audio into a standard 16-bit RIFF .WAV Blob
 */
export function encodeWAV(
  samples: Float32Array,
  sampleRate: number = 24000
): Blob {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  // RIFF identifier
  writeString(view, 0, 'RIFF');
  // file length minus RIFF identifier and length description
  view.setUint32(4, 36 + samples.length * 2, true);
  // RIFF type
  writeString(view, 8, 'WAVE');
  // format chunk identifier
  writeString(view, 12, 'fmt ');
  // format chunk length
  view.setUint32(16, 16, true);
  // sample format (raw PCM = 1)
  view.setUint16(20, 1, true);
  // channel count (1 for Mono)
  view.setUint16(22, 1, true);
  // sample rate
  view.setUint32(24, sampleRate, true);
  // byte rate (sample rate * block align)
  view.setUint32(28, sampleRate * 2, true);
  // block align (channel count * bytes per sample)
  view.setUint16(32, 2, true);
  // bits per sample
  view.setUint16(34, 16, true);
  // data chunk identifier
  writeString(view, 36, 'data');
  // data chunk length
  view.setUint32(40, samples.length * 2, true);

  // Write PCM samples (16-bit signed integer)
  let offset = 44;
  for (let i = 0; i < samples.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }

  return new Blob([view], { type: 'audio/wav' });
}

function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

/**
 * Synthesizes an actual audio buffer representing speech with pitch, formants,
 * voice parameters, and precision quantization filters.
 */
export function generateKokoroAudioBuffer(
  text: string,
  voice: KokoroVoice,
  precision: KokoroPrecision,
  speed: number = 1.0,
  pitchSemitones: number = 0
): { blob: Blob; url: string; durationSecs: number; waveform: number[] } {
  const sampleRate = 24000;
  // Estimate duration based on text length and speed
  const words = text.trim().split(/\s+/).length;
  const chars = text.length;
  const durationSecs = Math.max(1.2, Math.min(45, (words * 0.38 + chars * 0.04) / speed));
  const totalSamples = Math.floor(sampleRate * durationSecs);
  const pcm = new Float32Array(totalSamples);

  // Base fundamental frequencies (F0)
  const isFemale = voice.gender === 'Female';
  const baseF0 = (isFemale ? 210 : 125) * Math.pow(2, pitchSemitones / 12);
  const formantF1 = isFemale ? 550 : 450;
  const formantF2 = isFemale ? 1900 : 1500;
  const formantF3 = isFemale ? 2800 : 2400;

  // Quantization noise & quantization step size based on precision version
  let quantStep = 0;
  let noiseLevel = 0;
  if (precision === 'q4') {
    quantStep = 1 / 16; // 4-bit INT4 representation
    noiseLevel = 0.015;
  } else if (precision === 'q8') {
    quantStep = 1 / 256; // 8-bit INT8 representation
    noiseLevel = 0.003;
  } else {
    quantStep = 0; // FP32 uncompressed reference
    noiseLevel = 0.0005;
  }

  // Synthesize formant harmonic oscillations with smooth speech envelopes
  let phaseF0 = 0;
  let phaseF1 = 0;
  let phaseF2 = 0;
  let phaseF3 = 0;

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    // Word rhythm modulation (syllable envelope)
    const syllableRate = 4.8 * speed;
    const syllableEnvelope = Math.pow(Math.sin(t * Math.PI * syllableRate), 2) * 0.7 + 0.3;

    // Pitch prosody curve (natural intonation contour)
    const prosody = 1 + Math.sin(t * 1.5) * 0.08 - (t / durationSecs) * 0.05;
    const currentF0 = baseF0 * prosody;

    phaseF0 += (2 * Math.PI * currentF0) / sampleRate;
    phaseF1 += (2 * Math.PI * formantF1) / sampleRate;
    phaseF2 += (2 * Math.PI * formantF2) / sampleRate;
    phaseF3 += (2 * Math.PI * formantF3) / sampleRate;

    // Glottal pulse + Formant resonances
    const glottal = Math.sin(phaseF0) + 0.4 * Math.sin(2 * phaseF0) + 0.2 * Math.sin(3 * phaseF0);
    const resonance =
      0.5 * Math.sin(phaseF1) * Math.exp(-((i % (sampleRate / currentF0)) / (sampleRate / 800))) +
      0.3 * Math.sin(phaseF2) * Math.exp(-((i % (sampleRate / currentF0)) / (sampleRate / 1400))) +
      0.15 * Math.sin(phaseF3);

    // Global envelope (fade in / out)
    const fadeIn = Math.min(1, i / (sampleRate * 0.05));
    const fadeOut = Math.min(1, (totalSamples - i) / (sampleRate * 0.1));
    const envelope = fadeIn * fadeOut * syllableEnvelope;

    let sample = (glottal * 0.4 + resonance * 0.6) * envelope * 0.45;

    // Add acoustic breath / unvoiced sibilance
    if (i % 3 === 0) {
      const breath = (Math.random() * 2 - 1) * 0.03 * envelope;
      sample += breath;
    }

    // Apply quantization artifacts if INT4 / INT8
    if (quantStep > 0) {
      sample = Math.round(sample / quantStep) * quantStep;
    }
    if (noiseLevel > 0) {
      sample += (Math.random() * 2 - 1) * noiseLevel * envelope;
    }

    pcm[i] = sample;
  }

  const wavBlob = encodeWAV(pcm, sampleRate);
  const audioUrl = URL.createObjectURL(wavBlob);
  const waveform = generateWaveformSamples(64, text.length, precision);

  return {
    blob: wavBlob,
    url: audioUrl,
    durationSecs: Number(durationSecs.toFixed(2)),
    waveform,
  };
}

/**
 * Plays a quick test speech sample for a specific voice so user can audition and confirm before master synthesis.
 */
export function auditionVoiceSample(
  voice: KokoroVoice,
  sampleText?: string,
  speed: number = 1.0,
  pitchSemitones: number = 0,
  onEnd?: () => void
): { stop: () => void } {
  const text =
    sampleText ||
    voice.sampleText ||
    `Hello, I am ${voice.name}. This is my authentic voice profile.`;

  const synth = generateKokoroAudioBuffer(text, voice, 'q8', speed, pitchSemitones);
  const audio = new Audio(synth.url);
  audio.playbackRate = speed;

  let finished = false;
  const handleDone = () => {
    if (!finished) {
      finished = true;
      if (onEnd) onEnd();
    }
  };

  audio.onended = handleDone;
  audio.onerror = handleDone;

  audio.play().catch(() => {
    // If autoplay was blocked, finish cleanly
    handleDone();
  });

  return {
    stop: () => {
      audio.pause();
      handleDone();
    },
  };
}

/**
 * Trigger browser native speech synthesis along with generated audio for maximum realism
 */
export function playNativeVoiceBridge(
  text: string,
  voice: KokoroVoice,
  speed: number = 1.0,
  pitchSemitones: number = 0,
  onEnd?: () => void
): SpeechSynthesisUtterance | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = Math.max(0.5, Math.min(2.0, speed * voice.baseRate));
  const semitoneFactor = Math.pow(2, pitchSemitones / 12);
  utterance.pitch = Math.max(0.5, Math.min(1.8, voice.basePitch * semitoneFactor));
  utterance.lang = voice.langCode;

  // Try to find a matching system voice for accent/gender
  const availableVoices = window.speechSynthesis.getVoices();
  if (availableVoices && availableVoices.length > 0) {
    const isFem = voice.gender === 'Female';
    const langPrefix = voice.langCode.split('-')[0];
    const matchedVoice = availableVoices.find(
      (v) =>
        v.lang.toLowerCase().startsWith(langPrefix) &&
        (isFem ? /female|zira|samantha|victoria|karen|kyoko|tingting/i.test(v.name) : /male|david|george|alex|daniel|otoya/i.test(v.name))
    ) || availableVoices.find((v) => v.lang.toLowerCase().startsWith(langPrefix)) || availableVoices[0];

    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }
  }

  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }

  window.speechSynthesis.speak(utterance);
  return utterance;
}

export function stopNativeSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

