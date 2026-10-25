"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wifi,
  Star,
  CheckCircle2,
  ExternalLink,
  RotateCw,
  Smartphone,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

export function HeroSimulator() {
  const [isTapped, setIsTapped] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);

  function triggerSimulation() {
    if (isSimulating) return;
    setIsSimulating(true);
    setIsTapped(true);

    setTimeout(() => {
      // Keep state showing success for 3.5 seconds, then reset
      setTimeout(() => {
        setIsTapped(false);
        setIsSimulating(false);
      }, 3500);
    }, 400);
  }

  return (
    <div className="relative w-full max-w-[460px] bg-surface-container-lowest rounded-2xl p-6 shadow-xl border border-surface-container flex flex-col items-center overflow-hidden">
      {/* Live Demo Header Bar */}
      <div className="w-full flex items-center justify-between pb-3 mb-4 border-b border-surface-container">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-secondary"></span>
          </span>
          <span className="text-[11px] font-bold tracking-wider uppercase text-on-surface-variant font-mono">
            Interactive NFC Simulator
          </span>
        </div>
        <span className="text-[11px] font-bold bg-primary-fixed text-primary px-2.5 py-0.5 rounded-full font-mono">
          NFC 215 Active
        </span>
      </div>

      {/* Visual Hardware & Phone Interaction Stage */}
      <div className="relative w-full h-[290px] bg-gradient-to-b from-surface-container-low to-surface-container rounded-xl p-4 flex items-center justify-center overflow-hidden border border-outline-variant/30">
        {/* Animated Radar Wave Ripples on Tap */}
        <AnimatePresence>
          {isTapped && (
            <>
              <motion.div
                initial={{ scale: 0.8, opacity: 0.9 }}
                animate={{ scale: 2.2, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                className="absolute w-28 h-28 rounded-full bg-primary-container/25 pointer-events-none"
              />
              <motion.div
                initial={{ scale: 0.8, opacity: 0.6 }}
                animate={{ scale: 3.2, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.6, delay: 0.15, ease: "easeOut" }}
                className="absolute w-36 h-36 rounded-full bg-secondary/20 pointer-events-none"
              />
            </>
          )}
        </AnimatePresence>

        {/* Physical NFC Acrylic Stand Model */}
        <div className="relative z-10 w-[145px] h-[200px] rounded-xl bg-white/95 backdrop-blur-md shadow-xl border border-white/80 flex flex-col items-center justify-between p-3.5 select-none">
          {/* Top Contactless Indicator */}
          <div className="w-full flex justify-between items-center">
            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary-container">
              <Wifi className="w-3.5 h-3.5 rotate-90" />
            </div>
            <span className="text-[9px] font-mono font-bold text-outline tracking-wider">
              TAP HERE
            </span>
          </div>

          {/* Google 5-Star Crest */}
          <div className="flex flex-col items-center gap-1.5 my-auto text-center">
            <div className="flex items-center gap-0.5 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <span className="text-[12px] font-bold text-on-surface">Review Us on</span>
            <div className="flex items-center text-[13px] font-bold tracking-tight">
              <span className="text-[#4285F4]">G</span>
              <span className="text-[#EA4335]">o</span>
              <span className="text-[#FBBC05]">o</span>
              <span className="text-[#4285F4]">g</span>
              <span className="text-[#34A853]">l</span>
              <span className="text-[#EA4335]">e</span>
            </div>
            <span className="text-[8.5px] font-mono text-outline uppercase tracking-wider">
              Tap with Phone
            </span>
          </div>

          {/* Stand Base Acrylic Pedestal */}
          <div className="w-full h-2.5 rounded bg-surface-container-highest shadow-inner"></div>
        </div>

        {/* Handheld Smartphone Simulation */}
        <motion.div
          animate={{
            x: isTapped ? -32 : 0,
            y: isTapped ? -24 : 0,
            rotate: isTapped ? -7 : 0,
          }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="absolute z-20 -right-2 bottom-3 w-[135px] h-[220px] rounded-2xl bg-inverse-surface shadow-2xl p-2 flex flex-col justify-between"
        >
          {/* Phone Screen Bezel */}
          <div className="w-full h-full bg-surface-container-lowest rounded-xl p-2.5 flex flex-col items-center justify-between relative overflow-hidden">
            {/* Phone Speaker Notch */}
            <div className="w-8 h-1 rounded-full bg-on-surface/20 mx-auto"></div>

            {/* Screen Content State */}
            <div className="flex flex-col items-center text-center space-y-1.5 my-auto">
              {isTapped ? (
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center gap-1"
                >
                  <div className="w-8 h-8 rounded-full bg-secondary text-white flex items-center justify-center shadow-md">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold text-secondary font-mono">
                    LINK OPENED
                  </span>
                  <span className="text-[8.5px] text-on-surface-variant">
                    Google Review
                  </span>
                </motion.div>
              ) : (
                <div className="flex flex-col items-center gap-1">
                  <div className="w-8 h-8 rounded-full bg-secondary-container/40 flex items-center justify-center text-secondary">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <span className="text-[9.5px] font-bold text-on-surface-variant font-mono">
                    READY TO TAP
                  </span>
                  <span className="text-[8px] text-outline">NFC Active</span>
                </div>
              )}
            </div>

            {/* Home indicator bar */}
            <div className="w-7 h-0.5 rounded-full bg-on-surface/20 mx-auto"></div>
          </div>
        </motion.div>

        {/* Floating Confirmed Notification Pill */}
        <AnimatePresence>
          {isTapped && (
            <motion.div
              initial={{ opacity: 0, y: -15, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-3 left-3 z-30 bg-white shadow-xl rounded-xl p-2.5 flex items-center gap-2 border border-secondary-container"
            >
              <div className="w-7 h-7 rounded-full bg-secondary-container flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4 text-on-secondary-container" />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-xs font-bold text-on-surface">
                  5-Star Prompt Opened
                </span>
                <span className="text-[10px] text-secondary font-bold font-mono">
                  Google Maps • 0.3s
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Simulator Action Controls */}
      <div className="w-full mt-4 flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={triggerSimulation}
          disabled={isSimulating}
          className="w-full py-3 px-4 rounded-xl bg-primary-container text-on-primary font-semibold text-sm flex items-center justify-center gap-2 shadow-sm hover:bg-primary transition-all active:scale-98 disabled:opacity-80"
        >
          {isSimulating ? (
            <>
              <RotateCw className="w-4 h-4 animate-spin" />
              <span>Simulating Tap Contact...</span>
            </>
          ) : (
            <>
              <Wifi className="w-4 h-4 rotate-90" />
              <span>Tap to Test Live NFC Demo</span>
            </>
          )}
        </button>

        <div className="w-full flex items-center justify-between text-[11px] text-outline px-1 pt-1">
          <span>iPhone 12–16 &amp; Samsung Galaxy</span>
          <Link
            href="/r/demo"
            target="_blank"
            className="text-primary-container font-semibold hover:underline flex items-center gap-1"
          >
            <span>Open Real Tap URL</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Credibility Micro-Ticker */}
      <div className="mt-4 pt-3 border-t border-surface-container flex items-center justify-between w-full text-[10px] font-mono font-bold text-outline uppercase tracking-wider">
        <span className="flex items-center gap-1">
          <ShieldCheck className="w-3 h-3 text-secondary" /> Zero Battery
        </span>
        <span>•</span>
        <span>Waterproof Acrylic</span>
        <span>•</span>
        <span>Instant Reroute</span>
      </div>
    </div>
  );
}
