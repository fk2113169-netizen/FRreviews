"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShieldCheck,
  LayoutDashboard,
  Send,
  Star,
  ShieldAlert,
  Webhook,
  Settings,
  ExternalLink,
  ChevronRight,
  Terminal,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  onOpenSimulator?: () => void;
  activeWorkspaceName?: string;
}

export function Sidebar({
  onOpenSimulator,
  activeWorkspaceName = "Apex Dental Studio",
}: SidebarProps) {
  const pathname = usePathname();

  const navItems = [
    {
      label: "Command Center",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Campaigns & Ingest",
      href: "/dashboard/campaigns",
      icon: Send,
    },
    {
      label: "Reviews & Inbox",
      href: "/dashboard/reviews",
      icon: Star,
    },
    {
      label: "Shielded Intercepts",
      href: "/dashboard/intercepts",
      icon: ShieldAlert,
      badgeCount: 4,
    },
    {
      label: "Webhooks & API",
      href: "/dashboard/webhooks",
      icon: Webhook,
    },
    {
      label: "Business Settings",
      href: "/dashboard/settings",
      icon: Settings,
    },
  ];

  return (
    <aside className="w-60 xl:w-64 flex-shrink-0 flex flex-col bg-[#08090D] border-r border-white/[0.08] min-h-screen select-none">
      {/* Brand & Workspace Telemetry Header */}
      <div className="p-4 border-b border-white/[0.08]">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-md bg-white/[0.06] border border-white/[0.12] flex items-center justify-center">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold tracking-tight text-sm text-zinc-100">
                FR<span className="text-sky-400 font-mono">reviews</span>
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 bg-white/[0.06] border border-white/[0.08] text-zinc-400 rounded">
                v2.4
              </span>
            </div>
            <div className="text-[11px] text-zinc-400 flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span className="truncate max-w-[130px] font-medium text-zinc-300">
                {activeWorkspaceName}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 py-4 px-2.5 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-semibold">
          Platform Architecture
        </div>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium transition-all duration-150",
                isActive
                  ? "bg-white/[0.08] text-zinc-100 border border-white/[0.1] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
              )}
            >
              <div className="flex items-center gap-2.5">
                <Icon
                  className={cn(
                    "w-4 h-4 transition-colors",
                    isActive
                      ? "text-sky-400"
                      : "text-zinc-400 group-hover:text-zinc-300"
                  )}
                />
                <span>{item.label}</span>
              </div>

              {item.badgeCount !== undefined && (
                <span className="text-[10px] font-mono font-semibold px-1.5 py-0.2 rounded bg-red-500/10 border border-red-500/30 text-red-400">
                  {item.badgeCount}
                </span>
              )}
            </Link>
          );
        })}

        <div className="pt-6 px-3 pb-2 text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-semibold">
          Public Gateways
        </div>

        <Link
          href="/r/elena9011"
          target="_blank"
          className="flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <ExternalLink className="w-4 h-4 text-emerald-400" />
            <span>Smart Shield Portal</span>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
        </Link>
      </div>

      {/* Sandbox Simulator Trigger Bottom Widget */}
      <div className="p-3 border-t border-white/[0.08] bg-[#0A0C10]">
        <button
          onClick={onOpenSimulator}
          className="w-full flex items-center justify-between p-2.5 rounded-md bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-white/[0.16] text-left transition-all duration-150 group"
        >
          <div className="flex items-center gap-2.5">
            <div className="p-1 rounded bg-white/[0.06] text-sky-400 border border-white/[0.08]">
              <Terminal className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-[11px] font-medium text-zinc-200 group-hover:text-white">
                Developer Sandbox
              </div>
              <div className="text-[9px] font-mono text-zinc-400">
                Simulate events & dispatches
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-300 transition-colors" />
        </button>
      </div>
    </aside>
  );
}
