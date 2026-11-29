import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Compass, Route, ShieldCheck } from 'lucide-react';
import { SheSafeLogo } from './SheSafeLogo';

interface WelcomeScreenProps {
  onContinue: () => void;
}

const HIGHLIGHTS = [
  {
    title: 'SOS & Helpline Handoff',
    description:
      'Prepare a location-ready alert for your trusted contact and reach 112 or 181 with explicit confirmation.',
    Icon: ShieldCheck,
    iconStyle: 'text-teal-300 bg-teal-400/12 border-teal-400/20',
  },
  {
    title: 'Safe Journey & Nearby Places',
    description:
      'Set arrival check-in timers and locate nearby police stations, hospitals, and women help centres.',
    Icon: Route,
    iconStyle: 'text-violet-200 bg-violet-400/12 border-violet-300/20',
  },
  {
    title: 'Private & Device-First',
    description:
      'Your emergency contact, journey timer, and preferences stay locally on your device under your control.',
    Icon: Compass,
    iconStyle: 'text-teal-300 bg-teal-400/12 border-teal-400/20',
  },
];

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onContinue }) => {
  return (
    <div className="relative z-10 min-h-[100dvh] flex flex-col justify-between px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Subtle top editorial mark */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-5xl w-full mx-auto flex items-center justify-between text-xs text-slate-400"
      >
        <span className="font-display font-semibold tracking-wide text-slate-200">
          SheSafe
        </span>
        <span>Personal Safety Companion · India</span>
      </motion.div>

      {/* Main centered welcome hero */}
      <section
        aria-labelledby="welcome-tagline"
        className="max-w-4xl w-full mx-auto my-auto py-8 sm:py-12 flex flex-col items-center text-center"
      >
        {/* Prominent animated logo emblem */}
        <motion.div
          initial={{ opacity: 0, scale: 0.86, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="relative mb-7 sm:mb-8 flex items-center justify-center"
        >
          <div
            aria-hidden="true"
            className="ambient-orb absolute w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-teal-400/18 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="absolute w-32 h-32 sm:w-36 sm:h-36 rounded-full border border-violet-300/15"
          />
          <div
            aria-hidden="true"
            className="absolute w-26 h-26 sm:w-28 sm:h-28 rounded-full border border-teal-300/20"
          />
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-br from-[#112246] via-[#0F1E3D] to-[#113148] border border-teal-300/30 shadow-[0_22px_50px_-14px_rgba(45,212,191,0.35)] flex items-center justify-center">
            <SheSafeLogo size={56} className="sm:w-16 sm:h-16 drop-shadow-[0_6px_16px_rgba(45,212,191,0.28)]" />
          </div>
        </motion.div>

        {/* Brand name + Tagline */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-3 sm:space-y-4"
        >
          <p className="text-xs sm:text-sm font-semibold tracking-wider text-teal-300">
            SheSafe · Women’s Personal Safety Companion
          </p>

          <h1
            id="welcome-tagline"
            className="font-display text-3xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight text-white leading-[1.12] text-balance"
          >
            Your Safety. Your Strength.{' '}
            <span className="bg-gradient-to-r from-teal-300 via-teal-200 to-violet-200 bg-clip-text text-transparent">
              Your Freedom.
            </span>
          </h1>
        </motion.div>

        {/* Short introduction */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="mt-5 sm:mt-6 text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed max-w-2xl"
        >
          SheSafe is a calm, dependable personal safety companion built for women. Prepare rapid SOS location alerts, connect with your trusted Safety Circle, track Safe Journey check-ins, and access verified Indian emergency helplines from one clear, private space.
        </motion.p>

        {/* Primary Continue CTA */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.26, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 sm:mt-9 w-full sm:w-auto"
        >
          <button
            type="button"
            onClick={onContinue}
            className="group w-full sm:w-auto min-h-[54px] px-9 py-3.5 rounded-2xl bg-gradient-to-r from-teal-400 to-teal-300 hover:from-teal-300 hover:to-teal-200 active:scale-[0.98] text-[#061224] font-display text-base font-bold inline-flex items-center justify-center gap-3 shadow-[0_18px_40px_-12px_rgba(45,212,191,0.5)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer whitespace-nowrap"
          >
            <span>Continue</span>
            <ArrowRight
              className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>
        </motion.div>

        {/* Restraint capability overview */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 sm:mt-12 w-full bg-[#0F1C36]/65 backdrop-blur-md border border-slate-400/15 rounded-3xl p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6 text-left shadow-[0_18px_44px_-20px_rgba(2,8,23,0.75)]"
        >
          {HIGHLIGHTS.map(({ title, description, Icon, iconStyle }) => (
            <div key={title} className="flex items-start gap-3.5">
              <div
                className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${iconStyle}`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-sm font-bold text-white">
                  {title}
                </h2>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Subtle footer credit */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="max-w-5xl w-full mx-auto pt-4 border-t border-slate-400/12 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400 text-center"
      >
        <span>SheSafe · Women’s Personal Safety Companion</span>
        <span className="text-slate-300/90 font-medium">Developed by Rimjhim Dubey</span>
      </motion.footer>
    </div>
  );
};
