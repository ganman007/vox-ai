import React, { useState, useEffect, useRef } from 'react';
import { KokoroPrecision, KokoroVoice } from '../../types';
import {
  generateSpeechWithRealKokoro,
  auditionVoiceWithKokoro,
} from '../../utils/realKokoroTTS';

interface VoiceAuditionModalProps {
  isOpen: boolean;
  voice: KokoroVoice;
  onClose: () => void;
  onConfirmVoice: (voice: KokoroVoice) => void;
  precision?: KokoroPrecision;
  currentSpeed?: number;
  currentPitch?: number;
}

const TEST_PHRASES = [
  {
    label: 'Standard Identity',
    text: 'Hello, this is a test of neural speech synthesis. My voice is rendered with 82 million parameters.',
  },
  {
    label: 'Institutional Narration',
    text: 'Global equities recorded steady gains as the central bank reaffirmed its monetary policy guidance.',
  },
  {
    label: 'Conversational Dialogue',
    text: 'I can help you review your transcripts, summarize key meeting takeaways, and export clean audio files.',
  },
  {
    label: 'Technical Benchmark',
    text: 'Kokoro-82M operates at 12.2 times real-time factor with ninety-five millisecond latency.',
  },
];

export const VoiceAuditionModal: React.FC<VoiceAuditionModalProps> = ({
  isOpen,
  voice,
  onClose,
  onConfirmVoice,
  precision = 'q8',
  currentSpeed = 1.0,
  currentPitch = 0,
}) => {
  const [activePhraseIndex, setActivePhraseIndex] = useState<number>(0);
  const [customText, setCustomText] = useState<string>('');
  const [useCustom, setUseCustom] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [testSpeed, setTestSpeed] = useState<number>(currentSpeed);
  const [testPitch, setTestPitch] = useState<number>(currentPitch);
  const audioStopRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    setTestSpeed(currentSpeed);
    setTestPitch(currentPitch);
  }, [currentSpeed, currentPitch]);

  useEffect(() => {
    return () => {
      if (audioStopRef.current) {
        audioStopRef.current.stop();
      }
    };
  }, []);

  // Stop playback when voice changes
  useEffect(() => {
    if (audioStopRef.current) {
      audioStopRef.current.stop();
      setIsPlaying(false);
    }
  }, [voice]);

  if (!isOpen) return null;

  const currentPhrase = useCustom
    ? customText || 'Please enter custom text to test this voice.'
    : TEST_PHRASES[activePhraseIndex].text;

  const handleTogglePlay = () => {
    if (isPlaying) {
      if (audioStopRef.current) {
        audioStopRef.current.stop();
      }
      setIsPlaying(false);
      return;
    }

    setIsPlaying(true);
    const controller = auditionVoiceWithKokoro(
      voice,
      currentPhrase,
      precision as KokoroPrecision,
      testSpeed,
      testPitch,
      () => {
        setIsPlaying(false);
      }
    );
    audioStopRef.current = controller;
  };

  const handleConfirm = () => {
    if (audioStopRef.current) {
      audioStopRef.current.stop();
    }
    onConfirmVoice(voice);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="glass-panel w-full max-w-2xl rounded-2xl border border-white/20 p-6 md:p-8 flex flex-col gap-6 shadow-2xl relative overflow-hidden bg-[#0a0c14]">
        {/* Ambient Glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#0066FF]/15 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

        {/* Header */}
        <div className="flex justify-between items-start border-b border-white/10 pb-4 relative z-10">
          <div className="flex items-center gap-4">
            <img
              src={voice.avatar}
              alt={voice.name}
              className="w-14 h-14 rounded-full object-cover border-2 border-[#0066FF] shadow-[0_0_15px_rgba(0,102,255,0.4)]"
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-xl font-bold text-white">{voice.name}</h3>
                <span className="px-2 py-0.5 rounded bg-[#0066FF]/20 text-[#0066FF] font-mono text-[10px] font-semibold uppercase">
                  {voice.accent} · {voice.gender}
                </span>
              </div>
              <p className="text-xs text-[#94A3B8] max-w-md mt-0.5 leading-relaxed">
                {voice.tone} · {voice.description}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              if (audioStopRef.current) audioStopRef.current.stop();
              onClose();
            }}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[#94A3B8] hover:text-white transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {/* Test Phrase Selector */}
        <div className="space-y-3 relative z-10">
          <div className="flex justify-between items-center">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-[#0066FF] text-base">record_voice_over</span>
              Audition Test Phrases
            </span>
            <button
              onClick={() => setUseCustom(!useCustom)}
              className={`font-mono text-xs px-2.5 py-1 rounded transition-all cursor-pointer ${
                useCustom
                  ? 'bg-[#0066FF] text-white'
                  : 'bg-white/5 text-[#94A3B8] hover:text-white'
              }`}
            >
              {useCustom ? 'Use Presets' : 'Write Custom Test'}
            </button>
          </div>

          {!useCustom ? (
            <div className="grid grid-cols-2 gap-2">
              {TEST_PHRASES.map((phrase, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setActivePhraseIndex(idx);
                    if (isPlaying && audioStopRef.current) {
                      audioStopRef.current.stop();
                      setIsPlaying(false);
                    }
                  }}
                  className={`p-2.5 rounded-xl text-left font-mono text-xs transition-all border cursor-pointer ${
                    activePhraseIndex === idx
                      ? 'bg-[#0066FF]/15 border-[#0066FF] text-white shadow-[0_0_10px_rgba(0,102,255,0.2)]'
                      : 'bg-[#10131c] border-white/10 text-[#94A3B8] hover:text-white hover:border-white/20'
                  }`}
                >
                  <div className="font-semibold text-white mb-0.5">{phrase.label}</div>
                  <div className="text-[11px] text-[#94A3B8] line-clamp-1">{phrase.text}</div>
                </button>
              ))}
            </div>
          ) : (
            <div className="relative">
              <textarea
                rows={2}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Type any test sentence to hear how this voice sounds..."
                className="w-full bg-[#10131c] border border-white/10 rounded-xl p-3 text-white text-xs outline-none focus:border-[#0066FF] resize-none font-sans"
              />
            </div>
          )}

          {/* Active Speaking Card */}
          <div className="p-4 rounded-xl bg-[#050505] border border-white/10 flex items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-mono text-[#0066FF] uppercase">
                  Audition Script:
                </span>
                <span className="px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-400 font-mono text-[9px] border border-emerald-500/20">
                  Original Kokoro-82M Neural Voice
                </span>
              </div>
              <p className="text-sm text-white italic line-clamp-2">
                "{currentPhrase}"
              </p>
            </div>

            <button
              onClick={handleTogglePlay}
              className={`w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg transition-all cursor-pointer flex-shrink-0 ${
                isPlaying
                  ? 'bg-amber-500 hover:bg-amber-600 animate-pulse'
                  : 'bg-[#0066FF] hover:bg-[#1a75ff] shadow-[0_0_15px_rgba(0,102,255,0.5)] active:scale-95'
              }`}
              title={isPlaying ? 'Stop Test Speech' : 'Play Test Speech'}
            >
              <span className="material-symbols-outlined text-2xl">
                {isPlaying ? 'stop' : 'volume_up'}
              </span>
            </button>
          </div>
        </div>

        {/* Live Audio Visualizer Waves when playing */}
        {isPlaying && (
          <div className="flex items-center justify-center gap-1.5 h-8 bg-[#050505] rounded-xl border border-[#0066FF]/30 p-2">
            {[...Array(24)].map((_, i) => (
              <div
                key={i}
                className="w-1.5 bg-[#0066FF] rounded-full animate-pulse"
                style={{
                  height: `${Math.max(20, Math.sin(i * 0.5) * 80 + 20)}%`,
                  animationDuration: `${0.3 + (i % 5) * 0.15}s`,
                }}
              />
            ))}
          </div>
        )}

        {/* Sliders for Test Speed & Pitch */}
        <div className="grid grid-cols-2 gap-4 font-mono text-xs bg-[#10131c] p-3 rounded-xl border border-white/5">
          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-[#94A3B8]">Test Speed</span>
              <span className="text-white">{testSpeed.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min="0.6"
              max="1.6"
              step="0.05"
              value={testSpeed}
              onChange={(e) => setTestSpeed(parseFloat(e.target.value))}
              className="w-full accent-[#0066FF] cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-[#94A3B8]">Test Pitch</span>
              <span className="text-white">{testPitch > 0 ? `+${testPitch}` : testPitch} st</span>
            </div>
            <input
              type="range"
              min="-8"
              max="8"
              step="1"
              value={testPitch}
              onChange={(e) => setTestPitch(parseInt(e.target.value))}
              className="w-full accent-[#0066FF] cursor-pointer"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end items-center gap-3 pt-2 border-t border-white/10">
          <button
            onClick={() => {
              if (audioStopRef.current) audioStopRef.current.stop();
              onClose();
            }}
            className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-[#94A3B8] hover:text-white font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            onClick={handleConfirm}
            className="px-6 py-2.5 rounded-xl bg-[#0066FF] hover:bg-[#1a75ff] text-white font-mono text-xs font-semibold uppercase tracking-widest flex items-center gap-2 shadow-[0_0_20px_rgba(0,102,255,0.4)] transition-all cursor-pointer active:scale-95"
          >
            <span className="material-symbols-outlined text-sm">check_circle</span>
            Confirm &amp; Use {voice.name}
          </button>
        </div>
      </div>
    </div>
  );
};
