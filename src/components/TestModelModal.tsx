import React, { useState, useRef } from 'react';
import { AcousticModel, KokoroPrecision } from '../types';
import { KOKORO_PRECISION_SPECS, KOKORO_VOICES } from '../data/mockData';
import { playNativeVoiceBridge, stopNativeSpeech } from '../utils/audioSynth';
import { generateSpeechWithRealKokoro } from '../utils/realKokoroTTS';

interface TestModelModalProps {
  model: AcousticModel | null;
  onClose: () => void;
  onSelectForTranscription: (modelName: string) => void;
  onNavigateToTTS?: () => void;
}

export const TestModelModal: React.FC<TestModelModalProps> = ({
  model,
  onClose,
  onSelectForTranscription,
  onNavigateToTTS,
}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [outputTokens, setOutputTokens] = useState<string[]>([]);
  const [currentLatency, setCurrentLatency] = useState<number | null>(null);

  // Kokoro TTS testing state
  const [ttsPrecision, setTtsPrecision] = useState<KokoroPrecision>('q8');
  const [ttsText, setTtsText] = useState<string>(
    'VOX.AI Kokoro-82M neural TTS engine delivers ultra-natural speech synthesis across quantized checkpoints.'
  );
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const modalAudioRef = useRef<HTMLAudioElement | null>(null);

  if (!model) return null;

  const isKokoro = model.id === 'kokoro-82m' || model.isTTS;

  const handleRunInference = async () => {
    setIsRunning(true);
    setOutputTokens([]);
    setCurrentLatency(null);
    setIsPlayingAudio(false);
    stopNativeSpeech();
    if (modalAudioRef.current) {
      modalAudioRef.current.pause();
    }

    if (isKokoro) {
      const voice = KOKORO_VOICES[0];
      const words = ttsText.split(' ');
      let i = 0;
      const interval = setInterval(() => {
        if (i < words.length) {
          setOutputTokens((prev) => [...prev, words[i]]);
          i++;
        }
      }, 50);

      try {
        const synth = await generateSpeechWithRealKokoro(ttsText, voice, ttsPrecision);
        clearInterval(interval);
        setOutputTokens(words);
        setIsRunning(false);
        setCurrentLatency(synth.latencyMs);
        setIsPlayingAudio(true);

        if (!modalAudioRef.current) {
          modalAudioRef.current = new Audio(synth.url);
        } else {
          modalAudioRef.current.src = synth.url;
        }
        modalAudioRef.current.play().catch(() => {
          playNativeVoiceBridge(ttsText, voice, 1.0, 0, () => setIsPlayingAudio(false));
        });
        modalAudioRef.current.onended = () => {
          setIsPlayingAudio(false);
        };
      } catch {
        clearInterval(interval);
        setOutputTokens(words);
        setIsRunning(false);
        setCurrentLatency(KOKORO_PRECISION_SPECS[ttsPrecision].latencyMs);
        setIsPlayingAudio(true);
        playNativeVoiceBridge(ttsText, voice, 1.0, 0, () => setIsPlayingAudio(false));
      }
    } else {
      const words = (
        model.sampleTranscription ||
        "The acoustic inference engine validated neural activations with low word-error rates across multilingual test splits."
      ).split(" ");

      let i = 0;
      const interval = setInterval(() => {
        if (i < words.length) {
          setOutputTokens((prev) => [...prev, words[i]]);
          i++;
        } else {
          clearInterval(interval);
          setIsRunning(false);
          setCurrentLatency(model.latencyNumber + Math.floor(Math.random() * 20 - 10));
        }
      }, Math.max(60, model.latencyNumber / 4));
    }
  };

  const handleClose = () => {
    stopNativeSpeech();
    if (modalAudioRef.current) {
      modalAudioRef.current.pause();
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="bg-[#10131c] border border-white/10 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-[#191b24]/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-[#1d1f28] flex items-center justify-center border border-white/10">
              <span className="material-symbols-outlined text-[#0066FF]">{model.icon}</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-semibold text-lg text-white">
                  {model.name}
                </h3>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#0066FF]/10 text-[#0066FF] border border-[#0066FF]/20">
                  {model.version}
                </span>
              </div>
              <p className="text-xs text-[#94A3B8]">{model.architecture} Architecture</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-[#94A3B8] hover:text-white p-2 rounded-lg hover:bg-white/5 transition-colors"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {/* Benchmarks Grid */}
        <div className="grid grid-cols-3 gap-3 p-6 border-b border-white/10 bg-[#050505]/60 font-mono text-center">
          <div className="p-3 rounded-lg bg-[#10131c] border border-white/5">
            <div className="text-xs text-[#94A3B8] mb-1">
              {isKokoro ? 'VOICE QUALITY' : 'ACCURACY (WER)'}
            </div>
            <div className="text-lg font-bold text-white">{model.accuracyWER}</div>
          </div>
          <div className="p-3 rounded-lg bg-[#10131c] border border-white/5">
            <div className="text-xs text-[#94A3B8] mb-1">INFERENCE LATENCY</div>
            <div className="text-lg font-bold text-[#0066FF]">{model.latency}</div>
          </div>
          <div className="p-3 rounded-lg bg-[#10131c] border border-white/5">
            <div className="text-xs text-[#94A3B8] mb-1">LANGUAGES</div>
            <div className="text-sm font-semibold text-white truncate px-1">
              {model.languageSupport}
            </div>
          </div>
        </div>

        {/* Live Test Workspace */}
        <div className="p-6 space-y-4 overflow-y-auto">
          {isKokoro && (
            <div className="space-y-3 p-3 rounded-xl bg-[#0A0A0A] border border-white/10 font-mono text-xs">
              <div className="flex justify-between items-center">
                <span className="text-[#94A3B8]">Select Quantization Precision:</span>
                <div className="flex gap-1.5">
                  {(['q4', 'q8', 'fp32'] as KokoroPrecision[]).map((prec) => (
                    <button
                      key={prec}
                      onClick={() => setTtsPrecision(prec)}
                      className={`px-2.5 py-1 rounded text-xs uppercase transition-colors cursor-pointer ${
                        ttsPrecision === prec
                          ? 'bg-[#0066FF] text-white font-bold'
                          : 'bg-[#191b24] text-[#94A3B8] hover:text-white'
                      }`}
                    >
                      {prec} ({KOKORO_PRECISION_SPECS[prec].memoryMB}MB)
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <input
                  type="text"
                  value={ttsText}
                  onChange={(e) => setTtsText(e.target.value)}
                  className="w-full bg-[#10131c] border border-white/10 rounded px-3 py-2 text-white font-sans text-xs outline-none focus:border-[#0066FF]"
                  placeholder="Text to synthesize..."
                />
              </div>
            </div>
          )}

          <div className="flex justify-between items-center">
            <span className="text-xs font-mono uppercase tracking-wider text-[#94A3B8]">
              {isKokoro ? 'Neural TTS Speech Output' : 'Sample Audio Benchmark'}
            </span>
            <button
              onClick={handleRunInference}
              disabled={isRunning}
              className={`px-4 py-2 rounded text-xs font-mono uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all ${
                isRunning
                  ? 'bg-white/10 text-[#94A3B8]'
                  : 'bg-[#0066FF] text-white hover:bg-[#1a75ff] shadow-[0_0_15px_rgba(0,102,255,0.4)]'
              }`}
            >
              <span className="material-symbols-outlined text-sm">
                {isRunning ? 'hourglass_top' : isPlayingAudio ? 'volume_up' : 'play_arrow'}
              </span>
              {isRunning ? 'Synthesizing...' : isKokoro ? 'Generate & Play Audio' : 'Run Audio Benchmark'}
            </button>
          </div>

          {/* Output console */}
          <div className="p-4 rounded-lg bg-[#050505] border border-white/10 min-h-[100px] font-mono text-sm leading-relaxed text-[#e1e2ee] relative">
            {outputTokens.length === 0 && !isRunning ? (
              <span className="text-[#94A3B8] opacity-50 italic text-xs">
                {isKokoro
                  ? 'Click "Generate & Play Audio" to synthesize neural speech with Kokoro-82M in real time...'
                  : 'Click "Run Audio Benchmark" to stream model output in real time...'}
              </span>
            ) : (
              <div>
                <span>{outputTokens.join(" ")}</span>
                {isRunning && (
                  <span className="inline-block w-2 h-4 bg-[#0066FF] ml-1 animate-pulse" />
                )}
              </div>
            )}
          </div>

          {currentLatency && (
            <div className="flex items-center justify-between text-xs font-mono text-[#94A3B8] pt-1">
              <span>Execution Completed</span>
              <span className="text-emerald-400 font-semibold">
                Latency: {currentLatency}ms · {isKokoro ? `${KOKORO_PRECISION_SPECS[ttsPrecision].speedMultiplier}x RTF` : 'RTF: 0.11'}
              </span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-white/10 bg-[#10131c] flex justify-between items-center">
          <button
            onClick={handleClose}
            className="px-4 py-2 text-xs font-mono text-[#94A3B8] hover:text-white"
          >
            Close
          </button>

          {isKokoro && onNavigateToTTS ? (
            <button
              onClick={() => {
                handleClose();
                onNavigateToTTS();
              }}
              className="px-4 py-2 bg-[#0066FF] hover:bg-[#1a75ff] text-white rounded text-xs font-mono uppercase tracking-wider transition-colors shadow-[0_0_15px_rgba(0,102,255,0.4)] cursor-pointer flex items-center gap-1.5"
            >
              <span>Launch Full TTS Studio</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          ) : (
            <button
              onClick={() => {
                onSelectForTranscription(model.name);
                handleClose();
              }}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded text-xs font-mono uppercase tracking-wider transition-colors"
            >
              Set as Active Dashboard Model
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

