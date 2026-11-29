import React, { useCallback, useRef, useState } from 'react';
import {
  Compass,
  Home,
  Menu,
  PhoneCall,
  PhoneIncoming,
  Route,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useModalAccessibility } from '../hooks/useModalAccessibility';
import { AppRoute } from '../types/shesafe';

interface MobileBottomNavProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ currentRoute, onNavigate }) => {
  const [moreOpen, setMoreOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeDrawerRef = useRef<HTMLButtonElement>(null);

  const handleCloseMore = useCallback(() => {
    setMoreOpen(false);
  }, []);

  useModalAccessibility(moreOpen, handleCloseMore, drawerRef, closeDrawerRef);

  const primaryTabs = [
    { route: AppRoute.HOME, label: 'Home', Icon: Home },
    { route: AppRoute.SAFETY_CIRCLE, label: 'Circle', Icon: Users },
    { route: AppRoute.SAFE_JOURNEY, label: 'Journey', Icon: Route },
    { route: AppRoute.NEARBY_PLACES, label: 'Places', Icon: Compass },
  ];

  const secondaryRoutes = [
    {
      route: AppRoute.FAKE_CALL,
      label: 'Fake Call',
      subtitle: 'Schedule a simulated incoming call',
      Icon: PhoneIncoming,
    },
    {
      route: AppRoute.EMERGENCY_NUMBERS,
      label: 'Emergency Numbers',
      subtitle: '112, 181, 102, 101, 1930, 1098',
      Icon: PhoneCall,
    },
    {
      route: AppRoute.SAFETY_TIPS,
      label: 'Safety Tips',
      subtitle: 'Personal, travel & online guidance',
      Icon: ShieldCheck,
    },
    {
      route: AppRoute.SETTINGS,
      label: 'Settings',
      subtitle: 'Contacts, permissions & privacy',
      Icon: Settings,
    },
  ];

  const isSecondaryActive = secondaryRoutes.some((r) => r.route === currentRoute);

  return (
    <>
      {moreOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-[#040916]/75 backdrop-blur-sm flex items-end"
          onClick={handleCloseMore}
          role="dialog"
          aria-modal="true"
          aria-label="More safety modules"
        >
          <div
            ref={drawerRef}
            tabIndex={-1}
            className="w-full bg-[#0E1932]/96 backdrop-blur-xl rounded-t-3xl p-5 pb-8 shadow-2xl border-t border-slate-400/20 focus:outline-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-slate-500/50 rounded-full mx-auto mb-4" aria-hidden="true" />
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-white">More Tools & Settings</h2>
              <button
                ref={closeDrawerRef}
                type="button"
                onClick={handleCloseMore}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="divide-y divide-slate-400/12">
              {secondaryRoutes.map(({ route, label, subtitle, Icon }) => {
                const active = currentRoute === route;
                return (
                  <button
                    key={route}
                    type="button"
                    onClick={() => {
                      onNavigate(route);
                      setMoreOpen(false);
                    }}
                    className={`w-full min-h-[58px] py-3 px-2.5 flex items-center gap-3.5 text-left rounded-xl transition-colors ${
                      active ? 'bg-teal-400/12' : 'hover:bg-white/5'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                        active
                          ? 'bg-teal-400/20 border-teal-400/35 text-teal-200'
                          : 'bg-violet-400/15 border-violet-300/20 text-violet-200'
                      }`}
                    >
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-white">{label}</p>
                      <p className="text-xs text-slate-400 truncate">{subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#081024]/92 backdrop-blur-xl border-t border-slate-400/15"
        aria-label="Mobile Navigation"
      >
        <div className="grid grid-cols-5 h-14 items-center">
          {primaryTabs.map(({ route, label, Icon }) => {
            const active = currentRoute === route;
            return (
              <button
                key={route}
                type="button"
                onClick={() => {
                  onNavigate(route);
                  setMoreOpen(false);
                }}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active ? 'text-teal-300' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} aria-hidden="true" />
                <span className="text-[11px] font-medium whitespace-nowrap">{label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              moreOpen || isSecondaryActive ? 'text-teal-300' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Menu className="w-5 h-5" strokeWidth={moreOpen || isSecondaryActive ? 2.4 : 1.9} aria-hidden="true" />
            <span className="text-[11px] font-medium whitespace-nowrap">More</span>
          </button>
        </div>
      </nav>
    </>
  );
};
