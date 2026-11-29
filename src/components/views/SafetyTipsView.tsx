import React, { useMemo, useState } from 'react';
import { Bookmark, Search } from 'lucide-react';
import { SAFETY_TIPS_DATA } from '../../data/emergencyData';
import { SafetyTipCategory } from '../../types/shesafe';

interface SafetyTipsViewProps {
  savedTipIds: string[];
  onToggleSaveTip: (tipId: string) => void;
}

const CATEGORIES: SafetyTipCategory[] = [
  SafetyTipCategory.ALL,
  SafetyTipCategory.PERSONAL,
  SafetyTipCategory.TRAVEL,
  SafetyTipCategory.ONLINE,
  SafetyTipCategory.PUBLIC_TRANSPORT,
  SafetyTipCategory.PREPAREDNESS,
];

export const SafetyTipsView: React.FC<SafetyTipsViewProps> = ({
  savedTipIds,
  onToggleSaveTip,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<SafetyTipCategory>(SafetyTipCategory.ALL);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const filteredTips = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SAFETY_TIPS_DATA.filter((tip) => {
      if (selectedCategory !== SafetyTipCategory.ALL && tip.category !== selectedCategory) {
        return false;
      }
      if (showSavedOnly && !savedTipIds.includes(tip.id)) {
        return false;
      }
      if (q) {
        return (
          tip.title.toLowerCase().includes(q) ||
          tip.summary.toLowerCase().includes(q) ||
          tip.actionStep.toLowerCase().includes(q) ||
          tip.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedCategory, searchQuery, showSavedOnly, savedTipIds]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
          Safety Tips & Preparedness
        </h1>
        <p className="text-sm text-slate-300 max-w-2xl">
          Practical, quick-to-scan advice across personal, travel, digital, and public transit situations.
        </p>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-[#0F1C36]/80 backdrop-blur-md rounded-2xl border border-slate-400/15 shadow-sm p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              maxLength={80}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tips (e.g., cab, 1930, metro, power bank)"
              className="w-full min-h-[42px] pl-10 pr-3.5 py-2 rounded-xl bg-[#091224] border border-slate-400/20 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowSavedOnly((s) => !s)}
            className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors ${
              showSavedOnly
                ? 'bg-teal-600/90 text-white border-teal-400/50'
                : 'bg-[#091224] text-slate-200 border-slate-400/20 hover:bg-[#132240]'
            }`}
          >
            <Bookmark className="w-4 h-4" aria-hidden="true" />
            <span>Saved ({savedTipIds.length})</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-teal-500/20 text-teal-200 border border-teal-400/35'
                    : 'bg-[#091224]/80 text-slate-300 border border-slate-400/15 hover:bg-[#132240] hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tips Grid */}
      {filteredTips.length === 0 ? (
        <div className="bg-[#0F1C36]/80 backdrop-blur-md rounded-2xl border border-slate-400/15 p-8 text-center space-y-2">
          <p className="font-display text-base font-bold text-white">No matching safety tips</p>
          <p className="text-xs text-slate-400">
            Try clearing your search filter or switching back to All categories.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTips.map((tip) => {
            const isSaved = savedTipIds.includes(tip.id);
            return (
              <article
                key={tip.id}
                className="bg-[#0F1C36]/75 hover:bg-[#132342]/90 backdrop-blur-md rounded-2xl border border-slate-400/15 hover:border-violet-300/30 shadow-[0_12px_30px_-15px_rgba(2,8,23,0.65)] p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-violet-200">{tip.category}</span>
                    <button
                      type="button"
                      onClick={() => onToggleSaveTip(tip.id)}
                      className={`min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                        isSaved
                          ? 'bg-teal-400/15 text-teal-300 border border-teal-400/30'
                          : 'text-slate-400 hover:bg-white/10 hover:text-white'
                      }`}
                      aria-label={isSaved ? 'Remove bookmark' : 'Bookmark tip'}
                    >
                      <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <h2 className="font-display text-base font-bold text-white leading-snug">
                    {tip.title}
                  </h2>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {tip.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-400/12">
                  <p className="text-xs text-slate-200 leading-relaxed">
                    <span className="font-semibold text-teal-300">Action: </span>
                    {tip.actionStep}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
