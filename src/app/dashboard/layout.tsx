"use client";

import { useState } from "react";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Header } from "@/components/dashboard/Header";
import { SimulatorDrawer } from "@/components/dashboard/SimulatorDrawer";
import { QuickDispatchModal } from "@/components/dashboard/QuickDispatchModal";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [activeWorkspaceId, setActiveWorkspaceId] = useState("ws-apex-dental");
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);
  const [isDispatchModalOpen, setIsDispatchModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  function handleRefresh() {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  }

  return (
    <div className="flex min-h-screen bg-[#07090E] text-slate-100">
      {/* Noir Sidebar Navigation */}
      <Sidebar
        activeWorkspaceName={
          activeWorkspaceId === "ws-apex-dental"
            ? "Apex Dental Studio"
            : "Vanguard Prestige Auto"
        }
        onOpenSimulator={() => setIsSimulatorOpen(true)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activeWorkspaceId={activeWorkspaceId}
          onSelectWorkspace={setActiveWorkspaceId}
          onOpenSimulator={() => setIsSimulatorOpen(true)}
          onOpenDispatchModal={() => setIsDispatchModalOpen(true)}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Global Sandbox Simulator Drawer */}
      <SimulatorDrawer
        isOpen={isSimulatorOpen}
        onClose={() => setIsSimulatorOpen(false)}
        workspaceId={activeWorkspaceId}
        onSuccessTrigger={handleRefresh}
      />

      {/* Quick Dispatch Modal */}
      <QuickDispatchModal
        isOpen={isDispatchModalOpen}
        onClose={() => setIsDispatchModalOpen(false)}
        workspaceId={activeWorkspaceId}
        onDispatched={handleRefresh}
      />
    </div>
  );
}
