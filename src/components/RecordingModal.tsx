import React, { useState, useEffect, useRef } from 'react';
import { TranscriptSegment } from '../types';

interface RecordingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTranscriptComplete: (newSegments: TranscriptSegment[], title: string) => void;
}

export const RecordingModal: React.FC<RecordingModalProps> = ({
  isOpen,
  onClose,
  onTranscriptComplete,
}) => {
  const [isRecording, setIsRecording] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audioLevel, setAudioLevel] = useState(45);
  const [liveLines, setLiveLines] = useState<string[]>([
    "Initializing neural stream connection...",
    "Acoustic pipeline connected to Nova-2 low-latency cluster.",
  ]);
  const [confidence, setConfidence] = useState(99.4);
  const [latency, setLatency] = useState(118);
  const [selectedModel, setSelectedModel] = useState('Nova-2');
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setSeconds(0);
      setIsPaused(false);
      setIsRecording(true);
      return;
    }

    // Timer & streaming simulation
    const streamPhrases = [
      "Speaker 1: Analyzing the quarterly revenue targets for the multi-region rollout.",
      "Speaker 2: Confirmed. All localized acoustic models show sub-150ms processing latency.",
      "Speaker 1: The accuracy metrics exceed initial benchmarks with a 98.6% word precision rate.",
      "Speaker 3: We have successfully routed traffic to the dedicated inference nodes.",
      "Speaker 1: Excellent. Let's initiate the batch export and finalize the compliance logs.",
    ];

    let phraseIdx = 0;
    const phraseInterval = setInterval(() => {
      if (!isPaused && isRecording) {
        if (phraseIdx < streamPhrases.length) {
          setLiveLines((prev) => [...prev, streamPhrases[phraseIdx]]);
          phraseIdx++;
        }
        setAudioLevel(Math.floor(Math.random() * 60) + 30);
        setConfidence(+(98.8 + Math.random() * 0.9).toFixed(1));
        setLatency(Math.floor(100 + Math.random() * 35));
      }
    }, 2400);

    timerRef.current = setInterval(() => {
      if (!isPaused && isRecording) {
        setSeconds((prev) => prev + 1);
      }
    }, 1000);

    return () => {
      clearInterval(phraseInterval);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isOpen, isPaused, isRecording]);

  if (!isOpen) return null;

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    const pad = (n: number) => (n < 10 ? `0${n}` : n);
    return `00:${pad(mins)}:${pad(remainingSecs)}`;
  };

  const handleFinishAndExport = () => {
    const formattedSegments: TranscriptSegment[] = [
      {
        id: `seg-rec-1`,
        timecode: '00:00:02',
        seconds: 2,
        speaker: '[Speaker 1]',
        speakerId: 1,
        text: "Analyzing the quarterly revenue targets for the multi-region rollout.",
        confidence: 0.994,
        isHighlighted: false,
      },
      {
        id: `seg-rec-2`,
        timecode: '00:00:07',
        seconds: 7,
        speaker: '[Speaker 2]',
        speakerId: 2,
        text: "Confirmed. All localized acoustic models show sub-150ms processing latency across edge clusters.",
        confidence: 0.989,
        isHighlighted: false,
      },
      {
        id: `seg-rec-3`,
        timecode: '00:00:14',
        seconds: 14,
        speaker: '[Speaker 1]',
        speakerId: 1,
        text: "The accuracy metrics exceed initial benchmarks with a 98.6% word precision rate in high-noise environments.",
        confidence: 0.997,
        isHighlighted: true,
      },
    ];

    onTranscriptComplete(
      formattedSegments,
      `Live_Recording_${new Date().toISOString().slice(0, 10)}.mp3`
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="bg-[#10131c] border border-white/10 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-[#191b24]/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#0066FF]/10 border border-[#0066FF]/30 flex items-center justify-center">
              <span className="material-symbols-outlined text-[#0066FF] animate-pulse">
                mic
              </span>
            </div>
            <div>
              <h3 className="font-display font-semibold text-lg text-white">
                Live Speech Ingestion Stream
              </h3>
              <p className="text-xs text-[#94A3B8] font-mono">
                Model: {selectedModel} | Neural RTF: 0.12
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[#94A3B8] hover:text-white p-2 rounded-lg hover:bg-white/5 transition-colors"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {/* Live Audio Visualizer Stage */}
        <div className="p-6 bg-[#050505] border-b border-white/10 flex flex-col items-center justify-center relative">
          <div className="flex items-center gap-1.5 h-20 mb-4 px-4 w-full justify-center">
            {Array.from({ length: 36 }).map((_, i) => {
              const active = isRecording && !isPaused;
              const height = active
                ? Math.min(100, Math.max(15, (Math.sin(i + seconds * 2) + 1) * 45 + Math.random() * audioLevel))
                : 15;
              return (
                <div
                  key={i}
                  className={`w-1.5 rounded-full transition-all duration-75 ${
                    i > 10 && i < 26 && active
                      ? 'bg-[#0066FF] shadow-[0_0_12px_rgba(0,102,255,0.8)]'
                      : 'bg-[#272a33]'
                  }`}
                  style={{ height: `${height}%` }}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <div className="flex items-center gap-2 px-3 py-1 bg-[#10131c] rounded border border-white/10">
              <span
                className={`w-2 h-2 rounded-full ${
                  isRecording && !isPaused
                    ? 'bg-red-500 animate-ping'
                    : 'bg-yellow-500'
                }`}
              />
              <span className="text-white font-semibold">{formatTime(seconds)}</span>
            </div>
            <div className="px-3 py-1 bg-[#10131c] rounded border border-white/10 text-[#94A3B8]">
              CONFIDENCE: <span className="text-white font-semibold">{confidence}%</span>
            </div>
            <div className="px-3 py-1 bg-[#10131c] rounded border border-white/10 text-[#94A3B8]">
              LATENCY: <span className="text-[#0066FF] font-semibold">{latency}ms</span>
            </div>
          </div>
        </div>

        {/* Live Transcript Stream */}
        <div className="p-6 flex-1 overflow-y-auto space-y-3 min-h-[160px] max-h-[220px] bg-[#0b0e16]/80 font-mono text-sm">
          {liveLines.map((line, idx) => (
            <div
              key={idx}
              className="p-2.5 rounded bg-[#10131c] border border-white/5 text-[#e1e2ee] flex items-start gap-3"
            >
              <span className="text-[#0066FF] text-xs font-bold pt-0.5">●</span>
              <p className="flex-1 leading-relaxed">{line}</p>
            </div>
          ))}
        </div>

        {/* Controls Footer */}
        <div className="p-6 border-t border-white/10 bg-[#10131c] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPaused(!isPaused)}
              className="px-4 py-2 rounded border border-white/10 text-xs font-mono uppercase tracking-wider text-[#e1e2ee] hover:bg-white/5 transition-colors flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">
                {isPaused ? 'play_arrow' : 'pause'}
              </span>
              {isPaused ? 'Resume Stream' : 'Pause'}
            </button>
            <button
              onClick={() => {
                setLiveLines([
                  "Audio stream reset.",
                  "Awaiting speech activity detection...",
                ]);
                setSeconds(0);
              }}
              className="px-4 py-2 rounded border border-white/10 text-xs font-mono uppercase tracking-wider text-[#94A3B8] hover:text-white hover:bg-white/5 transition-colors"
            >
              Reset
            </button>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              aria-label="Acoustic Model"
              className="bg-[#050505] border border-white/10 rounded px-3 py-2 text-xs font-mono text-white outline-none focus:border-[#0066FF]"
            >
              <option value="Nova-2">Nova-2 (Ultra-Fast)</option>
              <option value="Vox-1 Pro">Vox-1 Pro (Enterprise)</option>
              <option value="Whisper Large v3">Whisper Large v3</option>
            </select>

            <button
              onClick={handleFinishAndExport}
              className="bg-[#0066FF] hover:bg-[#1a75ff] text-white px-5 py-2.5 rounded text-xs font-semibold uppercase tracking-wider shadow-[0_0_15px_rgba(0,102,255,0.4)] transition-all flex items-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">save</span>
              Save to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
