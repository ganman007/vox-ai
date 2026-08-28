import React, { useState } from 'react';
import { AcousticModel, ScreenType } from '../../types';
import { ACOUSTIC_MODELS } from '../../data/mockData';

interface ModelsScreenProps {
  onNavigate: (screen: ScreenType) => void;
  onOpenTestModal: (model: AcousticModel) => void;
}

export const ModelsScreen: React.FC<ModelsScreenProps> = ({
  onOpenTestModal,
}) => {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    'Global Languages',
  ]);
  const [selectedArchitectures, setSelectedArchitectures] = useState<string[]>([]);
  const [categoriesExpanded, setCategoriesExpanded] = useState(true);
  const [architectureExpanded, setArchitectureExpanded] = useState(true);
  const [searchFilter, setSearchFilter] = useState('');

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const toggleArchitecture = (arch: string) => {
    setSelectedArchitectures((prev) =>
      prev.includes(arch) ? prev.filter((a) => a !== arch) : [...prev, arch]
    );
  };

  const filteredModels = ACOUSTIC_MODELS.filter((model) => {
    // Category match
    const matchCategory =
      selectedCategories.length === 0 ||
      selectedCategories.includes(model.category) ||
      model.tags.some((t) => selectedCategories.includes(t));

    // Architecture match
    const matchArch =
      selectedArchitectures.length === 0 ||
      selectedArchitectures.includes(model.architecture);

    // Search query match
    const matchSearch =
      searchFilter === '' ||
      model.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      model.tags.some((t) => t.toLowerCase().includes(searchFilter.toLowerCase())) ||
      model.languageSupport.toLowerCase().includes(searchFilter.toLowerCase());

    return matchCategory && matchArch && matchSearch;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#050505] text-[#e1e2ee] pt-24 pb-16">
      <main className="flex-grow w-full max-w-7xl mx-auto px-6 flex flex-col md:flex-row gap-8">
        {/* Filter Sidebar */}
        <aside className="w-full md:w-64 flex-shrink-0 flex flex-col gap-6">
          <div>
            <h2 className="font-mono text-xs text-[#94A3B8] mb-4 uppercase tracking-wider font-semibold">
              Library Filters
            </h2>

            <div className="space-y-4">
              {/* Category Group */}
              <div className="border-b border-white/10 pb-4">
                <button
                  onClick={() => setCategoriesExpanded(!categoriesExpanded)}
                  className="w-full font-medium text-sm text-[#e1e2ee] mb-3 flex items-center justify-between cursor-pointer group"
                >
                  <span>Categories</span>
                  <span className="material-symbols-outlined text-sm text-[#94A3B8] group-hover:text-[#0066FF] transition-colors">
                    {categoriesExpanded ? 'expand_less' : 'expand_more'}
                  </span>
                </button>

                {categoriesExpanded && (
                  <div className="flex flex-col gap-2.5 font-mono text-xs">
                    {[
                      'Text-to-Speech (TTS)',
                      'Industry-Specific',
                      'Global Languages',
                      'Ultra-Fast',
                      'Broadcast',
                      'IoT',
                    ].map((cat) => (
                      <label
                        key={cat}
                        className="flex items-center gap-3 cursor-pointer group"
                      >
                        <input
                          type="checkbox"
                          checked={selectedCategories.includes(cat)}
                          onChange={() => toggleCategory(cat)}
                          className="accent-[#0066FF] w-4 h-4 rounded-sm bg-[#1d1f28] border-white/20"
                        />
                        <span
                          className={`transition-colors ${
                            selectedCategories.includes(cat)
                              ? 'text-white font-medium'
                              : 'text-[#94A3B8] group-hover:text-white'
                          }`}
                        >
                          {cat}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Architecture Group */}
              <div className="border-b border-white/10 pb-4">
                <button
                  onClick={() => setArchitectureExpanded(!architectureExpanded)}
                  className="w-full font-medium text-sm text-[#e1e2ee] mb-3 flex items-center justify-between cursor-pointer group"
                >
                  <span>Architecture</span>
                  <span className="material-symbols-outlined text-sm text-[#94A3B8] group-hover:text-[#0066FF] transition-colors">
                    {architectureExpanded ? 'expand_less' : 'expand_more'}
                  </span>
                </button>

                {architectureExpanded && (
                  <div className="flex flex-col gap-2.5 font-mono text-xs">
                    {['Kokoro Diffusion / StyleTTS', 'Conformer', 'Transformer', 'Hybrid RNN-T'].map((arch) => (
                      <label
                        key={arch}
                        className="flex items-center gap-3 cursor-pointer group"
                      >
                        <input
                          type="checkbox"
                          checked={selectedArchitectures.includes(arch)}
                          onChange={() => toggleArchitecture(arch)}
                          className="accent-[#0066FF] w-4 h-4 rounded-sm bg-[#1d1f28] border-white/20"
                        />
                        <span
                          className={`transition-colors ${
                            selectedArchitectures.includes(arch)
                              ? 'text-white font-medium'
                              : 'text-[#94A3B8] group-hover:text-white'
                          }`}
                        >
                          {arch}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Filter Reset */}
          {(selectedCategories.length > 0 || selectedArchitectures.length > 0) && (
            <button
              onClick={() => {
                setSelectedCategories([]);
                setSelectedArchitectures([]);
                setSearchFilter('');
              }}
              className="text-left font-mono text-xs text-[#0066FF] hover:underline"
            >
              Clear all filters ({selectedCategories.length + selectedArchitectures.length})
            </button>
          )}

          {/* Decorative SYS_READY_0x9A Box */}
          <div className="mt-auto h-32 rounded-xl bg-gradient-to-t from-[#191b24] to-transparent border border-white/10 opacity-60 flex items-end p-4 pointer-events-none">
            <span className="font-mono text-xs text-[#94A3B8]">SYS_READY_0x9A</span>
          </div>
        </aside>

        {/* Grid Content */}
        <section className="flex-grow flex flex-col gap-6">
          {/* Header */}
          <header className="flex flex-col md:flex-row justify-between md:items-end border-b border-white/10 pb-5 gap-4">
            <div>
              <h1 className="font-display text-4xl md:text-5xl font-bold text-[#e1e2ee] mb-2 tracking-tight">
                Acoustic Models
              </h1>
              <p className="text-sm text-[#94A3B8] max-w-xl leading-relaxed">
                Deploy high-precision, low-latency models tailored for complex
                transcription environments.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Filter models..."
                className="bg-[#10131c] border border-white/10 rounded px-3 py-1 text-xs font-mono text-white outline-none focus:border-[#0066FF]"
              />

              <div className="hidden lg:flex items-center gap-2 font-mono text-xs text-[#94A3B8] bg-[#1d1f28] px-3 py-1.5 rounded border border-white/10">
                <span className="w-2 h-2 rounded-full bg-[#0066FF] animate-pulse"></span>
                System Online
              </div>
            </div>
          </header>

          {/* Grid Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 pt-2">
            {filteredModels.length === 0 ? (
              <div className="col-span-full py-16 text-center text-[#94A3B8] font-mono text-sm glass-panel rounded-xl">
                No models found matching selected criteria. Try resetting filters.
              </div>
            ) : (
              filteredModels.map((model) => (
                <article
                  key={model.id}
                  className="glass-panel border border-white/10 rounded-xl p-6 flex flex-col relative overflow-hidden group hover:border-white/20 transition-all duration-300 shadow-lg"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#0066FF]/5 rounded-full blur-2xl -mr-16 -mt-16 group-hover:bg-[#0066FF]/10 transition-colors pointer-events-none"></div>

                  <div className="flex justify-between items-start mb-6 relative z-10">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded bg-[#1d1f28] flex items-center justify-center border border-white/10">
                        <span className="material-symbols-outlined text-[#0066FF]">
                          {model.icon}
                        </span>
                      </div>
                      <h3 className="font-display font-semibold text-xl text-[#e1e2ee]">
                        {model.name}
                      </h3>
                    </div>

                    <span className="font-mono text-xs text-[#0066FF] bg-[#0066FF]/10 px-2 py-0.5 rounded border border-[#0066FF]/20">
                      {model.version}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-6 font-mono text-xs">
                    <div className="flex flex-col">
                      <span className="text-[#94A3B8] mb-1">Accuracy (WER)</span>
                      <span className="text-white font-semibold text-sm">
                        {model.accuracyWER}
                      </span>
                    </div>

                    <div className="flex flex-col">
                      <span className="text-[#94A3B8] mb-1">Latency</span>
                      <span
                        className={`font-semibold text-sm ${
                          model.latency.includes('<')
                            ? 'text-[#0066FF]'
                            : 'text-white'
                        }`}
                      >
                        {model.latency}
                      </span>
                    </div>

                    <div className="flex flex-col col-span-2">
                      <span className="text-[#94A3B8] mb-1">Language Support</span>
                      <span className="text-[#e1e2ee] truncate font-medium">
                        {model.languageSupport}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-8">
                    {model.tags.map((t, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-[#1d1f28] border border-white/10 rounded font-mono text-[10px] text-[#94A3B8]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <button
                    onClick={() => onOpenTestModal(model)}
                    className="mt-auto w-full py-3 bg-transparent border border-white/10 rounded text-white font-mono text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:border-[#0066FF] hover:text-[#0066FF] hover:bg-[#0066FF]/5 transition-all duration-300 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-sm">play_arrow</span>
                    Test Model
                  </button>
                </article>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
