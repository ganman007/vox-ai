import React, { useState } from 'react';
import { ScreenType } from '../types';

interface NavigationProps {
  currentScreen: ScreenType;
  onNavigate: (screen: ScreenType) => void;
  onStartRecording: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentScreen,
  onNavigate,
  onStartRecording,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 w-full z-50 bg-[#10131c]/85 backdrop-blur-xl border-b border-white/10">
      <div className="flex justify-between items-center h-16 px-6 max-w-7xl mx-auto">
        {/* Brand & Nav */}
        <div className="flex items-center gap-8">
          <button
            onClick={() => onNavigate('home')}
            className="font-bold text-2xl tracking-tighter text-[#e1e2ee] hover:text-white transition-colors cursor-pointer flex items-center gap-2"
          >
            <span className="font-display tracking-tight text-xl md:text-2xl">VOX.AI</span>
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <button
              onClick={() => onNavigate('dashboard')}
              className={`px-3 py-1.5 rounded transition-all duration-200 cursor-pointer ${
                currentScreen === 'dashboard'
                  ? 'text-[#0066FF] font-semibold border-b-2 border-[#0066FF] bg-white/[0.04]'
                  : 'text-[#94A3B8] hover:text-[#e1e2ee] hover:bg-white/[0.04]'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => onNavigate('tts')}
              className={`px-3 py-1.5 rounded transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                currentScreen === 'tts'
                  ? 'text-[#0066FF] font-semibold border-b-2 border-[#0066FF] bg-white/[0.04]'
                  : 'text-[#94A3B8] hover:text-[#e1e2ee] hover:bg-white/[0.04]'
              }`}
            >
              <span>TTS Studio</span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#0066FF]/20 text-[#0066FF] border border-[#0066FF]/30">
                Kokoro-82M
              </span>
            </button>
            <button
              onClick={() => onNavigate('models')}
              className={`px-3 py-1.5 rounded transition-all duration-200 cursor-pointer ${
                currentScreen === 'models'
                  ? 'text-[#0066FF] font-semibold border-b-2 border-[#0066FF] bg-white/[0.04]'
                  : 'text-[#94A3B8] hover:text-[#e1e2ee] hover:bg-white/[0.04]'
              }`}
            >
              Models
            </button>
            <button
              onClick={() => onNavigate('stack')}
              className={`px-3 py-1.5 rounded transition-all duration-200 cursor-pointer ${
                currentScreen === 'stack'
                  ? 'text-[#0066FF] font-semibold border-b-2 border-[#0066FF] bg-white/[0.04]'
                  : 'text-[#94A3B8] hover:text-[#e1e2ee] hover:bg-white/[0.04]'
              }`}
            >
              Stack
            </button>
            <button
              onClick={() => onNavigate('enterprise')}
              className={`px-3 py-1.5 rounded transition-all duration-200 cursor-pointer ${
                currentScreen === 'enterprise'
                  ? 'text-[#0066FF] font-semibold border-b-2 border-[#0066FF] bg-white/[0.04]'
                  : 'text-[#94A3B8] hover:text-[#e1e2ee] hover:bg-white/[0.04]'
              }`}
            >
              Enterprise
            </button>
          </nav>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('models')}
            className="hidden md:flex items-center justify-center p-2 text-[#94A3B8] hover:text-white transition-colors rounded hover:bg-white/[0.05]"
            title="Search Models & Documentation"
          >
            <span className="material-symbols-outlined text-[20px]">search</span>
          </button>

          <button
            onClick={onStartRecording}
            className="bg-[#0066FF] text-white px-4 py-2 rounded text-xs font-semibold uppercase tracking-wider hover:bg-[#1a75ff] transition-all duration-300 shadow-[0_0_20px_rgba(0,102,255,0.35)] hover:shadow-[0_0_25px_rgba(0,102,255,0.6)] active:scale-95 flex items-center gap-2 cursor-pointer"
          >
            <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>
            Start Recording
          </button>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-[#94A3B8] hover:text-white p-2"
          >
            <span className="material-symbols-outlined">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#10131c] px-6 py-4 space-y-2">
          <button
            onClick={() => {
              onNavigate('home');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2 text-sm text-[#94A3B8] hover:text-white"
          >
            Home
          </button>
          <button
            onClick={() => {
              onNavigate('dashboard');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2 text-sm text-[#94A3B8] hover:text-white"
          >
            Dashboard
          </button>
          <button
            onClick={() => {
              onNavigate('tts');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2 text-sm text-[#0066FF] hover:text-white font-semibold flex items-center justify-between"
          >
            <span>Kokoro-82M TTS Studio</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#0066FF]/20 text-[#0066FF]">
              q4/q8/fp32
            </span>
          </button>
          <button
            onClick={() => {
              onNavigate('models');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2 text-sm text-[#94A3B8] hover:text-white"
          >
            Models
          </button>
          <button
            onClick={() => {
              onNavigate('stack');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2 text-sm text-[#94A3B8] hover:text-white"
          >
            Stack
          </button>
          <button
            onClick={() => {
              onNavigate('enterprise');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2 text-sm text-[#94A3B8] hover:text-white"
          >
            Enterprise
          </button>
        </div>
      )}
    </header>
  );
};
