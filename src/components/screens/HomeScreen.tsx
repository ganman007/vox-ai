import React, { useState } from 'react';
import { ScreenType } from '../../types';

interface HomeScreenProps {
  onNavigate: (screen: ScreenType) => void;
  onStartRecording: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigate,
  onStartRecording,
}) => {
  const [copiedCode, setCopiedCode] = useState(false);

  const codeSnippet = `const vox = new VoxClient({
  apiKey: process.env.VOX_KEY,
  tier: 'institutional'
});

await vox.transcribe(audioStream);`;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(codeSnippet);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="relative min-h-screen">
      {/* Background Decor */}
      <div className="fixed inset-0 z-[-1] pointer-events-none">
        <div className="absolute inset-0 grid-bg opacity-40"></div>
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-[#0066FF]/10 blur-[120px]"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-[#0066FF]/5 blur-[120px]"></div>
        <div
          className="absolute inset-0 bg-cover bg-center opacity-10 mix-blend-overlay"
          style={{
            backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuDWPoDglrgjLRvy61OHxDujUcJjDTzfE_Wz7Rf6zXIDb7C9M0LCxeAfYSLBRjlJuCtUM6_BtJyT9J-y0me-gV6kjeGM3N9cWNAbd0mfdxmCzZUh3DePNIqhdD5eQTB3XCCViC4sNkP_IrHx6Je__ACeVH1ChqRSOK13NvWjxpBNRaTlTZxNSfaB9gpkgOs3AsGZaZtdjEFQdfxP70ySu4bfR4xHAOx1WVV2BCPxCvwVsInHdb1WCnkwtQ')`,
          }}
        ></div>
      </div>

      <main className="pt-28 md:pt-36 pb-24 px-6 max-w-7xl mx-auto relative z-10">
        {/* Hero Section */}
        <section className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16 py-12 lg:py-20 min-h-[70vh]">
          {/* Left Text */}
          <div className="lg:w-1/2 flex flex-col gap-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 glass-panel rounded-full w-fit">
              <span className="w-2 h-2 rounded-full bg-[#0066FF] animate-pulse"></span>
              <span className="font-mono text-xs text-[#94A3B8] uppercase tracking-wider">
                System Status: Optimal
              </span>
            </div>

            <h1 className="font-display text-5xl md:text-7xl font-bold text-[#e1e2ee] tracking-tight leading-[1.1]">
              Sound to Structure.
              <br />
              <span className="text-[#0066FF] glow-text">At Scale.</span>
            </h1>

            <p className="text-lg text-[#94A3B8] max-w-xl leading-relaxed">
              The institutional-grade speech intelligence platform for precision
              transcription and analysis. Engineered for uncompromising accuracy.
            </p>

            <div className="flex flex-wrap gap-4 mt-2">
              <button
                onClick={() => onNavigate('dashboard')}
                className="bg-[#0066FF] text-white px-8 py-3.5 rounded font-mono text-xs font-semibold uppercase tracking-widest hover:bg-[#1a75ff] shadow-[0_0_20px_rgba(0,102,255,0.4)] hover:shadow-[0_0_30px_rgba(0,102,255,0.6)] transition-all cursor-pointer active:scale-95 flex items-center gap-2"
              >
                <span>OPEN DASHBOARD</span>
              </button>
              <button
                onClick={() => onNavigate('tts')}
                className="bg-transparent border border-[#0066FF] text-[#0066FF] px-8 py-3.5 rounded font-mono text-xs font-semibold uppercase tracking-widest hover:bg-[#0066FF]/10 shadow-[0_0_15px_rgba(0,102,255,0.2)] transition-all cursor-pointer flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-sm">record_voice_over</span>
                <span>KOKORO-82M TTS STUDIO</span>
              </button>
              <button
                onClick={() => onNavigate('enterprise')}
                className="bg-transparent border border-white/20 text-[#e1e2ee] px-6 py-3.5 rounded font-mono text-xs font-semibold uppercase tracking-widest hover:border-[#0066FF] hover:text-[#0066FF] hover:bg-[#0066FF]/5 transition-all cursor-pointer"
              >
                ENTERPRISE
              </button>
            </div>
          </div>

          {/* Right Live Interactive Demo Card */}
          <div className="lg:w-1/2 w-full">
            <div className="glass-panel p-6 md:p-8 rounded-xl w-full max-w-lg mx-auto relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 p-4 opacity-50 pointer-events-none">
                <img
                  alt="Technical Graphic"
                  className="w-32 h-auto mix-blend-screen opacity-30"
                  src="https://lh3.googleusercontent.com/aida/AEtjO1XKsM0XyMONzv5ZSVNsK-xF7HW7ESduhbMjNofTw_ugQv3-UFm42ZQ9o5NTvdmXa8tS3YU_sdb9WyJedJQXCO26q51agGsZ9VrkfSfEBziHwxTRDR94pgaQ-12bNABZ3gAIFPTM_xgDu_4ih2jSLJNOs87yeB58JO5IU3Xuafkwjg2xjySDhlNKzOf8HNPfRJ77vsRLw6jhs9j83-OACSedEboS5YCq9L0bj4P0RDAWL9Q4oU4U3Wj-zTHv"
                />
              </div>

              <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-4 relative z-10">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#0066FF]">
                    mic
                  </span>
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#e1e2ee]">
                    Live Transcription Stream
                  </span>
                </div>
                <span className="font-mono text-xs text-[#94A3B8]">00:00:14:23</span>
              </div>

              <div className="space-y-4 relative z-10">
                {/* Bubble 1 */}
                <div className="flex gap-3.5 items-start">
                  <div className="w-8 h-8 rounded-full bg-[#272a33] flex items-center justify-center flex-shrink-0 mt-1 border border-white/10">
                    <span className="material-symbols-outlined text-sm text-[#94A3B8]">
                      person
                    </span>
                  </div>
                  <div className="glass-panel rounded-lg p-4 w-full bg-[#10131c]/60">
                    <p className="text-sm text-[#e1e2ee] leading-relaxed">
                      The neural architecture processes incoming audio streams with{' '}
                      <span className="text-[#0066FF] font-semibold">
                        sub-second latency
                      </span>
                      ...
                    </p>
                  </div>
                </div>

                {/* Bubble 2: Live wave */}
                <div className="flex gap-3.5 items-start">
                  <div className="w-8 h-8 rounded-full bg-[#272a33] flex items-center justify-center flex-shrink-0 mt-1 border border-white/10">
                    <span className="material-symbols-outlined text-sm text-[#94A3B8]">
                      person
                    </span>
                  </div>
                  <div className="glass-panel rounded-lg p-4 w-full flex items-center bg-[#10131c]/60">
                    <div className="flex items-end gap-1 h-6">
                      <div className="w-1 bg-[#0066FF] rounded-full wave-bar h-2" style={{ animationDelay: '0.1s' }} />
                      <div className="w-1 bg-[#0066FF] rounded-full wave-bar h-4" style={{ animationDelay: '0.2s' }} />
                      <div className="w-1 bg-[#0066FF] rounded-full wave-bar h-6" style={{ animationDelay: '0.3s' }} />
                      <div className="w-1 bg-[#0066FF] rounded-full wave-bar h-5" style={{ animationDelay: '0.4s' }} />
                      <div className="w-1 bg-[#0066FF] rounded-full wave-bar h-3" style={{ animationDelay: '0.5s' }} />
                    </div>
                    <span className="ml-4 font-mono text-xs text-[#94A3B8] animate-pulse">
                      Processing audio stream...
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex justify-between items-center relative z-10">
                <div className="flex gap-2">
                  <span className="px-2.5 py-1 rounded bg-[#0A0A0A] border border-white/10 font-mono text-[10px] text-[#717175]">
                    CONFIDENCE: 99.8%
                  </span>
                  <span className="px-2.5 py-1 rounded bg-[#0A0A0A] border border-white/10 font-mono text-[10px] text-[#717175]">
                    LATENCY: 124ms
                  </span>
                </div>
                <button
                  onClick={onStartRecording}
                  className="text-xs font-mono text-[#0066FF] hover:underline flex items-center gap-1"
                >
                  Test live stream →
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Features Bento Grid */}
        <section className="py-20">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-5xl font-bold text-[#e1e2ee] mb-4">
              Engineered for Extremes
            </h2>
            <p className="text-lg text-[#94A3B8] max-w-2xl mx-auto">
              Built on proprietary acoustic models that defy traditional boundaries.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature 1: Neural Accuracy */}
            <div className="glass-panel rounded-xl p-8 flex flex-col justify-between md:col-span-2 relative overflow-hidden group hover:border-[#0066FF]/50 transition-colors duration-500 min-h-[260px]">
              <div className="absolute inset-0 bg-gradient-to-br from-[#0066FF]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <img
                alt="Neural Graphic"
                className="absolute right-0 bottom-0 w-64 h-auto opacity-20 mix-blend-screen transform translate-x-1/4 translate-y-1/4 pointer-events-none"
                src="https://lh3.googleusercontent.com/aida/AEtjO1XKsM0XyMONzv5ZSVNsK-xF7HW7ESduhbMjNofTw_ugQv3-UFm42ZQ9o5NTvdmXa8tS3YU_sdb9WyJedJQXCO26q51agGsZ9VrkfSfEBziHwxTRDR94pgaQ-12bNABZ3gAIFPTM_xgDu_4ih2jSLJNOs87yeB58JO5IU3Xuafkwjg2xjySDhlNKzOf8HNPfRJ77vsRLw6jhs9j83-OACSedEboS5YCq9L0bj4P0RDAWL9Q4oU4U3Wj-zTHv"
              />
              <div className="relative z-10">
                <span className="material-symbols-outlined text-3xl text-[#0066FF] mb-4 block">
                  memory
                </span>
                <h3 className="font-display text-2xl font-bold text-[#e1e2ee] mb-2">
                  Neural Accuracy
                </h3>
                <p className="text-sm text-[#94A3B8] max-w-md leading-relaxed">
                  Proprietary architecture trained on massive, diverse institutional
                  datasets, ensuring unparalleled precision across complex terminologies
                  and varied acoustic environments.
                </p>
              </div>
            </div>

            {/* Feature 2: Sub-second Latency */}
            <div className="glass-panel rounded-xl p-8 flex flex-col justify-between relative overflow-hidden group hover:border-[#0066FF]/50 transition-colors duration-500 min-h-[260px]">
              <div className="relative z-10">
                <span className="material-symbols-outlined text-3xl text-[#0066FF] mb-4 block">
                  bolt
                </span>
                <h3 className="font-display text-xl font-bold text-[#e1e2ee] mb-2">
                  Sub-second Latency
                </h3>
                <p className="text-sm text-[#94A3B8] leading-relaxed">
                  Optimized inference engines deliver real-time transcripts with
                  near-zero lag, crucial for live broadcast and high-stakes trading
                  floors.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="font-mono text-xs text-[#0066FF] font-semibold">
                  Avg. RTF: 0.12
                </span>
                <span className="material-symbols-outlined text-sm text-[#94A3B8]">
                  arrow_forward
                </span>
              </div>
            </div>

            {/* Feature 3: Enterprise Security */}
            <div className="glass-panel rounded-xl p-8 flex flex-col justify-between relative overflow-hidden group hover:border-[#0066FF]/50 transition-colors duration-500 min-h-[260px]">
              <div className="relative z-10">
                <span className="material-symbols-outlined text-3xl text-[#0066FF] mb-4 block">
                  shield_lock
                </span>
                <h3 className="font-display text-xl font-bold text-[#e1e2ee] mb-2">
                  Enterprise Security
                </h3>
                <p className="text-sm text-[#94A3B8] leading-relaxed">
                  SOC2 Type II certified. Air-gapped deployment options available for
                  maximum data sovereignty and HIPAA/GDPR regulatory compliance.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="font-mono text-xs text-emerald-400 font-semibold">
                  ISO 27001 / SOC-2
                </span>
                <span className="material-symbols-outlined text-sm text-emerald-400">
                  check_circle
                </span>
              </div>
            </div>

            {/* Feature 4: Seamless Integration */}
            <div className="glass-panel rounded-xl p-8 flex flex-col md:col-span-2 relative overflow-hidden group hover:border-[#0066FF]/50 transition-colors duration-500 min-h-[260px]">
              <div className="absolute inset-0 bg-[#0A0A0A]/50 pointer-events-none"></div>
              <div className="relative z-10 flex flex-col md:flex-row h-full items-center gap-6">
                <div className="w-full md:w-1/2 md:pr-6 md:border-r md:border-white/10">
                  <span className="material-symbols-outlined text-3xl text-[#0066FF] mb-4 block">
                    api
                  </span>
                  <h3 className="font-display text-xl font-bold text-[#e1e2ee] mb-2">
                    Seamless Integration
                  </h3>
                  <p className="text-sm text-[#94A3B8] leading-relaxed">
                    RESTful APIs, WebSockets, and native SDKs for immediate deployment
                    into existing audio ingestion pipelines.
                  </p>
                </div>
                <div className="w-full md:w-1/2 relative">
                  <div className="bg-[#050505] rounded-lg p-4 font-mono text-xs text-[#94A3B8] border border-white/10 leading-relaxed shadow-inner">
                    <span className="text-[#717175]">const vox = new VoxClient(&#123;</span>
                    <br />
                    <span className="text-[#0066FF] ml-4">
                      apiKey: process.env.VOX_KEY,
                    </span>
                    <br />
                    <span className="text-[#0066FF] ml-4">
                      tier: 'institutional'
                    </span>
                    <br />
                    <span className="text-[#717175]">&#125;);</span>
                    <br />
                    <span className="text-[#717175] mt-2 block">
                      await vox.transcribe(audioStream);
                    </span>
                  </div>
                  <button
                    onClick={handleCopyCode}
                    className="absolute top-2 right-2 px-2.5 py-1 bg-white/10 hover:bg-white/20 text-xs font-mono text-white rounded transition-colors"
                  >
                    {copiedCode ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
