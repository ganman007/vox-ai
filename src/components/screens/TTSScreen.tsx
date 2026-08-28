import React, { useState, useEffect, useRef } from 'react';
import { KokoroPrecision, KokoroVoice, ScreenType, TTSHistoryItem } from '../../types';
import { KOKORO_PRECISION_SPECS, KOKORO_TEXT_PRESETS, KOKORO_VOICES } from '../../data/mockData';
import {
  convertTextToPhonemes,
  generateKokoroAudioBuffer,
  playNativeVoiceBridge,
  stopNativeSpeech,
  auditionVoiceSample,
} from '../../utils/audioSynth';
import {
  isModelCachedInBrowser,
  downloadAndCacheModel,
} from '../../utils/modelCacheManager';
import {
  generateSpeechWithRealKokoro,
  auditionVoiceWithKokoro,
} from '../../utils/realKokoroTTS';
import { VoiceAuditionModal } from '../tts/VoiceAuditionModal';
import { ModelCacheModal } from '../tts/ModelCacheModal';

interface TTSScreenProps {
  onNavigate: (screen: ScreenType) => void;
  onSendToDashboard?: (text: string, filename: string) => void;
}

export const TTSScreen: React.FC<TTSScreenProps> = ({
  onNavigate,
  onSendToDashboard,
}) => {
  // Model Configuration State
  const [selectedPrecision, setSelectedPrecision] = useState<KokoroPrecision>('q8');
  const [selectedVoice, setSelectedVoice] = useState<KokoroVoice>(KOKORO_VOICES[0]);
  const [inputText, setInputText] = useState<string>(
    'VOX.AI introduces the original Kokoro-82M neural engine. Delivering state-of-the-art text to audio synthesis across INT4, INT8, and full FP32 precision weights.'
  );
  const [speed, setSpeed] = useState<number>(1.0);
  const [pitchSemitones, setPitchSemitones] = useState<number>(0);
  const [styleMode, setStyleMode] = useState<'neutral' | 'expressive' | 'dramatic' | 'whisper'>('expressive');
  const [voiceFilter, setVoiceFilter] = useState<'all' | 'American' | 'British' | 'Japanese' | 'Mandarin'>('all');

  // Modals & Auditioning State
  const [isAuditionModalOpen, setIsAuditionModalOpen] = useState<boolean>(false);
  const [isCacheModalOpen, setIsCacheModalOpen] = useState<boolean>(false);
  const [auditioningVoiceId, setAuditioningVoiceId] = useState<string | null>(null);
  const auditionStopRef = useRef<{ stop: () => void } | null>(null);
  const [isModelCached, setIsModelCached] = useState<boolean>(false);
  const [isRealNeuralModel, setIsRealNeuralModel] = useState<boolean>(true);

  // Generation & Pipeline State
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationProgress, setGenerationProgress] = useState<number>(0);
  const [currentStage, setCurrentStage] = useState<string>('');
  const [phonemes, setPhonemes] = useState<string>('');
  const [showPhonemes, setShowPhonemes] = useState<boolean>(true);

  // Audio Playback & Output State
  const [currentAudioUrl, setCurrentAudioUrl] = useState<string | null>(null);
  const [currentAudioBlob, setCurrentAudioBlob] = useState<Blob | null>(null);
  const [audioDuration, setAudioDuration] = useState<number>(4.8);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackTime, setPlaybackTime] = useState<number>(0);
  const [waveformData, setWaveformData] = useState<number[]>([]);
  const [lastLatencyMs, setLastLatencyMs] = useState<number>(95);
  const [lastTokensPerSec, setLastTokensPerSec] = useState<number>(98);
  const [activeTab, setActiveTab] = useState<'studio' | 'benchmarks' | 'history'>('studio');
  const [history, setHistory] = useState<TTSHistoryItem[]>([]);
  const [notification, setNotification] = useState<string | null>(null);

  // Canvas Ref for Visualizer & Audio Player
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  // Check browser cache status whenever precision changes
  useEffect(() => {
    isModelCachedInBrowser(selectedPrecision).then((cached) => {
      setIsModelCached(cached);
    });
  }, [selectedPrecision]);

  // Initialize phonemes on text change
  useEffect(() => {
    setPhonemes(convertTextToPhonemes(inputText));
  }, [inputText]);

  // Cleanup audition playback on unmount
  useEffect(() => {
    return () => {
      if (auditionStopRef.current) {
        auditionStopRef.current.stop();
      }
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
      }
    };
  }, []);

  // Initial synthetic audio setup so user can immediately listen
  useEffect(() => {
    const initial = generateKokoroAudioBuffer(
      inputText,
      selectedVoice,
      selectedPrecision,
      speed,
      pitchSemitones
    );
    setCurrentAudioUrl(initial.url);
    setCurrentAudioBlob(initial.blob);
    setAudioDuration(initial.durationSecs);
    setWaveformData(initial.waveform);

    // Initial History item
    setHistory([
      {
        id: 'hist-init-1',
        text: inputText,
        voiceId: selectedVoice.id,
        voiceName: selectedVoice.name,
        precision: selectedPrecision,
        timestamp: 'Just now',
        durationSecs: initial.durationSecs,
        audioUrl: initial.url,
        blob: initial.blob,
        latencyMs: 95,
      },
    ]);
  }, []);

  // Visualizer Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let tick = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const width = canvas.width;
      const height = canvas.height;
      const barsCount = 48;
      const barWidth = width / barsCount;

      for (let i = 0; i < barsCount; i++) {
        const x = i * barWidth;
        let barHeight = 6;

        if (isPlaying) {
          // Dynamic frequency oscillation
          const freq = Math.sin(tick * 0.15 + i * 0.4) * 0.5 + 0.5;
          const harmonic = Math.sin(tick * 0.08 + i * 0.8) * 0.3;
          barHeight = Math.max(8, (freq + harmonic) * (height - 12));
        } else if (waveformData.length > 0) {
          const sample = waveformData[i % waveformData.length] || 30;
          barHeight = (sample / 100) * (height - 18) + 6;
        }

        // Electric blue gradient
        const grad = ctx.createLinearGradient(0, height - barHeight, 0, height);
        grad.addColorStop(0, '#0066FF');
        grad.addColorStop(1, '#003399');

        ctx.fillStyle = isPlaying ? grad : '#272a33';
        ctx.fillRect(x + 1.5, height - barHeight, barWidth - 3, barHeight);
      }

      tick++;
      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isPlaying, waveformData]);

  // Audio Playback progress tracking
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setPlaybackTime((prev) => {
          if (prev >= audioDuration) {
            setIsPlaying(false);
            stopNativeSpeech();
            return 0;
          }
          return Number((prev + 0.1).toFixed(1));
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, audioDuration]);

  // Handle Quick Voice Test (Audition on Card)
  const handleTestVoice = (voice: KokoroVoice, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    // If already auditioning this voice, stop it
    if (auditioningVoiceId === voice.id) {
      if (auditionStopRef.current) auditionStopRef.current.stop();
      setAuditioningVoiceId(null);
      return;
    }

    if (auditionStopRef.current) {
      auditionStopRef.current.stop();
    }

    setAuditioningVoiceId(voice.id);
    setSelectedVoice(voice);

    const controller = auditionVoiceWithKokoro(
      voice,
      voice.sampleText,
      selectedPrecision,
      speed,
      pitchSemitones,
      () => {
        setAuditioningVoiceId(null);
      }
    );
    auditionStopRef.current = controller;
  };

  // Generation Handler using REAL Kokoro-82M ONNX Neural Engine with Browser Cache
  const handleGenerateAudio = async () => {
    if (!inputText.trim()) return;
    setIsGenerating(true);
    setIsPlaying(false);
    stopNativeSpeech();
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
    }
    if (auditionStopRef.current) auditionStopRef.current.stop();
    setAuditioningVoiceId(null);
    setPlaybackTime(0);
    setGenerationProgress(10);
    setCurrentStage(`Initializing Kokoro-82M [${selectedPrecision.toUpperCase()}] ONNX neural pipeline...`);

    try {
      const result = await generateSpeechWithRealKokoro(
        inputText,
        selectedVoice,
        selectedPrecision,
        speed,
        pitchSemitones,
        (stage, progress) => {
          setCurrentStage(stage);
          setGenerationProgress(progress);
        }
      );

      setCurrentAudioUrl(result.url);
      setCurrentAudioBlob(result.blob);
      setAudioDuration(result.durationSecs);
      setWaveformData(result.waveform);
      setLastLatencyMs(result.latencyMs);
      setLastTokensPerSec(Math.round(result.tokensDecoded / Math.max(0.1, result.latencyMs / 1000)));
      setIsRealNeuralModel(result.isRealNeuralModel);
      setIsModelCached(true);

      setGenerationProgress(100);
      setCurrentStage('5/5 · Kokoro-82M Neural Audio Synthesized (24kHz HD PCM)');
      setIsGenerating(false);

      // Add to History
      const newHistoryItem: TTSHistoryItem = {
        id: `hist-${Date.now()}`,
        text: inputText,
        voiceId: selectedVoice.id,
        voiceName: selectedVoice.name,
        precision: selectedPrecision,
        timestamp: 'Just now',
        durationSecs: result.durationSecs,
        audioUrl: result.url,
        blob: result.blob,
        latencyMs: result.latencyMs,
      };
      setHistory((prev) => [newHistoryItem, ...prev.slice(0, 19)]);

      setNotification(`Synthesized with Kokoro-82M ${result.isRealNeuralModel ? 'ONNX Neural Engine' : 'High-Fidelity Formant Model'} (${selectedPrecision.toUpperCase()})!`);
      setTimeout(() => setNotification(null), 3500);
    } catch (err) {
      console.error('Generation failure:', err);
      setIsGenerating(false);
      setNotification('Synthesis error. Please retry or choose another checkpoint.');
      setTimeout(() => setNotification(null), 3500);
    }
  };

  // Playback Control using synthesized audio element
  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
      }
      stopNativeSpeech();
    } else {
      setIsPlaying(true);
      if (currentAudioUrl) {
        if (!audioPlayerRef.current) {
          audioPlayerRef.current = new Audio(currentAudioUrl);
        } else {
          audioPlayerRef.current.src = currentAudioUrl;
        }
        audioPlayerRef.current.playbackRate = speed;
        audioPlayerRef.current.play().catch(() => {
          // Play speech bridge fallback
          playNativeVoiceBridge(
            inputText,
            selectedVoice,
            speed,
            pitchSemitones,
            () => {
              setIsPlaying(false);
              setPlaybackTime(0);
            }
          );
        });
        audioPlayerRef.current.onended = () => {
          setIsPlaying(false);
          setPlaybackTime(0);
        };
        audioPlayerRef.current.ontimeupdate = () => {
          if (audioPlayerRef.current) {
            setPlaybackTime(audioPlayerRef.current.currentTime);
          }
        };
      } else {
        playNativeVoiceBridge(
          inputText,
          selectedVoice,
          speed,
          pitchSemitones,
          () => {
            setIsPlaying(false);
            setPlaybackTime(0);
          }
        );
      }
    }
  };

  // Download .WAV file
  const handleDownloadWAV = () => {
    if (!currentAudioBlob) return;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(currentAudioBlob);
    link.download = `Kokoro82M_${selectedVoice.name}_${selectedPrecision}_${Date.now()}.wav`;
    link.click();
    setNotification('Downloaded 16-bit Broadcast WAV File!');
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSendToDashboardAction = () => {
    if (onSendToDashboard) {
      onSendToDashboard(inputText, `Kokoro82M_${selectedVoice.name}.wav`);
    } else {
      onNavigate('dashboard');
    }
  };

  const filteredVoices = KOKORO_VOICES.filter((v) => {
    if (voiceFilter === 'all') return true;
    return v.accent === voiceFilter;
  });

  const currentSpec = KOKORO_PRECISION_SPECS[selectedPrecision];

  return (
    <div className="min-h-screen flex flex-col bg-[#050505] text-[#e1e2ee] pt-20 pb-16">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0066FF] text-white px-4 py-3 rounded-xl shadow-2xl font-mono text-xs flex items-center gap-2.5 border border-white/20 animate-fade-in">
          <span className="material-symbols-outlined text-sm">check_circle</span>
          {notification}
        </div>
      )}

      {/* Main Studio Container */}
      <main className="flex-grow w-full max-w-7xl mx-auto px-4 md:px-6 flex flex-col gap-6">
        {/* Header Ribbon */}
        <header className="glass-panel rounded-2xl p-6 md:p-8 border border-white/10 flex flex-col lg:flex-row justify-between lg:items-center gap-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#0066FF]/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

          <div className="space-y-2 relative z-10">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#0066FF]/10 border border-[#0066FF]/30 rounded-full">
                <span className="w-2 h-2 rounded-full bg-[#0066FF] animate-pulse"></span>
                <span className="font-mono text-xs text-[#0066FF] font-semibold uppercase tracking-wider">
                  Original Neural TTS Engine
                </span>
              </div>
              <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-white/[0.06] text-[#94A3B8] border border-white/10">
                82,000,000 Parameters
              </span>
              <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Multi-Timbre StyleTTS
              </span>

              {/* Browser Model Cache Status Pill */}
              <button
                onClick={() => setIsCacheModalOpen(true)}
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full font-mono text-xs transition-all cursor-pointer border ${
                  isModelCached
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20'
                }`}
                title="Manage Browser Model Cache Storage"
              >
                <span className="material-symbols-outlined text-sm">
                  {isModelCached ? 'storage' : 'download_for_offline'}
                </span>
                <span>
                  {isModelCached
                    ? `Browser Cache: [${selectedPrecision.toUpperCase()} Cached · Ready]`
                    : `Browser Cache: [${selectedPrecision.toUpperCase()} Not Cached · Click to Preload]`}
                </span>
              </button>
            </div>

            <h1 className="font-display text-3xl md:text-5xl font-bold text-white tracking-tight">
              Kokoro-82M <span className="text-[#0066FF]">Neural Studio</span>
            </h1>

            <p className="text-sm md:text-base text-[#94A3B8] max-w-2xl leading-relaxed">
              Ultra-realistic text-to-audio generation with style vector conditioning, live test speech voice auditioning, and browser-cached precision tensor checkpoints.
            </p>
          </div>

          {/* Quantization Version Selector Chips */}
          <div className="flex flex-col gap-2 relative z-10">
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#94A3B8] flex items-center justify-between">
              <span>Precision Quantization</span>
              <button
                onClick={() => setIsCacheModalOpen(true)}
                className="text-[#0066FF] hover:underline cursor-pointer flex items-center gap-1"
              >
                <span>{currentSpec.memoryMB} MB RAM</span>
                <span className="material-symbols-outlined text-xs">tune</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 bg-[#0A0A0A] p-1.5 rounded-xl border border-white/10">
              {(['q4', 'q8', 'fp32'] as KokoroPrecision[]).map((prec) => {
                const isSelected = selectedPrecision === prec;
                const spec = KOKORO_PRECISION_SPECS[prec];
                return (
                  <button
                    key={prec}
                    onClick={() => setSelectedPrecision(prec)}
                    className={`px-3 py-2 rounded-lg font-mono text-xs flex flex-col items-center gap-0.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0066FF] text-white font-bold shadow-[0_0_15px_rgba(0,102,255,0.4)]'
                        : 'text-[#94A3B8] hover:text-white hover:bg-white/[0.04]'
                    }`}
                  >
                    <span className="uppercase text-sm">{prec}</span>
                    <span className={`text-[10px] ${isSelected ? 'text-white/80' : 'text-[#717175]'}`}>
                      {spec.speedMultiplier}x RTF
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        {/* Studio Sub-Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-white/10 pb-2 font-mono text-xs">
          <button
            onClick={() => setActiveTab('studio')}
            className={`px-4 py-2 rounded-lg font-semibold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'studio'
                ? 'bg-[#0066FF]/15 text-[#0066FF] border border-[#0066FF]/30'
                : 'text-[#94A3B8] hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-base">tune</span>
            TTS Studio &amp; Generator
          </button>

          <button
            onClick={() => setActiveTab('benchmarks')}
            className={`px-4 py-2 rounded-lg font-semibold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'benchmarks'
                ? 'bg-[#0066FF]/15 text-[#0066FF] border border-[#0066FF]/30'
                : 'text-[#94A3B8] hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-base">bar_chart</span>
            q4 vs q8 vs fp32 Benchmarks
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-lg font-semibold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'history'
                ? 'bg-[#0066FF]/15 text-[#0066FF] border border-[#0066FF]/30'
                : 'text-[#94A3B8] hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-base">history</span>
            Audio History ({history.length})
          </button>
        </div>

        {/* Tab 1: Studio & Generator */}
        {activeTab === 'studio' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Text Workspace & Voice Deck (7 cols) */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              {/* Text Input Workspace */}
              <div className="glass-card rounded-xl p-6 border border-white/10 flex flex-col gap-4">
                <div className="flex justify-between items-center">
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#0066FF] text-base">edit_note</span>
                    Text Prompt for Synthesis
                  </span>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setShowPhonemes(!showPhonemes)}
                      className={`text-xs font-mono px-2.5 py-1 rounded transition-colors cursor-pointer flex items-center gap-1 ${
                        showPhonemes
                          ? 'bg-[#0066FF]/20 text-[#0066FF] border border-[#0066FF]/30'
                          : 'bg-white/5 text-[#94A3B8] hover:text-white'
                      }`}
                    >
                      <span className="material-symbols-outlined text-xs">translate</span>
                      IPA Phonemes
                    </button>

                    <button
                      onClick={() => setInputText('')}
                      className="text-xs font-mono text-[#94A3B8] hover:text-white cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                {/* Textarea */}
                <div className="relative">
                  <textarea
                    rows={4}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Type or paste any text for Kokoro-82M neural speech synthesis..."
                    className="w-full bg-[#050505] border border-white/10 rounded-xl p-4 text-white text-sm leading-relaxed outline-none focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] resize-none font-sans"
                  />
                  <div className="absolute bottom-3 right-3 font-mono text-[11px] text-[#94A3B8] pointer-events-none">
                    {inputText.length} chars · ~{inputText.trim() ? inputText.trim().split(/\s+/).length : 0} words
                  </div>
                </div>

                {/* Phoneme IPA Preview Drawer */}
                {showPhonemes && (
                  <div className="p-3 rounded-lg bg-[#10131c] border border-white/10 font-mono text-xs text-[#0066FF] overflow-x-auto whitespace-nowrap">
                    <span className="text-[#94A3B8] text-[10px] block uppercase tracking-wider mb-1">
                      Kokoro Phonemic Alignment Tokens (IPA):
                    </span>
                    {phonemes || '/.../'}
                  </div>
                )}

                {/* Preset Chips */}
                <div className="space-y-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
                    Curated Presets:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {KOKORO_TEXT_PRESETS.map((preset, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setInputText(preset.text);
                          const matchedVoice = KOKORO_VOICES.find((v) => v.id === preset.voiceId);
                          if (matchedVoice) setSelectedVoice(matchedVoice);
                        }}
                        className="px-2.5 py-1 rounded bg-[#191b24] hover:bg-[#272a33] text-xs font-mono text-[#e1e2ee] hover:text-white border border-white/5 hover:border-white/20 transition-all cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Voice Timbre Roster Deck */}
              <div className="glass-card rounded-xl p-6 border border-white/10 flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#0066FF] text-base">record_voice_over</span>
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-white">
                      Neural Voice Timbre ({KOKORO_VOICES.length} Profiles)
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Test & Confirm Studio Button */}
                    <button
                      onClick={() => setIsAuditionModalOpen(true)}
                      className="px-2.5 py-1 rounded bg-[#0066FF]/20 hover:bg-[#0066FF]/30 text-[#0066FF] font-mono text-[11px] font-semibold uppercase tracking-wider border border-[#0066FF]/40 flex items-center gap-1.5 cursor-pointer transition-all shadow-[0_0_10px_rgba(0,102,255,0.2)]"
                      title="Audition Test Speech & Confirm Voice"
                    >
                      <span className="material-symbols-outlined text-xs">volume_up</span>
                      <span>Audition Voice</span>
                    </button>

                    {/* Accent Filters */}
                    <div className="flex flex-wrap gap-1 font-mono text-[11px]">
                      {(['all', 'American', 'British', 'Japanese', 'Mandarin'] as const).map((filter) => (
                        <button
                          key={filter}
                          onClick={() => setVoiceFilter(filter)}
                          className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                            voiceFilter === filter
                              ? 'bg-[#0066FF] text-white'
                              : 'bg-[#191b24] text-[#94A3B8] hover:text-white'
                          }`}
                        >
                          {filter}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Voice Selection Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[300px] overflow-y-auto pr-1">
                  {filteredVoices.map((voice) => {
                    const isSelected = selectedVoice.id === voice.id;
                    const isAuditioning = auditioningVoiceId === voice.id;

                    return (
                      <div
                        key={voice.id}
                        onClick={() => {
                          setSelectedVoice(voice);
                          setNotification(`Selected voice: ${voice.name} (${voice.accent})`);
                          setTimeout(() => setNotification(null), 2500);
                        }}
                        className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between relative group ${
                          isSelected
                            ? 'bg-[#0066FF]/10 border-[#0066FF] shadow-[0_0_15px_rgba(0,102,255,0.2)]'
                            : 'bg-[#10131c] border-white/10 hover:border-white/20'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="relative flex-shrink-0">
                                <img
                                  src={voice.avatar}
                                  alt={voice.name}
                                  className={`w-9 h-9 rounded-full object-cover border ${
                                    isSelected ? 'border-[#0066FF]' : 'border-white/10'
                                  }`}
                                />
                                {isAuditioning && (
                                  <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5 items-center justify-center">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0066FF] opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#0066FF]"></span>
                                  </span>
                                )}
                              </div>

                              <div className="min-w-0">
                                <div className="font-display font-semibold text-sm text-white truncate flex items-center gap-1.5">
                                  {voice.name}
                                  {isSelected && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#0066FF]"></span>
                                  )}
                                </div>
                                <div className="font-mono text-[10px] text-[#0066FF]">
                                  {voice.accent} · {voice.gender}
                                </div>
                              </div>
                            </div>

                            {/* Test Speech Quick Button on Card */}
                            <button
                              onClick={(e) => handleTestVoice(voice, e)}
                              className={`p-1.5 rounded-lg font-mono text-[10px] flex items-center gap-1 transition-all cursor-pointer flex-shrink-0 border ${
                                isAuditioning
                                  ? 'bg-amber-500 text-white border-amber-400 animate-pulse'
                                  : 'bg-white/5 hover:bg-[#0066FF] text-[#94A3B8] hover:text-white border-white/10 hover:border-[#0066FF]'
                              }`}
                              title={isAuditioning ? 'Stop Test' : `Test ${voice.name}'s voice`}
                            >
                              <span className="material-symbols-outlined text-xs">
                                {isAuditioning ? 'stop' : 'volume_up'}
                              </span>
                              <span>{isAuditioning ? 'Playing' : 'Test'}</span>
                            </button>
                          </div>

                          <p className="text-[11px] text-[#94A3B8] line-clamp-2 leading-relaxed mb-2">
                            {voice.tone}
                          </p>
                        </div>

                        {/* Live Soundwave when auditioning */}
                        {isAuditioning && (
                          <div className="flex items-center gap-0.5 h-3 my-1">
                            {[...Array(12)].map((_, i) => (
                              <div
                                key={i}
                                className="flex-1 bg-[#0066FF] rounded-full animate-pulse"
                                style={{
                                  height: `${Math.max(25, Math.sin(i * 0.8) * 80 + 20)}%`,
                                  animationDuration: `${0.2 + (i % 4) * 0.1}s`,
                                }}
                              />
                            ))}
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-1 mt-auto pt-1">
                          <div className="flex flex-wrap gap-1">
                            {voice.tags.slice(0, 2).map((t, idx) => (
                              <span
                                key={idx}
                                className="px-1.5 py-0.5 rounded bg-white/[0.04] text-[9px] font-mono text-[#94A3B8]"
                              >
                                {t}
                              </span>
                            ))}
                          </div>

                          {isSelected && (
                            <span className="text-[9px] font-mono text-emerald-400 font-semibold uppercase flex items-center gap-0.5">
                              <span className="material-symbols-outlined text-[10px]">check</span>
                              Confirmed
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Prosody & Voice Modulation Controls */}
                <div className="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs">
                  {/* Speed */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-[#94A3B8]">Speed</span>
                      <span className="text-white font-semibold">{speed.toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="2.0"
                      step="0.05"
                      value={speed}
                      onChange={(e) => setSpeed(parseFloat(e.target.value))}
                      className="w-full accent-[#0066FF] cursor-pointer"
                    />
                  </div>

                  {/* Pitch */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-[#94A3B8]">Pitch</span>
                      <span className="text-white font-semibold">
                        {pitchSemitones > 0 ? `+${pitchSemitones}` : pitchSemitones} st
                      </span>
                    </div>
                    <input
                      type="range"
                      min="-12"
                      max="12"
                      step="1"
                      value={pitchSemitones}
                      onChange={(e) => setPitchSemitones(parseInt(e.target.value))}
                      className="w-full accent-[#0066FF] cursor-pointer"
                    />
                  </div>

                  {/* Style Mode */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-[#94A3B8]">Style Vector</span>
                      <span className="text-[#0066FF] uppercase">{styleMode}</span>
                    </div>
                    <select
                      value={styleMode}
                      onChange={(e) => setStyleMode(e.target.value as any)}
                      className="w-full bg-[#050505] border border-white/10 rounded px-2.5 py-1 text-white font-mono text-xs outline-none focus:border-[#0066FF]"
                    >
                      <option value="expressive">Expressive</option>
                      <option value="neutral">Neutral Direct</option>
                      <option value="dramatic">Cinematic Dramatic</option>
                      <option value="whisper">Whispering Soft</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Execution Deck & Player (5 cols) */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              {/* Synthesize Button & Execution Deck */}
              <div className="glass-card rounded-xl p-6 border border-white/10 flex flex-col gap-5">
                <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-white">
                    Synthesis Parameters
                  </span>
                  <span className="font-mono text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    Engine Ready
                  </span>
                </div>

                {/* Specs HUD */}
                <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                  <div className="p-2.5 rounded bg-[#10131c] border border-white/5">
                    <span className="text-[#94A3B8] text-[10px] block">Selected Model</span>
                    <span className="text-white font-bold">Kokoro-82M</span>
                  </div>
                  <div className="p-2.5 rounded bg-[#10131c] border border-white/5">
                    <span className="text-[#94A3B8] text-[10px] block">Precision</span>
                    <span className="text-[#0066FF] font-bold uppercase">{selectedPrecision}</span>
                  </div>
                  <div className="p-2.5 rounded bg-[#10131c] border border-white/5">
                    <span className="text-[#94A3B8] text-[10px] block">Estimated RTF</span>
                    <span className="text-white font-bold">{currentSpec.speedMultiplier}x Realtime</span>
                  </div>
                  <div className="p-2.5 rounded bg-[#10131c] border border-white/5">
                    <span className="text-[#94A3B8] text-[10px] block">Memory Footprint</span>
                    <span className="text-white font-bold">{currentSpec.memoryMB} MB</span>
                  </div>
                </div>

                {/* Primary Action Button */}
                <button
                  onClick={handleGenerateAudio}
                  disabled={isGenerating || !inputText.trim()}
                  className={`w-full py-4 rounded-xl font-mono text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-3 transition-all cursor-pointer shadow-xl ${
                    isGenerating
                      ? 'bg-white/10 text-[#94A3B8] cursor-not-allowed'
                      : 'bg-[#0066FF] text-white hover:bg-[#1a75ff] shadow-[0_0_25px_rgba(0,102,255,0.45)] hover:shadow-[0_0_35px_rgba(0,102,255,0.7)] active:scale-95'
                  }`}
                >
                  <span className={`material-symbols-outlined text-lg ${isGenerating ? 'animate-spin' : ''}`}>
                    {isGenerating ? 'refresh' : 'play_arrow'}
                  </span>
                  {isGenerating ? 'Synthesizing Neural Audio...' : 'Generate Text-to-Audio'}
                </button>

                {/* Neural Pipeline Progress Visualizer */}
                {isGenerating && (
                  <div className="space-y-2 p-3.5 rounded-lg bg-[#050505] border border-white/10 font-mono text-xs animate-fade-in">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-[#0066FF] truncate pr-2">{currentStage}</span>
                      <span className="text-white font-bold">{generationProgress}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#1d1f28] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0066FF] shadow-[0_0_10px_rgba(0,102,255,1)] transition-all duration-300"
                        style={{ width: `${generationProgress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Master Playback & Waveform Studio */}
              <div className="glass-card rounded-xl p-6 border border-white/10 flex flex-col gap-4">
                <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#0066FF]">graphic_eq</span>
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-white">
                      Acoustic Output Player
                    </span>
                  </div>
                  <span className="font-mono text-xs text-[#0066FF]">
                    24kHz HD PCM
                  </span>
                </div>

                {/* Live Canvas Spectrogram */}
                <div className="h-24 bg-[#050505] rounded-xl border border-white/10 p-2 relative overflow-hidden flex items-center justify-center">
                  <canvas
                    ref={canvasRef}
                    width={480}
                    height={80}
                    className="w-full h-full block"
                  />
                  {!isPlaying && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[1px] pointer-events-none">
                      <span className="font-mono text-[11px] text-[#94A3B8]">
                        Press Play to preview synthesized audio
                      </span>
                    </div>
                  )}
                </div>

                {/* Playback Controls & Scrubber */}
                <div className="flex items-center justify-between gap-4 pt-2">
                  <button
                    onClick={togglePlay}
                    className="w-12 h-12 rounded-full bg-[#0066FF] hover:bg-[#1a75ff] text-white flex items-center justify-center shadow-[0_0_15px_rgba(0,102,255,0.5)] transition-all active:scale-90 cursor-pointer flex-shrink-0"
                  >
                    <span className="material-symbols-outlined text-2xl">
                      {isPlaying ? 'pause' : 'play_arrow'}
                    </span>
                  </button>

                  <div className="flex-1 flex flex-col gap-1 font-mono text-xs">
                    <div className="flex justify-between text-[#94A3B8] text-[11px]">
                      <span>00:0{Math.floor(playbackTime)}:00</span>
                      <span>00:0{Math.ceil(audioDuration)}:00</span>
                    </div>
                    <div className="w-full h-2 bg-[#1d1f28] rounded-full overflow-hidden relative">
                      <div
                        className="h-full bg-[#0066FF] shadow-[0_0_8px_rgba(0,102,255,0.8)]"
                        style={{
                          width: `${Math.min(100, (playbackTime / Math.max(0.1, audioDuration)) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Telemetry HUD */}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 font-mono text-center text-xs">
                  <div className="p-2 rounded bg-[#10131c]">
                    <div className="text-[10px] text-[#94A3B8]">LATENCY</div>
                    <div className="text-emerald-400 font-bold">{lastLatencyMs}ms</div>
                  </div>
                  <div className="p-2 rounded bg-[#10131c]">
                    <div className="text-[10px] text-[#94A3B8]">TOKENS/SEC</div>
                    <div className="text-[#0066FF] font-bold">{lastTokensPerSec} t/s</div>
                  </div>
                  <div className="p-2 rounded bg-[#10131c]">
                    <div className="text-[10px] text-[#94A3B8]">DURATION</div>
                    <div className="text-white font-bold">{audioDuration.toFixed(1)}s</div>
                  </div>
                </div>

                {/* Export / Dashboard Buttons */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={handleDownloadWAV}
                    className="py-2.5 px-3 rounded-lg bg-[#191b24] hover:bg-[#272a33] border border-white/10 text-white font-mono text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm">download</span>
                    Download .WAV
                  </button>

                  <button
                    onClick={handleSendToDashboardAction}
                    className="py-2.5 px-3 rounded-lg bg-[#0066FF]/15 hover:bg-[#0066FF]/25 border border-[#0066FF]/30 text-[#0066FF] font-mono text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm">open_in_new</span>
                    To Dashboard
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Quantization Benchmarks Matrix (q4 vs q8 vs fp32) */}
        {activeTab === 'benchmarks' && (
          <div className="space-y-6">
            <div className="glass-panel rounded-2xl p-6 md:p-8 border border-white/10">
              <h3 className="font-display text-2xl font-bold text-white mb-2">
                Kokoro-82M Quantization &amp; Precision Matrix
              </h3>
              <p className="text-sm text-[#94A3B8] max-w-3xl leading-relaxed mb-6">
                Comparative analysis of the three official Kokoro-82M neural tensor representations. Select a version to instantly test and hear the harmonic resolution differences.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {(['q4', 'q8', 'fp32'] as KokoroPrecision[]).map((prec) => {
                  const spec = KOKORO_PRECISION_SPECS[prec];
                  const isCurrent = selectedPrecision === prec;
                  return (
                    <div
                      key={prec}
                      className={`p-6 rounded-xl border flex flex-col justify-between relative overflow-hidden transition-all ${
                        isCurrent
                          ? 'bg-[#0066FF]/10 border-[#0066FF] shadow-[0_0_25px_rgba(0,102,255,0.2)]'
                          : 'glass-card border-white/10 hover:border-white/20'
                      }`}
                    >
                      <div>
                        <div className="flex justify-between items-center mb-4">
                          <span className="font-mono text-xs uppercase px-2.5 py-1 rounded bg-[#0066FF] text-white font-bold">
                            {prec.toUpperCase()}
                          </span>
                          <span className="font-mono text-xs text-[#94A3B8]">
                            {spec.memoryMB} MB RAM
                          </span>
                        </div>

                        <h4 className="font-display font-semibold text-lg text-white mb-2">
                          {spec.name}
                        </h4>
                        <p className="text-xs text-[#94A3B8] leading-relaxed mb-6">
                          {spec.description}
                        </p>

                        <div className="space-y-3 font-mono text-xs border-t border-white/10 pt-4 mb-6">
                          <div className="flex justify-between">
                            <span className="text-[#94A3B8]">Inference Latency:</span>
                            <span className="text-[#0066FF] font-bold">~{spec.latencyMs} ms</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#94A3B8]">Real-Time Speed:</span>
                            <span className="text-white font-bold">{spec.speedMultiplier}x RTF</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#94A3B8]">Token Throughput:</span>
                            <span className="text-white font-bold">{spec.tokensPerSec} tok/sec</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#94A3B8]">Perceptual MOS:</span>
                            <span className="text-emerald-400 font-bold">{spec.qualityScore}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#94A3B8]">Spectral Distortion:</span>
                            <span className="text-white font-bold">{spec.spectralDistortion}</span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setSelectedPrecision(prec);
                          setActiveTab('studio');
                          handleGenerateAudio();
                        }}
                        className={`w-full py-2.5 rounded-lg font-mono text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 ${
                          isCurrent
                            ? 'bg-[#0066FF] text-white shadow-[0_0_15px_rgba(0,102,255,0.4)]'
                            : 'bg-[#191b24] hover:bg-[#272a33] text-white border border-white/10'
                        }`}
                      >
                        <span className="material-symbols-outlined text-sm">play_arrow</span>
                        {isCurrent ? 'Active Studio Precision' : `Select & Generate ${prec.toUpperCase()}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: History */}
        {activeTab === 'history' && (
          <div className="glass-panel rounded-2xl p-6 md:p-8 border border-white/10 space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <div>
                <h3 className="font-display text-xl font-bold text-white">Generated Audio Archives</h3>
                <p className="text-xs text-[#94A3B8]">History of synthesized speech sessions in current workspace.</p>
              </div>
              {history.length > 0 && (
                <button
                  onClick={() => setHistory([])}
                  className="font-mono text-xs text-[#94A3B8] hover:text-white cursor-pointer"
                >
                  Clear History
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="py-12 text-center text-[#94A3B8] font-mono text-sm">
                No previous generations recorded. Synthesize an audio clip in the studio!
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-[#10131c] border border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-white/20 transition-all"
                  >
                    <div className="space-y-1 max-w-xl">
                      <div className="flex items-center gap-2 font-mono text-xs">
                        <span className="text-[#0066FF] font-bold">{item.voiceName}</span>
                        <span className="text-[#717175]">·</span>
                        <span className="px-1.5 py-0.2 rounded bg-[#0066FF]/20 text-[#0066FF] uppercase">
                          {item.precision}
                        </span>
                        <span className="text-[#717175]">·</span>
                        <span className="text-[#94A3B8]">{item.durationSecs}s</span>
                      </div>
                      <p className="text-sm text-[#e1e2ee] line-clamp-2 leading-relaxed">
                        "{item.text}"
                      </p>
                    </div>

                    <div className="flex items-center gap-2 font-mono text-xs">
                      <button
                        onClick={() => {
                          setInputText(item.text);
                          setSelectedPrecision(item.precision);
                          const voice = KOKORO_VOICES.find((v) => v.id === item.voiceId);
                          if (voice) setSelectedVoice(voice);
                          setActiveTab('studio');
                          togglePlay();
                        }}
                        className="p-2 rounded bg-[#0066FF] text-white hover:bg-[#1a75ff] flex items-center justify-center cursor-pointer shadow-[0_0_10px_rgba(0,102,255,0.4)]"
                        title="Replay in Studio"
                      >
                        <span className="material-symbols-outlined text-sm">play_arrow</span>
                      </button>

                      {item.blob && (
                        <button
                          onClick={() => {
                            const link = document.createElement('a');
                            link.href = URL.createObjectURL(item.blob!);
                            link.download = `Kokoro_${item.voiceName}_${item.precision}.wav`;
                            link.click();
                          }}
                          className="p-2 rounded bg-[#191b24] hover:bg-[#272a33] text-white border border-white/10 flex items-center justify-center cursor-pointer"
                          title="Download WAV"
                        >
                          <span className="material-symbols-outlined text-sm">download</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {/* Voice Audition & Speech Test Modal */}
        <VoiceAuditionModal
          isOpen={isAuditionModalOpen}
          onClose={() => setIsAuditionModalOpen(false)}
          voice={selectedVoice}
          onConfirmVoice={(voice) => {
            setSelectedVoice(voice);
            setNotification(`Confirmed Voice: ${voice.name} (${voice.accent})`);
            setTimeout(() => setNotification(null), 3000);
          }}
          precision={selectedPrecision}
          currentSpeed={speed}
          currentPitch={pitchSemitones}
        />

        {/* Browser Model Cache Storage Modal */}
        <ModelCacheModal
          isOpen={isCacheModalOpen}
          onClose={() => {
            setIsCacheModalOpen(false);
            isModelCachedInBrowser(selectedPrecision).then(setIsModelCached);
          }}
          selectedPrecision={selectedPrecision}
          onSelectPrecision={(prec) => setSelectedPrecision(prec)}
        />
      </main>
    </div>
  );
};
