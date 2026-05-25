import React from "react";
import { 
  ArrowLeft, 
  ArrowRight, 
  TrendingUp, 
  CheckCircle, 
  Clock, 
  Compass, 
  HelpCircle,
  Users,
  Activity,
  User,
  ShieldCheck
} from "lucide-react";
import { motion } from "motion/react";
import { ClientProfile } from "./crmData";

interface PipelineWorkspaceProps {
  clients: ClientProfile[];
  onUpdateClients: (updatedList: ClientProfile[]) => void;
}

export function PipelineWorkspace({ clients, onUpdateClients }: PipelineWorkspaceProps) {
  // 4 columns
  const columns = [
    { id: "lead", title: "1. Prospect Inquiry", color: "border-t-[#A98C5A]", bg: "bg-amber-50/20" },
    { id: "onboarding", title: "2. Asset Risk Auditing", color: "border-t-[#8FA499]", bg: "bg-slate-50/20" },
    { id: "staged", title: "3. Transit & Staging", color: "border-t-emerald-700", bg: "bg-emerald-50/10" },
    { id: "settled", title: "4. Settled Enclaves", color: "border-t-emerald-950", bg: "bg-indigo-50/10" }
  ];

  // Helper to transition client stage backward / forward
  const moveClient = (clientId: string, direction: "prev" | "next") => {
    const list = ["lead", "onboarding", "staged", "settled"];
    const currentCli = clients.find(c => c.id === clientId);
    if (!currentCli) return;

    let currentIdx = list.indexOf(currentCli.pipelineStage);
    // fallback if 'audited'
    if (currentCli.pipelineStage === "audited") {
      currentIdx = 2; // staged/audited
    }

    let nextIdx = currentIdx;
    if (direction === "prev") {
      nextIdx = Math.max(0, currentIdx - 1);
    } else {
      nextIdx = Math.min(list.length - 1, currentIdx + 1);
    }

    const updatedStage = list[nextIdx] as any;
    onUpdateClients(clients.map(c => c.id === clientId ? { ...c, pipelineStage: updatedStage } : c));
  };

  return (
    <div className="space-y-6 text-left">
      <div className="border-b border-[#E9E1D2] pb-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-semibold tracking-tight text-[#2A4034] flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-[#A98C5A]" /> Sovereign Capital Pipeline Stages
          </h2>
          <p className="text-stone-500 text-xs mt-1">
            Track and dispatch wealth staging transitions. Click arrows to advance families across pipelines.
          </p>
        </div>

        {/* Aggregate pipeline info status */}
        <div className="bg-[#FAF3E5] border border-brand-gold/30 p-2.5 px-4 rounded-xl flex items-center gap-3 select-none">
          <Activity className="h-4 w-4 text-[#A98C5A]" />
          <div className="text-left font-mono leading-none">
            <span className="text-[9.5px] text-stone-400 block tracking-wider uppercase font-bold">STAGED ENROUTE CAPITAL</span>
            <span className="text-sm font-sans font-extrabold text-[#2A4034] mt-1 block">
              ${clients
                .filter(c => c.pipelineStage !== "settled")
                .reduce((acc, c) => acc + c.liquidManaged + c.privateTrustLocked, 0)
                .toLocaleString()} AUM
            </span>
          </div>
        </div>
      </div>

      {/* columns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {columns.map((col) => {
          let colClients = clients.filter(c => c.pipelineStage === col.id);
          // Combine 'audited' into 'staged' column for clean grid alignment
          if (col.id === "staged") {
            colClients = clients.filter(c => c.pipelineStage === "staged" || c.pipelineStage === "audited");
          }

          return (
            <div 
              key={col.id} 
              className={`bg-white border border-[#E9E1D2]/90 rounded-2xl p-4 flex flex-col shadow-xs min-h-[500px] border-t-3 ${col.color} ${col.bg}`}
            >
              {/* Header */}
              <div className="flex justify-between items-center pb-3 border-b border-[#FAF7F2] mb-4">
                <span className="text-xs font-sans font-bold text-[#2A4034] block font-mono">
                  {col.title}
                </span>
                <span className="bg-[#EBE5D9] text-stone-700 text-[10px] font-mono font-bold rounded-full px-2 py-0.2">
                  {colClients.length}
                </span>
              </div>

              {/* Cards List container */}
              <div className="space-y-3 flex-1 overflow-y-auto">
                {colClients.length === 0 ? (
                  <div className="border border-dashed border-[#E9E1D2]/60 p-6 rounded-xl text-center text-stone-400 text-[11px] font-sans italic">
                    No nodes active in this stage
                  </div>
                ) : (
                  colClients.map((cli) => {
                    const totalAssets = cli.liquidManaged + cli.privateTrustLocked + cli.coldVaultIsolated;
                    return (
                      <div 
                        key={cli.id} 
                        className="bg-[#FCFAF7] border border-[#E9E1D2] hover:border-[#A98C5A] p-3.5 rounded-xl transition-all shadow-xs space-y-2.5 text-left relative"
                      >
                        <div>
                          <span className="text-xs font-sans font-bold text-stone-850 leading-tight block">
                            {cli.name}
                          </span>
                          <span className="text-[10px] text-stone-400 block mt-0.5 truncate font-mono">
                            {cli.jurisdiction}
                          </span>
                        </div>

                        {/* Financial metric breakdown replication */}
                        <div className="bg-white px-2 py-1.5 rounded-lg border border-[#E9E1D2]/40 space-y-1 text-right">
                          <span className="text-[9px] font-mono text-stone-400 block text-left">ESTATE REVENUE VALUE</span>
                          <strong className="text-xs font-sans font-extrabold text-[#2A4034]">
                            ${totalAssets.toLocaleString()}
                          </strong>
                        </div>

                        {/* Transition buttons list */}
                        <div className="flex justify-between items-center pt-2 border-t border-[#EBE6DC]/40 font-mono text-[9px] font-bold">
                          
                          <button
                            disabled={col.id === "lead"}
                            onClick={() => moveClient(cli.id, "prev")}
                            className="p-1 px-2 border border-stone-200 bg-white hover:bg-stone-50 rounded text-stone-600 disabled:opacity-30 cursor-pointer flex items-center justify-center"
                          >
                            <ArrowLeft className="h-3 w-3" />
                          </button>

                          <span className="text-[8.5px] uppercase text-[#A98C5A]">STAGING STEP</span>

                          <button
                            disabled={col.id === "settled"}
                            onClick={() => moveClient(cli.id, "next")}
                            className="p-1 px-2 border border-stone-200 bg-white hover:bg-stone-50 rounded text-[#2A4034] disabled:opacity-30 cursor-pointer flex items-center justify-center"
                          >
                            <ArrowRight className="h-3 w-3" />
                          </button>

                        </div>

                      </div>
                    );
                  })
                )}
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}
