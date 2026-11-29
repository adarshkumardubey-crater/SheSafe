import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { AppRoute } from '../types/shesafe';
import { SheSafeLogo } from './SheSafeLogo';

interface TopNavProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onTriggerSos: () => void;
}

const NAV_ITEMS: Array<{ route: AppRoute; label: string }> = [
  { route: AppRoute.HOME, label: 'Dashboard' },
  { route: AppRoute.SAFETY_CIRCLE, label: 'Safety Circle' },
  { route: AppRoute.SAFE_JOURNEY, label: 'Safe Journey' },
  { route: AppRoute.NEARBY_PLACES, label: 'Safe Places' },
  { route: AppRoute.EMERGENCY_NUMBERS, label: 'Helplines' },
];

export const TopNav: React.FC<TopNavProps> = ({ currentRoute, onNavigate, onTriggerSos }) => {
  return (
    <header className="relative md:sticky md:top-0 z-30 bg-[#081024]/82 backdrop-blur-xl border-b border-slate-400/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigate(AppRoute.HOME)}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 rounded-lg py-1 pr-2 hover:opacity-90 transition-opacity cursor-pointer"
          aria-label="SheSafe Home"
        >
          <SheSafeLogo size={32} />
          <span className="font-display text-xl font-bold tracking-tight text-white">
            SheSafe
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
                  isActive
                    ? 'text-teal-300 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute left-0 right-0 -bottom-[1px] h-0.5 bg-gradient-to-r from-teal-400 to-violet-300 rounded-full"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onTriggerSos}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 active:scale-[0.97] text-white text-sm font-semibold flex items-center gap-2 shadow-lg shadow-red-950/50 ring-1 ring-red-400/35 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>SOS Alert</span>
          </button>
        </div>
      </div>
    </header>
  );
};
