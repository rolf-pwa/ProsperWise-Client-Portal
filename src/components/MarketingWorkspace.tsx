import React, { useState } from "react";
import { 
  Megaphone, 
  Send, 
  CheckCircle, 
  Clock, 
  Mail, 
  FileText, 
  Check 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface TemplateItem {
  id: string;
  name: string;
  subject: string;
  defaultText: string;
}

export function MarketingWorkspace() {
  const templates: TemplateItem[] = [
    {
      id: "ch-rev",
      name: "Sovereignty Revision Revision Announcement",
      subject: "NOTICE: Amendments Committed to Sovereign Family Trust Charter",
      defaultText: "Dear Principal Trustees,\n\nPlease log in to your secure Sovereignty Command Center to countersign the latest amendments made to the family core charter. Changes define new distribution targets and update legal jurisdiction enclaves."
    },
    {
      id: "placement",
      name: "Confidential Sovereign Private Placement Briefing",
      subject: "CONFIDENTIAL: Sovereign Strategic Growth private placement opportunities",
      defaultText: "Honored Family Office Partners,\n\nWe are pleased to announce access parameters are now live for our Swiss and Singapore private enclaves placement round. Retainer clients are designated with strategic priority allocation triggers."
    },
    {
      id: "reports-rebal",
      name: "ProsperWise Monthly Core Rebalancing Summary",
      subject: "ProsperWise Portfolio Report - Guidance Staging Updates",
      defaultText: "Esteemed Clients,\n\nWe have compiled your monthly asset valuations and cash-flow reports. Please access your vault coordinates to download verified PDFs and verify lock status indicators."
    }
  ];

  const [selectedTemplateId, setSelectedTemplateId] = useState("ch-rev");
  const [customSubject, setCustomSubject] = useState(templates[0].subject);
  const [customBody, setCustomBody] = useState(templates[0].defaultText);

  // Dispatch progress states
  const [dispatchProgress, setDispatchProgress] = useState<number | null>(null);
  const [successChecked, setSuccessChecked] = useState(false);

  const handleSelectTemplate = (id: string) => {
    setSelectedTemplateId(id);
    const tm = templates.find(t => t.id === id);
    if (tm) {
      setCustomSubject(tm.subject);
      setCustomBody(tm.defaultText);
    }
  };

  const handleLaunchCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessChecked(false);
    setDispatchProgress(10);

    const interval = setInterval(() => {
      setDispatchProgress(prev => {
        if (prev === null) return 10;
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setSuccessChecked(true);
            setDispatchProgress(null);
          }, 300);
          return 100;
        }
        return prev + 25;
      });
    }, 150);
  };

  return (
    <div className="space-y-6 text-left">
      <div className="border-b border-[#E9E1D2] pb-5">
        <h2 className="text-xl font-display font-semibold tracking-tight text-[#2A4034] flex items-center gap-2">
          <Megaphone className="h-5 w-5 text-[#A98C5A]" /> Partner Marketing & Campaigns Console
        </h2>
        <p className="text-stone-500 text-xs mt-1">
          Select pre-authorized corporate and compliance briefings, edit subject text, and simulate mass secure dispatch.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column Select templates */}
        <div className="lg:col-span-5 bg-white border border-[#EBE6DC] rounded-2xl p-5 space-y-4 shadow-xs">
          <span className="text-xs font-mono text-stone-500 uppercase tracking-widest font-bold block">
            Select Campaign Template
          </span>

          <div className="space-y-3">
            {templates.map((t) => {
              const active = t.id === selectedTemplateId;
              return (
                <div
                  key={t.id}
                  onClick={() => handleSelectTemplate(t.id)}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer space-y-1 group ${
                    active 
                      ? "border-[#A98C5A] bg-[#FAF3E5]/25" 
                      : "border-slate-200 hover:border-[#A98C5A] hover:bg-stone-50/50"
                  }`}
                >
                  <span className={`text-[9px] font-mono font-bold uppercase tracking-wide block ${
                    active ? "text-[#A98C5A]" : "text-stone-400 group-hover:text-stone-600"
                  }`}>
                    Briefing Template
                  </span>
                  <span className="text-xs font-sans font-extrabold text-[#2A4034] leading-tight block">
                    {t.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column Composer form */}
        <div className="lg:col-span-7 bg-white border border-[#EBE6DC] rounded-2xl p-5 space-y-5 shadow-xs">
          <span className="text-xs font-mono text-stone-500 uppercase tracking-widest font-bold block">
            Campaign Brief Composer
          </span>

          <form onSubmit={handleLaunchCampaign} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold text-stone-400 uppercase">Dispatch Subject Header</label>
              <input 
                type="text"
                required
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
                className="w-full bg-white border border-[#E9E1D2] rounded-xl px-3.5 py-2 text-xs font-sans focus:outline-none focus:border-brand-gold focus:ring-0"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold text-stone-400 uppercase">Secure Message Corpus TEXT</label>
              <textarea 
                required
                rows={6}
                value={customBody}
                onChange={(e) => setCustomBody(e.target.value)}
                className="w-full bg-white border border-[#E9E1D2] rounded-xl px-3.5 py-2.5 text-xs font-mono leading-relaxed focus:outline-none focus:border-brand-gold focus:ring-0 h-40 resize-none"
              />
            </div>

            {/* Campaign dispatch button action */}
            <div className="pt-2 flex flex-col gap-3">
              <button
                type="submit"
                disabled={dispatchProgress !== null}
                className="w-full bg-[#2A4034] hover:bg-[#1f3027] disabled:opacity-65 text-white py-3 rounded-xl font-mono text-xs font-bold uppercase flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Dispatch Campaign Blast</span>
              </button>

              {/* Progress Bar simulation */}
              {dispatchProgress !== null && (
                <div className="space-y-1.5 p-3 rounded-xl bg-[#FAF8F5]/80 border border-[#E9E1D2] flex items-center justify-between">
                  <div className="flex-1 pr-4 text-left">
                    <span className="text-[9.5px] font-mono text-stone-400 block tracking-normal">DISPATCH EN-ROUTE VIA MONTREAL PROXY SHIELDS</span>
                    <div className="w-full h-1.5 bg-stone-100 rounded-full mt-1.5 overflow-hidden">
                      <div className="h-full bg-brand-gold duration-150 transition-all" style={{ width: `${dispatchProgress}%` }} />
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-[#A98C5A] shrink-0">{dispatchProgress}%</span>
                </div>
              )}

              {/* Success Notification */}
              {successChecked && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-sans font-bold flex items-center gap-1.5">
                  <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0 animate-bounce" />
                  <span>Secure Campaign Dispatch committed! All selected private family nodes notified.</span>
                </div>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
