"use client";

import { useState } from "react";
import {
  Send,
  Terminal,
  RefreshCw,
  Building2,
  ChevronDown,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface HeaderProps {
  activeWorkspaceId: string;
  onSelectWorkspace: (id: string) => void;
  onOpenSimulator: () => void;
  onOpenDispatchModal?: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export function Header({
  activeWorkspaceId,
  onSelectWorkspace,
  onOpenSimulator,
  onOpenDispatchModal,
  onRefresh,
  isRefreshing = false,
}: HeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const workspaces = [
    {
      id: "ws-apex-dental",
      name: "Apex Dental Studio",
      badge: "Clinical Suite",
      rating: "4.92 ★",
    },
    {
      id: "ws-vanguard-motors",
      name: "Vanguard Prestige Auto",
      badge: "Concierge Auto",
      rating: "4.88 ★",
    },
  ];

  const currentWorkspace =
    workspaces.find((w) => w.id === activeWorkspaceId) || workspaces[0];

  return (
    <header className="h-13 border-b border-white/[0.08] bg-[#08090D]/90 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-20">
      {/* Left: Telemetry Status Badge & Tenant Switcher */}
      <div className="flex items-center gap-3">
        {/* Clean System Status Badge */}
        <div className="flex items-center gap-2 px-2.5 py-1 rounded bg-white/[0.04] border border-white/[0.08] text-xs font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
          <span className="font-medium text-[11px] text-zinc-300">
            SYSTEM ONLINE
          </span>
        </div>

        {/* Tenant Selector Dropdown */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded bg-white/[0.04] border border-white/[0.08] hover:border-white/[0.14] text-xs text-zinc-200 transition-colors"
          >
            <Building2 className="w-3.5 h-3.5 text-zinc-400" />
            <span className="font-medium">{currentWorkspace.name}</span>
            <span className="text-[10px] font-mono text-zinc-400 bg-white/[0.06] px-1 py-0.2 rounded">
              {currentWorkspace.rating}
            </span>
            <ChevronDown className="w-3 h-3 text-zinc-400" />
          </button>

          {dropdownOpen && (
            <div className="absolute top-full left-0 mt-1.5 w-64 bg-[#0E1117] border border-white/[0.1] rounded-md shadow-2xl p-1 z-30">
              <div className="text-[10px] font-mono px-2 py-1 text-zinc-500 uppercase tracking-wider">
                Select Active Business
              </div>
              {workspaces.map((ws) => (
                <button
                  key={ws.id}
                  onClick={() => {
                    onSelectWorkspace(ws.id);
                    setDropdownOpen(false);
                  }}
                  className={cn(
                    "w-full text-left px-2.5 py-2 rounded flex items-center justify-between text-xs transition-colors",
                    ws.id === activeWorkspaceId
                      ? "bg-white/[0.08] text-zinc-100"
                      : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200"
                  )}
                >
                  <div>
                    <div className="font-medium text-zinc-200">{ws.name}</div>
                    <div className="text-[10px] text-zinc-500">{ws.badge}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-emerald-400">
                      {ws.rating}
                    </span>
                    {ws.id === activeWorkspaceId && (
                      <Check className="w-3.5 h-3.5 text-sky-400" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right: Quick Action Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Refresh telemetry"
          className="p-1.5 rounded text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.06] transition-colors"
        >
          <RefreshCw
            className={cn("w-3.5 h-3.5", isRefreshing && "animate-spin text-sky-400")}
          />
        </button>

        <button
          onClick={onOpenDispatchModal}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.1] text-xs text-zinc-200 font-medium transition-colors"
        >
          <Send className="w-3.5 h-3.5 text-zinc-400" />
          <span>Dispatch Invite</span>
        </button>

        <button
          onClick={onOpenSimulator}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 text-sky-300 text-xs font-medium transition-colors"
        >
          <Terminal className="w-3.5 h-3.5 text-sky-400" />
          <span>Sandbox Drawer</span>
        </button>
      </div>
    </header>
  );
}
