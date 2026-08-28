import React, { useState } from 'react';
import { ScreenType } from '../../types';

interface EnterpriseScreenProps {
  onNavigate: (screen: ScreenType) => void;
  onOpenContactSales: () => void;
}

export const EnterpriseScreen: React.FC<EnterpriseScreenProps> = ({
  onNavigate,
  onOpenContactSales,
}) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');

  return (
    <div className="min-h-screen flex flex-col bg-[#050505] text-[#e1e2ee] pt-28 pb-20">
      <main className="flex-grow max-w-7xl mx-auto px-6 w-full">
        {/* Hero Section */}
        <section className="text-center mb-16 relative">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#0066FF]/10 via-[#050505] to-[#050505]"></div>
          
          <h1 className="font-display text-4xl md:text-6xl font-bold text-[#e1e2ee] mb-4 tracking-tight">
            Institutional Grade Intelligence
          </h1>
          <p className="text-base md:text-lg text-[#94A3B8] max-w-2xl mx-auto leading-relaxed">
            Predictable pricing for high-performance speech-to-text models. Scale your
            infrastructure with confidence.
          </p>

          {/* Billing toggle */}
          <div className="mt-8 inline-flex items-center gap-3 p-1 rounded-full bg-[#10131c] border border-white/10 font-mono text-xs">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-4 py-1.5 rounded-full transition-all cursor-pointer ${
                billingCycle === 'monthly'
                  ? 'bg-[#0066FF] text-white shadow-sm'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              Monthly Billing
            </button>
            <button
              onClick={() => setBillingCycle('annual')}
              className={`px-4 py-1.5 rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${
                billingCycle === 'annual'
                  ? 'bg-[#0066FF] text-white shadow-sm'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              Annual Billing
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded">
                -20%
              </span>
            </button>
          </div>
        </section>

        {/* Pricing Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-24 items-stretch">
          {/* Personal */}
          <div className="bg-[#0b0e16]/60 backdrop-blur-[12px] border border-white/10 rounded-xl p-8 flex flex-col h-full hover:border-white/20 transition-all duration-300 shadow-lg">
            <h3 className="font-display text-2xl font-semibold text-[#e1e2ee] mb-2">
              Personal
            </h3>
            <p className="text-sm text-[#94A3B8] mb-6">For developers and small projects.</p>

            <div className="mb-8">
              <span className="font-display text-4xl font-bold text-white">$0</span>
              <span className="text-sm text-[#94A3B8] font-mono">/mo</span>
            </div>

            <div className="flex-grow space-y-4 font-sans text-sm">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[#94A3B8] text-[20px]">
                  check
                </span>
                <span className="text-[#c2c6d8]">Standard transcription</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[#94A3B8] text-[20px]">
                  check
                </span>
                <span className="text-[#c2c6d8]">Community support</span>
              </div>
              <div className="flex items-center gap-3 text-white/30">
                <span className="material-symbols-outlined text-[20px]">close</span>
                <span className="line-through">Dedicated GPU clusters</span>
              </div>
            </div>

            <button
              onClick={() => onNavigate('dashboard')}
              className="w-full py-3 px-4 rounded border border-white/10 text-white hover:bg-white/5 transition-colors font-mono text-xs font-semibold uppercase tracking-wider mt-8 cursor-pointer"
            >
              Get Started
            </button>
          </div>

          {/* Pro */}
          <div className="bg-[#191b24]/70 backdrop-blur-[12px] border border-white/10 rounded-xl p-8 flex flex-col h-full hover:border-white/30 transition-all duration-300 shadow-xl relative">
            <h3 className="font-display text-2xl font-semibold text-[#e1e2ee] mb-2">
              Pro
            </h3>
            <p className="text-sm text-[#94A3B8] mb-6">
              For professional teams and scaleups.
            </p>

            <div className="mb-8">
              <span className="font-display text-4xl font-bold text-white">
                {billingCycle === 'annual' ? '$39' : '$49'}
              </span>
              <span className="text-sm text-[#94A3B8] font-mono">/mo</span>
            </div>

            <div className="flex-grow space-y-4 font-sans text-sm">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[#0066FF] text-[20px]">
                  check_circle
                </span>
                <span className="text-[#c2c6d8]">Unlimited transcription</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[#0066FF] text-[20px]">
                  api
                </span>
                <span className="text-[#c2c6d8]">Full API access</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[#94A3B8] text-[20px]">
                  check
                </span>
                <span className="text-[#c2c6d8]">Email support (48h)</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[#0066FF] text-[20px]">
                  speed
                </span>
                <span className="text-[#c2c6d8]">Sub-300ms stream latency</span>
              </div>
            </div>

            <button
              onClick={() => onNavigate('dashboard')}
              className="w-full py-3 px-4 rounded border border-[#0066FF]/50 text-[#0066FF] hover:bg-[#0066FF]/10 transition-colors font-mono text-xs font-semibold uppercase tracking-wider mt-8 cursor-pointer"
            >
              Start Free Trial
            </button>
          </div>

          {/* Enterprise (Emphasized) */}
          <div className="bg-[#32343e]/20 backdrop-blur-[20px] border border-[#0066FF]/60 rounded-xl p-8 flex flex-col h-full relative shadow-[0_0_40px_rgba(0,102,255,0.2)] z-10 overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-[#0066FF] shadow-[0_0_20px_rgba(0,102,255,0.8)]"></div>
            
            <div className="absolute top-0 right-0 p-4">
              <span className="bg-[#0066FF]/15 text-[#0066FF] font-mono font-bold px-3 py-1 rounded-full border border-[#0066FF]/30 text-[10px] uppercase tracking-wider">
                PREMIUM
              </span>
            </div>

            <h3 className="font-display text-2xl font-semibold text-[#0066FF] mb-2">
              Enterprise
            </h3>
            <p className="text-sm text-[#94A3B8] mb-6">
              Institutional grade infrastructure.
            </p>

            <div className="mb-8">
              <span className="font-display text-4xl font-bold text-white">
                Custom
              </span>
            </div>

            <div className="flex-grow space-y-4 font-sans text-sm">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[#0066FF] text-[20px]">
                  memory
                </span>
                <span className="text-white font-medium">Dedicated Infrastructure</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[#0066FF] text-[20px]">
                  extension
                </span>
                <span className="text-white font-medium">Custom LLM Integration</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[#0066FF] text-[20px]">
                  security
                </span>
                <span className="text-[#c2c6d8]">SOC-2 &amp; HIPAA Compliance</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[#0066FF] text-[20px]">
                  support_agent
                </span>
                <span className="text-[#c2c6d8]">24/7 Dedicated Support &amp; SLA</span>
              </div>
            </div>

            <button
              onClick={onOpenContactSales}
              className="w-full py-3.5 px-4 rounded bg-[#0066FF] text-white hover:bg-[#1a75ff] hover:shadow-[0_0_25px_rgba(0,102,255,0.6)] transition-all font-mono text-xs font-semibold uppercase tracking-wider mt-8 cursor-pointer active:scale-95"
            >
              Contact Sales
            </button>
          </div>
        </section>

        {/* Feature Comparison Table */}
        <section className="mb-20 overflow-x-auto">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-[#e1e2ee] mb-8">
            Feature Comparison
          </h2>

          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="font-mono text-xs uppercase tracking-wider">
                <th className="border-b border-white/10 pb-4 text-[#94A3B8] w-1/3">
                  Feature
                </th>
                <th className="border-b border-white/10 pb-4 text-[#94A3B8] w-1/5">
                  Personal
                </th>
                <th className="border-b border-white/10 pb-4 text-[#94A3B8] w-1/5">
                  Pro
                </th>
                <th className="border-b border-white/10 pb-4 text-[#0066FF] w-4/15">
                  Enterprise
                </th>
              </tr>
            </thead>

            <tbody className="text-sm text-[#c2c6d8] font-sans">
              <tr className="hover:bg-white/[0.02] transition-colors border-b border-white/5">
                <td className="py-4 font-medium text-white">Transcription Volume</td>
                <td className="py-4 text-[#94A3B8]">10 Hours/mo</td>
                <td className="py-4">Unlimited</td>
                <td className="py-4 text-[#0066FF] font-semibold">Unlimited</td>
              </tr>

              <tr className="hover:bg-white/[0.02] transition-colors border-b border-white/5">
                <td className="py-4 font-medium text-white">API Access</td>
                <td className="py-4 text-[#94A3B8]">
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </td>
                <td className="py-4">
                  <span className="material-symbols-outlined text-[16px] text-emerald-400">
                    check
                  </span>
                </td>
                <td className="py-4 text-[#0066FF]">
                  <span className="material-symbols-outlined text-[16px] text-[#0066FF]">
                    check
                  </span>
                </td>
              </tr>

              <tr className="hover:bg-white/[0.02] transition-colors border-b border-white/5">
                <td className="py-4 font-medium text-white">SOC-2 Compliance</td>
                <td className="py-4 text-[#94A3B8]">
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </td>
                <td className="py-4 text-[#94A3B8]">
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </td>
                <td className="py-4 text-[#0066FF]">
                  <span className="material-symbols-outlined text-[16px] text-[#0066FF]">
                    check
                  </span>
                </td>
              </tr>

              <tr className="hover:bg-white/[0.02] transition-colors border-b border-white/5">
                <td className="py-4 font-medium text-white">Support SLA</td>
                <td className="py-4 text-[#94A3B8]">Community</td>
                <td className="py-4">Email (48h)</td>
                <td className="py-4 text-[#0066FF] font-medium">24/7 Dedicated</td>
              </tr>

              <tr className="hover:bg-white/[0.02] transition-colors border-b border-white/5">
                <td className="py-4 font-medium text-white">Air-gapped On-premise</td>
                <td className="py-4 text-[#94A3B8]">
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </td>
                <td className="py-4 text-[#94A3B8]">
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </td>
                <td className="py-4 text-[#0066FF] font-medium">Available</td>
              </tr>

              <tr className="hover:bg-white/[0.02] transition-colors border-b border-white/5">
                <td className="py-4 font-medium text-white">Custom Domain Fine-tuning</td>
                <td className="py-4 text-[#94A3B8]">
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </td>
                <td className="py-4 text-[#94A3B8]">Add-on</td>
                <td className="py-4 text-[#0066FF] font-medium">Included</td>
              </tr>
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
};
