import React from 'react';
import { ScreenType } from '../../types';

interface StackScreenProps {
  onNavigate: (screen: ScreenType) => void;
  onStartRecording: () => void;
}

export const StackScreen: React.FC<StackScreenProps> = ({
  onNavigate,
  onStartRecording,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#050505] text-[#e1e2ee] pt-28 pb-20">
      <main className="flex-grow max-w-7xl mx-auto px-6 w-full">
        {/* Header */}
        <section className="text-center mb-16 relative">
          <div className="inline-flex items-center gap-2 px-3 py-1 glass-panel rounded-full mb-4">
            <span className="w-2 h-2 rounded-full bg-[#0066FF] animate-pulse"></span>
            <span className="font-mono text-xs text-[#94A3B8] uppercase tracking-wider">
              System Architecture
            </span>
          </div>

          <h1 className="font-display text-4xl md:text-6xl font-bold text-[#e1e2ee] mb-4 tracking-tight">
            VOX.AI Acoustic Stack
          </h1>
          <p className="text-base md:text-lg text-[#94A3B8] max-w-2xl mx-auto leading-relaxed">
            Multi-tiered neural decoding pipeline delivering high precision and ultra-low
            latency for institutional speech workloads.
          </p>
        </section>

        {/* Pipeline Architecture Diagram */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-16">
          {/* Layer 1 */}
          <div className="glass-panel p-6 rounded-xl border border-white/10 flex flex-col justify-between">
            <div>
              <span className="font-mono text-[11px] text-[#0066FF] bg-[#0066FF]/10 px-2 py-0.5 rounded">
                STAGE 01
              </span>
              <h3 className="font-display font-bold text-lg text-white mt-3 mb-2">
                Acoustic Ingestion
              </h3>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                Adaptive sampling rate conversion, neural noise suppression, and dual-channel
                stereo de-interleaving.
              </p>
            </div>
            <div className="mt-6 pt-3 border-t border-white/10 font-mono text-[11px] text-[#94A3B8]">
              Buffer: &lt; 20ms
            </div>
          </div>

          {/* Layer 2 */}
          <div className="glass-panel p-6 rounded-xl border border-white/10 flex flex-col justify-between">
            <div>
              <span className="font-mono text-[11px] text-[#0066FF] bg-[#0066FF]/10 px-2 py-0.5 rounded">
                STAGE 02
              </span>
              <h3 className="font-display font-bold text-lg text-white mt-3 mb-2">
                Conformer Decoding
              </h3>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                Hybrid convolution and self-attention transformers extract phoneme
                probabilities with sub-word tokenization.
              </p>
            </div>
            <div className="mt-6 pt-3 border-t border-white/10 font-mono text-[11px] text-[#94A3B8]">
              Tensor Cores: FP16 / INT8
            </div>
          </div>

          {/* Layer 3 */}
          <div className="glass-panel p-6 rounded-xl border border-white/10 flex flex-col justify-between">
            <div>
              <span className="font-mono text-[11px] text-[#0066FF] bg-[#0066FF]/10 px-2 py-0.5 rounded">
                STAGE 03
              </span>
              <h3 className="font-display font-bold text-lg text-white mt-3 mb-2">
                Speaker Diarization
              </h3>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                Online spectral clustering and voice-print embeddings assign accurate
                speaker labels in real time.
              </p>
            </div>
            <div className="mt-6 pt-3 border-t border-white/10 font-mono text-[11px] text-[#94A3B8]">
              Accuracy: 99.1%
            </div>
          </div>

          {/* Layer 4 */}
          <div className="glass-panel p-6 rounded-xl border border-white/10 flex flex-col justify-between">
            <div>
              <span className="font-mono text-[11px] text-[#0066FF] bg-[#0066FF]/10 px-2 py-0.5 rounded">
                STAGE 04
              </span>
              <h3 className="font-display font-bold text-lg text-white mt-3 mb-2">
                LLM Post-Processing
              </h3>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                Domain lexicon correction, entity recognition, smart capitalization, and
                timestamp alignment.
              </p>
            </div>
            <div className="mt-6 pt-3 border-t border-white/10 font-mono text-[11px] text-[#94A3B8]">
              End-to-End: ~124ms
            </div>
          </div>
        </section>

        {/* Code & Integration Section */}
        <section className="glass-panel rounded-2xl p-8 border border-white/10 mb-16">
          <div className="flex flex-col lg:flex-row gap-8 items-center">
            <div className="lg:w-1/2 space-y-4">
              <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                Ultra-Low Latency Streaming Protocol
              </h2>
              <p className="text-sm text-[#94A3B8] leading-relaxed">
                Stream bi-directional PCM audio directly via secure WebSockets or gRPC
                endpoints. Receive partial and finalized transcript tokens with word-level
                timecodes and acoustic confidence scores.
              </p>
              <div className="pt-2 flex gap-3">
                <button
                  onClick={onStartRecording}
                  className="bg-[#0066FF] text-white px-5 py-2.5 rounded font-mono text-xs uppercase tracking-wider font-semibold hover:bg-[#1a75ff] transition-all cursor-pointer shadow-[0_0_15px_rgba(0,102,255,0.4)]"
                >
                  Test Stream in Browser
                </button>
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="bg-transparent border border-white/20 text-white px-5 py-2.5 rounded font-mono text-xs uppercase tracking-wider hover:bg-white/5 transition-all cursor-pointer"
                >
                  Open Dashboard
                </button>
              </div>
            </div>

            <div className="lg:w-1/2 w-full">
              <div className="bg-[#050505] p-5 rounded-xl border border-white/10 font-mono text-xs text-[#94A3B8] leading-relaxed shadow-inner">
                <div className="text-emerald-400">// Initialize WebSocket stream</div>
                <div className="text-white">
                  import &#123; VoxStream &#125; from '@vox-ai/sdk';
                </div>
                <br />
                <div>
                  const stream = new VoxStream(&#123;
                  <br />
                  &nbsp;&nbsp;model: <span className="text-[#0066FF]">'nova-2'</span>,
                  <br />
                  &nbsp;&nbsp;diarize: <span className="text-[#0066FF]">true</span>,
                  <br />
                  &nbsp;&nbsp;language: <span className="text-[#0066FF]">'en-US'</span>
                  <br />
                  &#125;);
                </div>
                <br />
                <div>
                  stream.on(<span className="text-amber-300">'transcript'</span>, (data)
                  =&gt; &#123;
                  <br />
                  &nbsp;&nbsp;console.log(data.speaker, data.timecode, data.text);
                  <br />
                  &#125;);
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
