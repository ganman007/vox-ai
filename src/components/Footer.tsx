import React from 'react';
import { ScreenType } from '../types';

interface FooterProps {
  onNavigate?: (screen: ScreenType) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="w-full py-16 bg-[#050505] border-t border-white/10 mt-auto">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 max-w-7xl mx-auto px-6">
        <div className="md:col-span-1 flex flex-col gap-3">
          <span className="font-display text-2xl font-bold tracking-tight text-[#e1e2ee]">
            VOX.AI
          </span>
          <p className="text-xs text-[#94A3B8] opacity-80 leading-relaxed font-mono">
            © 2024 VOX.AI Institutional Systems. All rights reserved.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 font-mono text-sm">
          <a
            href="#security"
            onClick={(e) => {
              e.preventDefault();
              alert("VOX.AI is SOC2 Type II and ISO 27001 certified with end-to-end AES-256 encryption.");
            }}
            className="text-[#94A3B8] hover:text-[#0066FF] transition-colors"
          >
            Security & Compliance
          </a>
          <a
            href="#api"
            onClick={(e) => {
              e.preventDefault();
              if (onNavigate) onNavigate('stack');
            }}
            className="text-[#94A3B8] hover:text-[#0066FF] transition-colors"
          >
            API Docs & SDKs
          </a>
        </div>

        <div className="flex flex-col gap-2.5 font-mono text-sm">
          <a
            href="#privacy"
            onClick={(e) => {
              e.preventDefault();
              alert("VOX.AI Privacy: Zero-retention data policies and air-gapped on-premise deployment available.");
            }}
            className="text-[#94A3B8] hover:text-[#0066FF] transition-colors"
          >
            Privacy Policy
          </a>
          <a
            href="#terms"
            onClick={(e) => {
              e.preventDefault();
              alert("VOX.AI Terms of Service: Institutional-grade uptime SLA up to 99.99%.");
            }}
            className="text-[#94A3B8] hover:text-[#0066FF] transition-colors"
          >
            Terms of Service
          </a>
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#94A3B8]">
            SYSTEM STATUS
          </span>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0066FF] animate-pulse"></span>
            <span className="font-mono text-xs text-[#e1e2ee]">All Systems Operational</span>
          </div>
          <span className="font-mono text-[11px] text-[#94A3B8]">
            Global Cluster Latency: 124ms
          </span>
        </div>
      </div>
    </footer>
  );
};
