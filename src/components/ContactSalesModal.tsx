import React, { useState } from 'react';

interface ContactSalesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ContactSalesModal: React.FC<ContactSalesModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    workEmail: '',
    company: '',
    volumeHours: '10,000+ hours/mo',
    deployment: 'Dedicated Cloud (GCP/AWS)',
    notes: '',
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="bg-[#10131c] border border-white/10 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl relative flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-[#191b24]/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#0066FF]/15 border border-[#0066FF]/30 flex items-center justify-center">
              <span className="material-symbols-outlined text-[#0066FF]">
                corporate_fare
              </span>
            </div>
            <div>
              <h3 className="font-display font-semibold text-lg text-white">
                VOX.AI Enterprise
              </h3>
              <p className="text-xs text-[#94A3B8]">
                Custom clusters, dedicated VPCs & SOC-2 compliance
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

        {submitted ? (
          <div className="p-12 text-center flex flex-col items-center justify-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <span className="material-symbols-outlined text-3xl">check_circle</span>
            </div>
            <h4 className="font-display text-xl font-bold text-white">
              Inquiry Dispatched
            </h4>
            <p className="text-sm text-[#94A3B8] max-w-xs">
              An institutional solutions architect will contact you within 2 business hours.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm font-sans">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#94A3B8] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Sarah Chen"
                className="w-full bg-[#050505] border border-white/10 rounded-lg px-3.5 py-2.5 text-white outline-none focus:border-[#0066FF] transition-colors"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#94A3B8] mb-1.5">
                  Work Email
                </label>
                <input
                  type="email"
                  required
                  value={formData.workEmail}
                  onChange={(e) =>
                    setFormData({ ...formData, workEmail: e.target.value })
                  }
                  placeholder="s.chen@firm.com"
                  className="w-full bg-[#050505] border border-white/10 rounded-lg px-3.5 py-2.5 text-white outline-none focus:border-[#0066FF] transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#94A3B8] mb-1.5">
                  Company
                </label>
                <input
                  type="text"
                  required
                  value={formData.company}
                  onChange={(e) =>
                    setFormData({ ...formData, company: e.target.value })
                  }
                  placeholder="Apex Global"
                  className="w-full bg-[#050505] border border-white/10 rounded-lg px-3.5 py-2.5 text-white outline-none focus:border-[#0066FF] transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#94A3B8] mb-1.5">
                  Monthly Volume
                </label>
                <select
                  value={formData.volumeHours}
                  onChange={(e) =>
                    setFormData({ ...formData, volumeHours: e.target.value })
                  }
                  className="w-full bg-[#050505] border border-white/10 rounded-lg px-3 py-2.5 text-white outline-none focus:border-[#0066FF] text-xs font-mono"
                >
                  <option>1,000 - 5,000 hrs/mo</option>
                  <option>5,000 - 20,000 hrs/mo</option>
                  <option>20,000+ hrs/mo</option>
                  <option>Unlimited Real-time Streams</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#94A3B8] mb-1.5">
                  Deployment Target
                </label>
                <select
                  value={formData.deployment}
                  onChange={(e) =>
                    setFormData({ ...formData, deployment: e.target.value })
                  }
                  className="w-full bg-[#050505] border border-white/10 rounded-lg px-3 py-2.5 text-white outline-none focus:border-[#0066FF] text-xs font-mono"
                >
                  <option>Dedicated Cloud (GCP/AWS)</option>
                  <option>Air-Gapped On-Premise</option>
                  <option>Hybrid Multi-Region</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#94A3B8] mb-1.5">
                Technical Requirements (Optional)
              </label>
              <textarea
                rows={2}
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
                placeholder="Custom domain vocabulary, fine-tuned acoustic models, or custom LLM integration..."
                className="w-full bg-[#050505] border border-white/10 rounded-lg px-3.5 py-2.5 text-white outline-none focus:border-[#0066FF] text-xs font-mono"
              />
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-mono text-[#94A3B8] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#0066FF] hover:bg-[#1a75ff] text-white px-6 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider shadow-[0_0_15px_rgba(0,102,255,0.4)] transition-all cursor-pointer"
              >
                Request Enterprise Quote
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
