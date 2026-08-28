import React, { useState, useEffect, useRef } from 'react';
import { ActiveGeneration, ScreenType, TranscriptSegment, TranscriptionSettings } from '../../types';
import { INITIAL_ACTIVE_GENERATIONS, INITIAL_TRANSCRIPT, SAMPLE_AUDIO_WAVE_HEIGHTS } from '../../data/mockData';

interface DashboardScreenProps {
  onNavigate: (screen: ScreenType) => void;
  onStartRecording: () => void;
  customSegments?: TranscriptSegment[];
  currentFileName?: string;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  onNavigate,
  onStartRecording,
  customSegments,
  currentFileName = 'Keynote_Speech_Final.mp4',
}) => {
  const [activeTab, setActiveTab] = useState<'projects' | 'voices' | 'settings' | 'support'>('projects');
  const [activeGenerations, setActiveGenerations] = useState<ActiveGeneration[]>(INITIAL_ACTIVE_GENERATIONS);
  const [transcript, setTranscript] = useState<TranscriptSegment[]>(customSegments || INITIAL_TRANSCRIPT);
  const [activeFileName, setActiveFileName] = useState(currentFileName);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeSecs, setCurrentTimeSecs] = useState(15);
  const [searchQuery, setSearchQuery] = useState('');
  const [isReprocessing, setIsReprocessing] = useState(false);
  const [exportNotification, setExportNotification] = useState<string | null>(null);

  const [settings, setSettings] = useState<TranscriptionSettings>({
    language: 'English (US)',
    model: 'Nova-2 (Fastest)',
    speakerDiarization: true,
    profanityFilter: true,
    customVocabulary: 'Q3, ARR, basis points, neural RTF',
    punctuation: true,
    boostKeywords: true,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync custom segments if passed
  useEffect(() => {
    if (customSegments && customSegments.length > 0) {
      setTranscript(customSegments);
      setActiveFileName(currentFileName);
    }
  }, [customSegments, currentFileName]);

  // Audio Playback simulation
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTimeSecs((prev) => {
          if (prev >= 90) return 0;
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  // Simulated active generation progress
  useEffect(() => {
    const progInterval = setInterval(() => {
      setActiveGenerations((prev) =>
        prev.map((task) => {
          if (task.status === 'Processing' && task.progress < 99) {
            const nextProg = task.progress + 1;
            return {
              ...task,
              progress: nextProg,
              status: nextProg >= 98 ? 'Optimizing' : 'Processing',
            };
          }
          if (task.status === 'Optimizing' && task.progress < 100) {
            const nextProg = task.progress + 1;
            return {
              ...task,
              progress: nextProg,
              status: nextProg >= 100 ? 'Completed' : 'Optimizing',
            };
          }
          return task;
        })
      );
    }, 3000);

    return () => clearInterval(progInterval);
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const newJob: ActiveGeneration = {
        id: `gen-${Date.now()}`,
        filename: file.name,
        status: 'Processing',
        progress: 12,
        duration: '14:20',
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        model: settings.model.split(' ')[0],
      };
      setActiveGenerations((prev) => [newJob, ...prev]);
      setActiveFileName(file.name);
    }
  };

  const handleReprocess = () => {
    setIsReprocessing(true);
    setTimeout(() => {
      setIsReprocessing(false);
      setExportNotification('Transcript re-processed with latest acoustic parameters!');
      setTimeout(() => setExportNotification(null), 3000);
    }, 1800);
  };

  const handleExport = (format: 'txt' | 'json' | 'srt') => {
    let content = '';
    if (format === 'json') {
      content = JSON.stringify(transcript, null, 2);
    } else if (format === 'srt') {
      content = transcript
        .map(
          (seg, idx) =>
            `${idx + 1}\n00:00:${seg.seconds < 10 ? '0' + seg.seconds : seg.seconds},000 --> 00:00:${seg.seconds + 5 < 10 ? '0' + (seg.seconds + 5) : seg.seconds + 5},000\n${seg.speaker} ${seg.text}\n`
        )
        .join('\n');
    } else {
      content = transcript.map((s) => `${s.timecode} ${s.speaker}: ${s.text}`).join('\n\n');
    }

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeFileName.replace(/\.[^/.]+$/, '')}.${format}`;
    link.click();
    URL.revokeObjectURL(url);
    setExportNotification(`Exported as .${format.toUpperCase()}`);
    setTimeout(() => setExportNotification(null), 3000);
  };

  const updateTranscriptText = (id: string, newText: string) => {
    setTranscript((prev) =>
      prev.map((seg) => (seg.id === id ? { ...seg, text: newText } : seg))
    );
  };

  const formatTimestamp = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `00:${mins < 10 ? '0' + mins : mins}:${remainder < 10 ? '0' + remainder : remainder}`;
  };

  return (
    <div className="min-h-screen flex bg-[#10131c] text-[#e1e2ee] overflow-x-hidden pt-16">
      {/* SideNavBar (Desktop) */}
      <aside className="hidden md:flex flex-col py-8 px-4 gap-4 bg-[#0b0e16] fixed left-0 top-16 h-[calc(100vh-64px)] w-64 border-r border-white/10 z-40">
        {/* Project Profile Widget */}
        <div className="mb-4 px-2">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-white/[0.03] border border-white/10">
            <img
              className="w-10 h-10 rounded-full object-cover border border-white/10"
              alt="Project Alpha Avatar"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAXWxL017yYFIDOSFqZo5gjsQP-sJ0iYrDch2DDRMV7xWTF4N7Lk30NhkR4aoXIKjaArA3dZNCLLAxHhgeRNhbC6eZ9B33KaTp6xs6VlYstqSBJie3rNFZK14zBMGLkUNuDawbY5t65OEJYor32-26BMHnxEmWu2Vtg9xhxoNfwoMX6NLzCuOys_IypZtqUlfQFXJiMNc8lHEWVI4xwWSZW68usFuY30zdN9hCdUodpTNO9XIWYTQVjrA"
            />
            <div className="overflow-hidden">
              <div className="font-mono text-xs font-semibold text-white truncate">
                Project Alpha
              </div>
              <div className="font-mono text-[11px] text-[#0066FF] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0066FF]"></span>
                Enterprise Tier
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Nav Links */}
        <div className="flex-1 flex flex-col gap-1.5">
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-[#94A3B8] hover:bg-white/[0.04] hover:text-white transition-all font-mono text-xs font-semibold uppercase tracking-wider text-left"
          >
            <span className="material-symbols-outlined text-lg">home</span>
            Home
          </button>

          <button
            onClick={() => setActiveTab('projects')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-lg font-mono text-xs font-semibold uppercase tracking-wider text-left transition-all ${
              activeTab === 'projects'
                ? 'bg-[#0066FF]/10 text-[#e1e2ee] border-r-4 border-[#0066FF]'
                : 'text-[#94A3B8] hover:bg-white/[0.04] hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-lg">folder_open</span>
            Projects
          </button>

          <button
            onClick={() => onNavigate('tts')}
            className="flex items-center justify-between px-4 py-2.5 rounded-lg text-[#0066FF] hover:bg-[#0066FF]/10 transition-all font-mono text-xs font-semibold uppercase tracking-wider text-left border border-[#0066FF]/20"
          >
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-lg">record_voice_over</span>
              <span>Kokoro TTS</span>
            </div>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#0066FF] text-white">
              82M
            </span>
          </button>

          <button
            onClick={() => onNavigate('models')}
            className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-[#94A3B8] hover:bg-white/[0.04] hover:text-white transition-all font-mono text-xs font-semibold uppercase tracking-wider text-left"
          >
            <span className="material-symbols-outlined text-lg">memory</span>
            Models &amp; Benchmarks
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-lg font-mono text-xs font-semibold uppercase tracking-wider text-left transition-all ${
              activeTab === 'settings'
                ? 'bg-[#0066FF]/10 text-[#e1e2ee] border-r-4 border-[#0066FF]'
                : 'text-[#94A3B8] hover:bg-white/[0.04] hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-lg">settings</span>
            Settings
          </button>

          <button
            onClick={() => setActiveTab('support')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-lg font-mono text-xs font-semibold uppercase tracking-wider text-left transition-all ${
              activeTab === 'support'
                ? 'bg-[#0066FF]/10 text-[#e1e2ee] border-r-4 border-[#0066FF]'
                : 'text-[#94A3B8] hover:bg-white/[0.04] hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-lg">help_outline</span>
            Support
          </button>
        </div>

        {/* Upgrade / Account CTA */}
        <div className="px-2 mt-auto">
          <button
            onClick={() => onNavigate('enterprise')}
            className="w-full py-2.5 px-3 rounded-lg bg-[#1d1f28] text-[#0066FF] border border-[#0066FF]/30 hover:bg-[#0066FF]/10 transition-colors font-mono text-xs font-semibold uppercase tracking-wider flex justify-center items-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(0,102,255,0.15)]"
          >
            <span className="material-symbols-outlined text-sm">upgrade</span>
            Upgrade to Pro
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 ml-0 md:ml-64 p-4 md:p-8 min-h-[calc(100vh-64px)] overflow-y-auto">
        {exportNotification && (
          <div className="fixed bottom-6 right-6 z-50 bg-[#0066FF] text-white px-4 py-2.5 rounded-lg shadow-xl font-mono text-xs flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">check_circle</span>
            {exportNotification}
          </div>
        )}

        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-6">
          {/* Left Column: Upload Zone & Active Tasks */}
          <div className="w-full lg:w-1/3 flex flex-col gap-6">
            {/* Upload/Record Zone */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="glass-card rounded-xl p-6 md:p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:border-[#0066FF] transition-all duration-300 group relative overflow-hidden h-64 border border-white/10"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,video/*"
                className="hidden"
                onChange={handleFileUpload}
              />
              <div className="absolute inset-0 bg-[#0066FF]/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  onStartRecording();
                }}
                title="Click to Record Live Microphone"
                className="w-16 h-16 rounded-full bg-[#1d1f28] flex items-center justify-center mb-4 group-hover:shadow-[0_0_20px_rgba(0,102,255,0.4)] transition-all duration-300 border border-white/10 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[#0066FF] text-3xl">
                  mic
                </span>
              </div>

              <h3 className="font-display font-semibold text-lg text-[#e1e2ee] mb-1">
                Upload or Record
              </h3>
              <p className="text-xs text-[#94A3B8] max-w-xs leading-relaxed">
                Drag &amp; drop audio/video files here, or click to start recording.
              </p>
              <p className="font-mono text-[11px] text-[#94A3B8] mt-3 opacity-60">
                MP3, WAV, MP4, max 500MB
              </p>
            </div>

            {/* Active Generations */}
            <div className="glass-card rounded-xl p-6 flex flex-col flex-1 min-h-[320px] border border-white/10">
              <div className="flex justify-between items-center mb-5">
                <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#e1e2ee]">
                  Active Generations
                </h4>
                <span className="material-symbols-outlined text-[#94A3B8] text-sm">
                  more_horiz
                </span>
              </div>

              <div className="flex flex-col gap-3.5 overflow-y-auto max-h-[380px] scrollbar-none pr-1">
                {activeGenerations.map((gen) => (
                  <div
                    key={gen.id}
                    onClick={() => setActiveFileName(gen.filename)}
                    className={`p-3.5 rounded-lg border transition-all cursor-pointer ${
                      activeFileName === gen.filename
                        ? 'bg-[#1d1f28] border-[#0066FF]/60 shadow-[0_0_15px_rgba(0,102,255,0.15)]'
                        : 'bg-[#191b24] border-white/5 hover:border-white/15'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-mono text-xs text-white truncate pr-2 font-medium">
                        {gen.filename}
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono whitespace-nowrap ${
                          gen.status === 'Completed'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : gen.status === 'Processing'
                            ? 'bg-[#0066FF]/20 text-[#0066FF]'
                            : 'bg-white/10 text-[#94A3B8]'
                        }`}
                      >
                        {gen.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-1.5 bg-[#0b0e16] rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 ${
                            gen.status === 'Completed'
                              ? 'bg-emerald-400'
                              : 'bg-[#0066FF] shadow-[0_0_8px_rgba(0,102,255,0.8)]'
                          }`}
                          style={{ width: `${gen.progress}%` }}
                        />
                      </div>
                      <span className="font-mono text-[11px] text-[#94A3B8]">
                        {gen.progress}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Center Column: Transcript Editor */}
          <div className="w-full lg:w-2/3 flex flex-col xl:flex-row gap-6">
            <div className="flex-1 glass-card rounded-xl flex flex-col relative overflow-hidden border border-white/10 min-h-[550px]">
              {/* Toolbar */}
              <div className="p-4 border-b border-white/10 flex flex-wrap justify-between items-center bg-[#191b24]/60 gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <h3 className="font-mono text-sm text-[#e1e2ee] font-semibold truncate max-w-[200px] md:max-w-[280px]">
                    {activeFileName}
                  </h3>
                  <div className="h-4 w-[1px] bg-white/10"></div>
                  <span className="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-mono">
                    Completed
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search transcript..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="bg-[#050505] border border-white/10 rounded px-2.5 py-1 text-xs text-white placeholder:text-[#94A3B8] outline-none focus:border-[#0066FF] w-32 md:w-44"
                    />
                  </div>

                  <button
                    onClick={() => handleExport('json')}
                    title="Export JSON"
                    className="p-1.5 text-[#94A3B8] hover:text-white transition-colors rounded hover:bg-white/5"
                  >
                    <span className="material-symbols-outlined text-lg">data_object</span>
                  </button>

                  <button
                    onClick={() => handleExport('srt')}
                    title="Export Subtitles (.SRT)"
                    className="p-1.5 text-[#94A3B8] hover:text-white transition-colors rounded hover:bg-white/5"
                  >
                    <span className="material-symbols-outlined text-lg">subtitles</span>
                  </button>

                  <button
                    onClick={() => handleExport('txt')}
                    className="bg-[#0066FF] text-white font-mono text-xs font-semibold uppercase tracking-wider px-3.5 py-1.5 rounded hover:bg-[#1a75ff] shadow-[0_0_15px_rgba(0,102,255,0.3)] transition-all cursor-pointer"
                  >
                    Export
                  </button>
                </div>
              </div>

              {/* Interactive Audio Visualizer Waveform Bar */}
              <div className="h-16 border-b border-white/10 bg-[#0A0A0A] flex items-center px-4 gap-1 relative overflow-hidden select-none">
                <div className="absolute inset-0 bg-gradient-to-r from-[#10131c]/70 via-transparent to-[#10131c]/70 z-10 pointer-events-none"></div>
                
                {/* Play/Pause Scrub button */}
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="z-20 w-8 h-8 rounded-full bg-[#0066FF] hover:bg-[#1a75ff] text-white flex items-center justify-center shadow-[0_0_12px_rgba(0,102,255,0.5)] transition-transform active:scale-95 mr-2 flex-shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">
                    {isPlaying ? 'pause' : 'play_arrow'}
                  </span>
                </button>

                {/* Wave Bars */}
                <div className="flex-1 flex items-center gap-1 h-full cursor-pointer py-2">
                  {SAMPLE_AUDIO_WAVE_HEIGHTS.map((h, i) => {
                    const isActive = i > 12 && i < 28;
                    return (
                      <div
                        key={i}
                        onClick={() => setCurrentTimeSecs(i * 1.5)}
                        className={`w-1 rounded-full transition-all duration-200 ${
                          isActive
                            ? 'bg-[#0066FF] shadow-[0_0_8px_rgba(0,102,255,0.9)]'
                            : 'bg-[#32343e] hover:bg-[#94A3B8]'
                        }`}
                        style={{ height: `${h}%` }}
                      />
                    );
                  })}
                </div>

                {/* Current scrubber needle */}
                <div
                  className="absolute top-0 bottom-0 w-[2px] bg-[#0066FF] z-20 shadow-[0_0_10px_rgba(0,102,255,1)] pointer-events-none transition-all duration-300"
                  style={{ left: `${Math.min(95, Math.max(8, (currentTimeSecs / 90) * 100))}%` }}
                >
                  <div className="bg-[#0066FF] text-[9px] font-mono text-white px-1 rounded-b shadow -translate-x-1/2">
                    {formatTimestamp(currentTimeSecs)}
                  </div>
                </div>
              </div>

              {/* Editor Content Dialogue */}
              <div className="flex-1 p-6 overflow-y-auto bg-[#0A0A0A]/50 space-y-6">
                {transcript.map((seg) => {
                  const matchesSearch =
                    searchQuery === '' ||
                    seg.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    seg.speaker.toLowerCase().includes(searchQuery.toLowerCase());

                  if (!matchesSearch) return null;

                  return (
                    <div key={seg.id} className="flex gap-4 group">
                      <button
                        onClick={() => setCurrentTimeSecs(seg.seconds)}
                        className={`w-16 font-mono text-xs pt-1 select-none text-right cursor-pointer hover:underline ${
                          seg.isHighlighted ? 'text-[#0066FF] font-bold' : 'text-[#94A3B8]'
                        }`}
                      >
                        {seg.timecode}
                      </button>

                      <div
                        className={`flex-1 text-sm text-[#e1e2ee] p-3 -m-1 rounded-lg transition-colors leading-relaxed ${
                          seg.isHighlighted
                            ? 'bg-[#0066FF]/10 border border-[#0066FF]/30 shadow-[0_0_15px_rgba(0,102,255,0.08)]'
                            : 'hover:bg-[#191b24] border border-transparent'
                        }`}
                      >
                        <span
                          className={`font-semibold mr-2 ${
                            seg.speakerId === 1
                              ? 'text-[#0066FF]'
                              : seg.speakerId === 2
                              ? 'text-[#c9c6c5]'
                              : 'text-indigo-400'
                          }`}
                        >
                          {seg.speaker}
                        </span>

                        <input
                          type="text"
                          value={seg.text}
                          onChange={(e) => updateTranscriptText(seg.id, e.target.value)}
                          className="bg-transparent border-b border-transparent focus:border-white/20 outline-none text-[#e1e2ee] w-full"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Inner Settings Sidebar */}
            <div className="w-full xl:w-64 glass-card rounded-xl p-6 flex flex-col gap-5 border border-white/10">
              <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#e1e2ee] border-b border-white/10 pb-3">
                Transcription Settings
              </h4>

              <div className="space-y-1.5">
                <label className="font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
                  Language
                </label>
                <select
                  value={settings.language}
                  onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                  className="w-full bg-[#0A0A0A] border border-white/10 rounded-md px-3 py-2 text-white font-mono text-xs focus:border-[#0066FF] outline-none"
                >
                  <option>English (US)</option>
                  <option>English (UK)</option>
                  <option>Spanish (ES)</option>
                  <option>French (FR)</option>
                  <option>German (DE)</option>
                  <option>Japanese (JA)</option>
                  <option>Mandarin (ZH)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
                  Model
                </label>
                <select
                  value={settings.model}
                  onChange={(e) => setSettings({ ...settings, model: e.target.value })}
                  className="w-full bg-[#0A0A0A] border border-white/10 rounded-md px-3 py-2 text-white font-mono text-xs focus:border-[#0066FF] outline-none"
                >
                  <option>Nova-2 (Fastest)</option>
                  <option>Whisper Large v3 (Most Accurate)</option>
                  <option>Vox-1 Pro (Enterprise)</option>
                  <option>RT Streamer (Broadcast)</option>
                </select>
              </div>

              <div className="space-y-4 pt-2 border-t border-white/10">
                <label className="flex items-center justify-between cursor-pointer group">
                  <span className="font-sans text-xs text-[#e1e2ee]">
                    Speaker Diarization
                  </span>
                  <input
                    type="checkbox"
                    checked={settings.speakerDiarization}
                    onChange={(e) =>
                      setSettings({ ...settings, speakerDiarization: e.target.checked })
                    }
                    className="accent-[#0066FF] w-4 h-4 cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer group">
                  <span className="font-sans text-xs text-[#e1e2ee]">
                    Profanity Filter
                  </span>
                  <input
                    type="checkbox"
                    checked={settings.profanityFilter}
                    onChange={(e) =>
                      setSettings({ ...settings, profanityFilter: e.target.checked })
                    }
                    className="accent-[#0066FF] w-4 h-4 cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer group">
                  <span className="font-sans text-xs text-[#e1e2ee]">
                    Punctuation &amp; Casing
                  </span>
                  <input
                    type="checkbox"
                    checked={settings.punctuation}
                    onChange={(e) =>
                      setSettings({ ...settings, punctuation: e.target.checked })
                    }
                    className="accent-[#0066FF] w-4 h-4 cursor-pointer"
                  />
                </label>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-white/10">
                <label className="font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
                  Custom Vocabulary
                </label>
                <input
                  type="text"
                  value={settings.customVocabulary}
                  onChange={(e) =>
                    setSettings({ ...settings, customVocabulary: e.target.value })
                  }
                  placeholder="Keywords separated by commas"
                  className="w-full bg-[#0A0A0A] border border-white/10 rounded-md px-3 py-1.5 text-white font-mono text-[11px] focus:border-[#0066FF] outline-none"
                />
              </div>

              <button
                onClick={handleReprocess}
                disabled={isReprocessing}
                className="mt-auto w-full py-2.5 px-4 rounded bg-[#272a33] text-white hover:bg-[#32343e] transition-colors font-mono text-xs font-semibold uppercase tracking-wider border border-white/10 flex justify-center items-center gap-2 cursor-pointer"
              >
                <span
                  className={`material-symbols-outlined text-sm ${
                    isReprocessing ? 'animate-spin' : ''
                  }`}
                >
                  refresh
                </span>
                {isReprocessing ? 'Re-processing...' : 'Re-process'}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
