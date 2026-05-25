import React, { useState } from "react";
import { 
  TrendingUp, 
  Download, 
  Calendar, 
  DollarSign, 
  ArrowRight, 
  ShieldAlert, 
  Lock, 
  LogOut, 
  Sparkles, 
  FileText, 
  Clock, 
  CheckCircle,
  HelpCircle,
  TrendingDown,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { BRIEFINGS, AUM_DATA, UPSELL_CAPABILITIES } from "../data";
import { SessionInfo, BriefingItem } from "../types";
import { FamilyHierarchy } from "./FamilyHierarchy";
import { ProsperWiseLogo } from "./ProsperWiseLogo";

interface DashboardScreenProps {
  userEmail: string;
  onLogout: () => void;
  onExplorePremium?: () => void;
  onGoToAdvisor?: () => void;
}

export function DashboardScreen({ userEmail, onLogout, onExplorePremium, onGoToAdvisor }: DashboardScreenProps) {
  const [membershipTier, setMembershipTier] = useState<1 | 2 | 3>(3);
  const [selectedMonthIndex, setSelectedMonthIndex] = useState<number>(AUM_DATA.length - 1);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadMessage, setDownloadMessage] = useState<string | null>(null);
  
  // Modals for boundary enforcement
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isAdHocModalOpen, setIsAdHocModalOpen] = useState(false);
  const [isUpsellModalOpen, setIsUpsellModalOpen] = useState(false);

  // States inside action center simulation
  const [meetingStep, setMeetingStep] = useState(0); // 0: init, 1: booking, 2: success
  const [planningHours, setPlanningHours] = useState(2);
  const [adHocStep, setAdHocStep] = useState(0); // 0: input, 1: processing, 2: success

  const currentAum = AUM_DATA[selectedMonthIndex];

  // Simulated download handler
  const triggerDownload = (item: BriefingItem) => {
    setDownloadingId(item.id);
    setDownloadMessage(`Querying secure archive cache enclaves... Unlocking AES keys...`);
    
    setTimeout(() => {
      setDownloadMessage(`Verifying sha256 sequence integrity... Re-compiling isolation bundle...`);
    }, 1100);

    setTimeout(() => {
      setDownloadMessage(`Unlocked & saved: ${item.title}.pdf (${item.fileSize}) committed to client node.`);
      
      // Simulate file download by creating a fake text blob link
      const dataStr = `data:text/json;charset=utf-8,${encodeURIComponent(`ProsperWise Heritage Document Copy.\nItem: ${item.title}\nIssued: ${item.date}\nSecured Node Signature: Montreal Private Net`)}`;
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `${item.title.toLowerCase().replace(/ /g, "_")}.txt`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    }, 2200);

    setTimeout(() => {
      setDownloadingId(null);
      setDownloadMessage(null);
    }, 5000);
  };

  // SVGs coordinate calculations for area chart (adapted to brand colors)
  const width = 600;
  const height = 180;
  const padding = 15;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;
  const minVal = 125000;
  const maxVal = 145000;

  const points = AUM_DATA.map((d, index) => {
    const x = padding + (index / (AUM_DATA.length - 1)) * chartWidth;
    const y = height - padding - ((d.value - minVal) / (maxVal - minVal)) * chartHeight;
    return { x, y, ...d, index };
  });

  const pathD = points.length > 0 
    ? `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(" ")
    : "";

  const areaD = points.length > 0
    ? `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`
    : "";

  const handleScheduleSubmit = () => {
    setMeetingStep(1);
    setTimeout(() => {
      setMeetingStep(2);
    }, 1800);
  };

  const handlePayRetainer = () => {
    setAdHocStep(1);
    setTimeout(() => {
      setAdHocStep(2);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-brand-base text-brand-text flex flex-col font-sans relative">
      
      {/* Decorative luxury stationery grid overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(169,140,90,0.03),transparent_45%)] pointer-events-none" />

      {/* LUXURY SAND HEADER */}
      <header className="border-b border-brand-sand bg-white/90 backdrop-blur-md sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex justify-between items-center">
          
          <div className="flex items-center gap-4">
            <ProsperWiseLogo size="sm" />
            <div className="h-8 w-px bg-brand-sand/60 hidden sm:block" />
            <div className="hidden sm:block">
              <span className="text-[9px] font-mono tracking-widest text-[#A98C5A] block uppercase font-bold">
                Sovereignty Operating System™
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {onGoToAdvisor && (
              <button
                onClick={onGoToAdvisor}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-brand-gold bg-[#FAF3E5] hover:bg-brand-gold duration-150 text-xs font-mono text-[#A98C5A] hover:text-white font-semibold transition-all cursor-pointer shadow-sm mr-2"
              >
                <Sparkles className="h-3.5 w-3.5 text-brand-gold group-hover:text-white" />
                <span>Advisor Admin Center</span>
              </button>
            )}

            {onExplorePremium && (
              <button
                onClick={onExplorePremium}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-brand-gold bg-[#FAF3E5] hover:bg-brand-gold duration-150 text-xs font-mono text-[#A98C5A] hover:text-white font-semibold transition-all cursor-pointer shadow-sm mr-2"
              >
                <Sparkles className="h-3.5 w-3.5 text-brand-gold group-hover:text-white" />
                <span>Go to Tiers 1 & 2 Command Center</span>
              </button>
            )}

            <div className="hidden lg:flex flex-col text-right font-mono">
              <span className="text-xs font-semibold text-brand-green">Identity: {userEmail}</span>
              <span className="text-[9px] text-[#A98C5A] font-medium">Secured via Montreal Private Enclave Node</span>
            </div>
            
            <button
              id="btn_signout"
              onClick={onLogout}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-brand-sand bg-[#F0ECE4] hover:bg-brand-sand duration-150 text-xs font-mono text-brand-text hover:text-brand-green font-semibold transition-all cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* PORTAL MAIN AREA */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 md:py-12 z-10 flex flex-col gap-8">
        
        {/* Welcome Block Banner */}
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-5 pb-5 border-b border-brand-sand">
          <div>
            <h2 className="text-2xl font-display font-light text-brand-green tracking-tight">
              Sovereign Client Workspace
            </h2>
            <div className="hidden flex items-center gap-2 mt-1" aria-hidden="true">
              <div className="h-1.5 w-1.5 rounded-full bg-brand-green animate-pulse" />
              <span className="text-xs text-slate-500 font-mono">
                System Status: Active • Connected with Decoupled PII Signatures • Host: {userEmail}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* INTERACTIVE MEMBERSHIP TIER SWITCHER */}
            <div className="hidden flex items-center gap-1 bg-[#F0ECE4] p-1.5 rounded-xl border border-brand-sand shrink-0" aria-hidden="true">
              <span className="text-[8.5px] font-mono text-slate-500 uppercase tracking-widest px-2 font-bold">Simulated Tier:</span>
              <button
                id="btn_tier_1"
                onClick={() => setMembershipTier(1)}
                className={`px-3 py-1 rounded-lg text-[9.5px] font-mono transition-all duration-150 cursor-pointer ${
                  membershipTier === 1
                    ? "bg-brand-green text-white font-bold shadow-sm"
                    : "text-slate-500 hover:text-brand-green"
                }`}
              >
                Tier 1
              </button>
              <button
                id="btn_tier_2"
                onClick={() => setMembershipTier(2)}
                className={`px-3 py-1 rounded-lg text-[9.5px] font-mono transition-all duration-150 cursor-pointer ${
                  membershipTier === 2
                    ? "bg-brand-green text-white font-bold shadow-sm"
                    : "text-slate-500 hover:text-brand-green"
                }`}
              >
                Tier 2
              </button>
              <button
                id="btn_tier_3"
                onClick={() => setMembershipTier(3)}
                className={`px-3 py-1 rounded-lg text-[9.5px] font-mono transition-all duration-150 cursor-pointer ${
                  membershipTier === 3
                    ? "bg-brand-green text-white font-bold shadow-sm"
                    : "text-slate-500 hover:text-brand-green"
                }`}
              >
                Tier 3
              </button>
            </div>

            <div className="hidden text-[10px] font-mono bg-white text-slate-600 border border-brand-sand rounded-xl px-3.5 py-1.5 flex items-center justify-center gap-2 shadow-sm font-semibold" aria-hidden="true">
              <Lock className="h-3.5 w-3.5 text-brand-gold" />
              <span>Montreal Edge Isolation v1.0.8</span>
            </div>
          </div>
        </div>

        {/* COLUMNS GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          
          {/* SECTION 1: CORE VALUATION CARD (SQUARE AUM SNAPSHOT) */}
          <section className="bg-white border border-brand-sand rounded-2xl overflow-hidden shadow-sm aspect-square flex flex-col justify-between relative group">
            {/* Top architectural border line */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-brand-gold" />

            <div className="p-6 md:p-8 flex flex-col justify-between h-full bg-gradient-to-b from-[#F0ECE4]/20 to-transparent">
              <div className="space-y-4">
                <span className="text-[9.5px] uppercase font-mono tracking-widest text-[#A98C5A] flex items-center gap-1.5 font-bold">
                  Managed Liquid Capital <Info className="h-3.5 w-3.5 text-brand-sand" />
                </span>
                
                <div className="space-y-1">
                  <span className="text-4xl md:text-5xl font-display font-light tracking-tight text-brand-green select-all block">
                    {currentAum.label}
                  </span>
                  <span className="text-xs font-mono text-brand-green flex items-center gap-1 font-semibold">
                    <TrendingUp className="h-4 w-4 text-brand-gold" />
                    +10.98% Growth Trajectory (12 Decimals)
                  </span>
                </div>
              </div>

              {/* Detail parameters aligned to bottom */}
              <div className="space-y-4 pt-4 border-t border-brand-sand">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] uppercase font-mono tracking-widest text-slate-400 font-bold">
                    Ledger Snapshot Period
                  </span>
                  <span className="text-xs text-brand-green font-mono bg-[#F0ECE4] border border-brand-sand px-2.5 py-1 rounded font-semibold">
                    {currentAum.month}
                  </span>
                </div>
                
                <div className="flex items-center gap-2 text-[9px] font-mono text-slate-500 bg-brand-base px-3 py-2 rounded-xl border border-brand-sand/50">
                  <Lock className="h-3.5 w-3.5 text-[#A98C5A] shrink-0" />
                  <span className="truncate font-semibold">Secure zero-knowledge Montreal ledger tunnel</span>
                </div>
              </div>
            </div>

            {/* Hidden chart as specified in early constraints (kept structure for data mapping index) */}
            <div className="hidden" style={{ display: "none" }}>
              <div className="grid grid-cols-12 text-center text-[10px] font-mono select-none">
                {AUM_DATA.map((d, i) => (
                  <button key={i} onClick={() => setSelectedMonthIndex(i)} />
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 2: INSIGHTS ARCHIVE FEED */}
          <section className="bg-white border border-brand-sand rounded-2xl p-6 md:p-8 flex flex-col justify-between relative shadow-sm">
            {/* Top decorative line */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-brand-green/40" />

            <div>
              <div className="flex justify-between items-center mb-5 pb-3 border-b border-brand-sand">
                <h3 className="text-xs font-mono tracking-wider text-brand-green uppercase flex items-center gap-2 font-bold">
                  <FileText className="h-4.5 w-4.5 text-brand-gold" />
                  Insights Archivist
                </h3>
                <span className="text-[9px] font-mono bg-[#F0ECE4] text-brand-green px-2.5 py-0.5 rounded border border-brand-sand uppercase font-bold">
                  Automated Feed
                </span>
              </div>

              <p className="text-slate-600 text-xs mb-6 leading-relaxed">
                As a standard partner node, your strategic reviews are pre-compiled on sovereign timetables. Download direct cryptographic PDF payloads from your private archive below:
              </p>

              <div className="space-y-3">
                {BRIEFINGS.map((briefing) => (
                  <div 
                    key={briefing.id}
                    className="group border border-brand-sand hover:border-brand-gold bg-brand-base hover:bg-white p-4 rounded-xl flex justify-between items-center transition-all duration-200"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="p-2.5 rounded-lg bg-[#F0ECE4] border border-brand-sand text-slate-500 group-hover:text-brand-green transition-colors shrink-0">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-sans font-semibold text-brand-green group-hover:text-[#A98C5A] transition-colors truncate">
                          {briefing.title}
                        </h4>
                        <div className="flex items-center gap-2.5 mt-1 font-mono text-[9px] text-slate-400">
                          <span>{briefing.date}</span>
                          <span>•</span>
                          <span>{briefing.fileSize}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => triggerDownload(briefing)}
                      disabled={downloadingId !== null}
                      className="p-2 ml-2 rounded-xl border border-brand-sand bg-white hover:border-brand-green text-slate-500 hover:text-brand-green duration-150 cursor-pointer shrink-0 transition-all shadow-sm hover:shadow-inner"
                      title="Commit Secured Downstream Copy"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Download status logs */}
            {downloadMessage && (
              <div className="mt-5 bg-[#F0ECE4] border border-brand-sand rounded-xl p-3 text-[10px] font-mono text-slate-600 flex items-center gap-2 shadow-inner">
                <Clock className="h-3.5 w-3.5 text-brand-gold animate-spin shrink-0" />
                <span className="truncate font-semibold">{downloadMessage}</span>
              </div>
            )}
          </section>

          {/* SECTION 3: BOUNDARY ACTION CONTROL */}
          <section className="bg-white border border-brand-sand rounded-2xl p-6 md:p-8 flex flex-col justify-between relative shadow-sm">
            {/* Top accent */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-brand-sand" />

            <div>
              <div className="flex justify-between items-center mb-5 pb-3 border-b border-brand-sand">
                <h3 className="text-xs font-mono tracking-wider text-brand-green uppercase flex items-center gap-2 font-bold">
                  <Clock className="h-4.5 w-4.5 text-brand-gold" />
                  Actions Board
                </h3>
                <span className="text-[9px] font-mono bg-[#F0ECE4] text-slate-500 px-2.5 py-0.5 rounded border border-brand-sand uppercase font-bold">
                  Firm Boundaries
                </span>
              </div>

              <p className="text-slate-600 text-xs mb-6 leading-relaxed">
                Consultative access for ProsperWise partnerships adheres strictly to governance rules. Access limits are tracked on-chain for the current calendar period:
              </p>

              <div className="space-y-4">
                {/* Check In Action Box */}
                <div className="p-4 border border-brand-sand bg-brand-base rounded-xl space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[9px] font-mono uppercase text-slate-500 font-bold">Standard Entitlement</span>
                      <h4 className="text-xs font-sans font-bold text-brand-green mt-0.5">Annual Strategy Review</h4>
                    </div>
                    <span className="text-[9px] font-mono text-brand-green bg-emerald-50 bg-[#E8F0E8] border border-brand-sand px-2 py-0.5 rounded font-bold">
                      1 Available
                    </span>
                  </div>
                  
                  <button
                    id="btn_schedule_checkin"
                    onClick={() => {
                      setMeetingStep(0);
                      setIsScheduleModalOpen(true);
                    }}
                    className="w-full py-2.5 rounded-lg text-[10.5px] font-mono font-bold tracking-wider uppercase bg-brand-green hover:bg-brand-green/90 text-white transition-all cursor-pointer shadow-sm text-center"
                  >
                    <Calendar className="h-3.5 w-3.5 inline mr-1.5" />
                    <span>Schedule Strategy Review</span>
                  </button>
                </div>

                {/* Hourly Retainer box */}
                <div className="p-4 border border-brand-sand bg-brand-base rounded-xl space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[9px] font-mono uppercase text-slate-500 font-bold">Supplemental Planning</span>
                      <h4 className="text-xs font-sans font-bold text-brand-green mt-0.5">Ad-Hoc Advisory Consultation</h4>
                    </div>
                    <span className="text-[9px] font-mono text-[#A98C5A] bg-[#F0ECE4] border border-brand-sand px-2 py-0.5 rounded font-bold">
                      $249 / Hour
                    </span>
                  </div>
                  
                  <button
                    id="btn_request_adhoc"
                    onClick={() => {
                      setAdHocStep(0);
                      setIsAdHocModalOpen(true);
                    }}
                    className="w-full py-2.5 rounded-lg text-[10.5px] font-mono font-bold tracking-wider uppercase border border-brand-sand hover:bg-[#F0ECE4] text-brand-green transition-all cursor-pointer text-center"
                  >
                    <DollarSign className="h-3.5 w-3.5 inline mr-1" />
                    <span>Fund Ad-Hoc consult</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-5 text-[9.5px] font-mono text-slate-400 border-t border-brand-sand/60 pt-4 flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-[#A98C5A] shrink-0" />
              <span>Drive automated Vault syncs require Tier 2 structure limits.</span>
            </div>
          </section>

        </div>

        {/* TIER BOUNDARY EXFORCEMENT FOR FAMILY HIERARCHY */}
        <div className="hidden" aria-hidden="true">
          {membershipTier !== 1 ? (
            <FamilyHierarchy />
          ) : (
            <section className="bg-white border border-brand-sand rounded-2xl p-6 md:p-8 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
              {/* Absolute accent highlight to replicate the classic style */}
              <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-brand-gold to-transparent" />
              
              <div className="space-y-2 max-w-xl text-left">
                <span className="text-[9px] font-mono bg-[#F0ECE4] text-brand-gold px-2.5 py-0.5 rounded border border-brand-sand uppercase tracking-widest font-bold inline-flex items-center gap-1.5 mb-1">
                  <Lock className="h-3.5 w-3.5" />
                  Access Restricted • Core Tier 2 & Tier 3 Premium Interface
                </span>
                <h3 className="text-base font-display font-semibold text-brand-green tracking-tight">
                  Family Office & Trust Household Directory Map
                </h3>
                <p className="text-slate-600 text-xs leading-relaxed font-sans">
                  Active mapping of family entities, household allocations, multi-jurisdictional trustees, and secure private client cold vaults is restricted entirely to clients configured with Tier 2 (Complete Trusts) or Tier 3 (Continuous Sovereignty Ledger Maintenance).
                </p>
              </div>
              
              <button
                onClick={() => setIsUpsellModalOpen(true)}
                className="px-4 py-2 border border-brand-sand hover:bg-[#F0ECE4] text-brand-green rounded-xl text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 duration-150 transition-all cursor-pointer shrink-0"
              >
                <span>Upgrade Allocation Tier</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </section>
          )}
        </div>

        {/* SECTION 4: UPSELL PROPOSAL BANNER */}
        <section className="bg-gradient-to-r from-[#2A4034] to-[#1E2E25] border border-brand-sand/10 rounded-2xl p-6 md:p-8 relative overflow-hidden shadow-lg">
          <div className="absolute inset-y-0 right-0 w-1/3 bg-[radial-gradient(circle_at_right,rgba(211,197,183,0.1),transparent_50%)] pointer-events-none" />
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-gold/30 to-transparent" />
          
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[8.5px] font-mono bg-brand-gold/15 text-brand-gold px-2.5 py-0.5 rounded border border-brand-gold/30 uppercase tracking-widest font-bold flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3" />
                  MFO Matrix Level 2 & 3
                </span>
                <span className="text-[9px] font-mono text-brand-sand/80 font-semibold">[Minimum Sovereign AUM Allocation Applies]</span>
              </div>
              <h3 className="text-lg md:text-xl font-display font-light text-white tracking-tight">
                Authorize the Complete Virtual CFO Assembly
              </h3>
              <p className="text-brand-sand/85 text-xs leading-relaxed">
                Coordinate full asset integrations. Bypassing client limitations implements instant automated Google Drive directory assembly (Secure Vaults), unified tax accounting pipelines, multi-key trust governance structures (Sovereignty Charter), and live illiquid estate feeds.
              </p>
            </div>

            <button
              id="btn_explore_upsell"
              onClick={() => {
                if (onExplorePremium) {
                  onExplorePremium();
                } else {
                  setIsUpsellModalOpen(true);
                }
              }}
              className="px-5 py-3 rounded-lg text-xs font-mono font-bold tracking-widest uppercase bg-brand-gold hover:bg-brand-gold/90 text-white hover:shadow-md duration-150 shrink-0 flex items-center gap-2 cursor-pointer transition-all border border-brand-gold"
            >
              <span>Explore MFO Matrix</span>
              <ArrowRight className="h-4.5 w-4.5" />
            </button>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="border-t border-brand-sand bg-[#F0ECE4] py-8 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
          <div className="space-y-1.5">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <span className="text-xs text-brand-green font-mono tracking-wider font-bold">
                PROSPERWISE CLIENT OFFICE
              </span>
              <span className="text-[9.5px] font-mono bg-white text-slate-500 border border-brand-sand px-1.5 py-0.5 rounded font-bold">
                Node ID: AG-SOS-3
              </span>
            </div>
            <p className="text-[10px] text-slate-500 font-mono max-w-lg leading-normal">
              Protocol configurations are logged to the private Montreal enclave ledger. Moving boundaries without verified authorization keys leads to system lockout. Standard client encryption applies throughout the workspace.
            </p>
          </div>

          <div className="text-center md:text-right space-y-1 font-mono">
            <span className="text-[10px] text-brand-gold tracking-wider block uppercase font-bold">
              Isolated Montreal Edge Tunnel
            </span>
            <span className="text-[9px] text-slate-500 block">
              Hash Reference: 0987f7a8-c38b (Encrypted Node Status: SECURE)
            </span>
          </div>
        </div>
      </footer>


      {/* POPUP 1: STRATEGY CONSULT CHECK-IN (Enforced Boundary Limit Simulation) */}
      <AnimatePresence>
        {isScheduleModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-brand-sand rounded-xl max-w-lg w-full overflow-hidden shadow-2xl relative"
            >
              {/* Premium Top highlight bar */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-brand-gold" />
              
              {/* Header */}
              <div className="p-6 border-b border-brand-sand flex justify-between items-center bg-brand-base/40">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-brand-gold" />
                  <h4 className="text-sm font-mono tracking-wider uppercase text-brand-green font-bold">
                    Schedule Strategy Review
                  </h4>
                </div>
                <button
                  onClick={() => setIsScheduleModalOpen(false)}
                  className="text-slate-400 hover:text-brand-green font-mono text-xs cursor-pointer p-1 font-bold"
                >
                  [Close]
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-4">
                {meetingStep === 0 && (
                  <>
                    <div className="bg-[#F0ECE4]/85 p-4 border border-brand-sand rounded-lg space-y-2 text-left">
                      <div className="flex justify-between items-center">
                        <span className="text-[9.5px] font-mono uppercase text-slate-500 font-bold">Allocation Limit</span>
                        <span className="text-[9px] font-mono text-white bg-brand-green px-2 py-0.5 rounded border border-brand-green">1 Review/Year Limit</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-normal font-sans">
                        Partnership governance limits standard consulting to protect resources. You currently have <strong className="text-brand-green font-bold">1 of your 1 allowed annual strategy assessments</strong> remaining.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-[9.5px] font-mono uppercase tracking-wider text-slate-500 font-bold mb-1">
                          Select Proposed Consultation Slot
                        </label>
                        <select className="w-full bg-brand-base border border-brand-sand rounded px-3 py-2.5 text-xs font-mono text-brand-text focus:outline-none focus:border-brand-gold">
                          <option>Wednesday, June 17, 2026 at 10:00 AM EST</option>
                          <option>Wednesday, June 17, 2026 at 1:30 PM EST</option>
                          <option>Friday, June 19, 2026 at 9:00 AM EST</option>
                          <option>Friday, June 19, 2026 at 11:30 AM EST</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[9.5px] font-mono uppercase tracking-wider text-slate-500 font-bold mb-1">
                          Discussion Category Directive
                        </label>
                        <select className="w-full bg-brand-base border border-brand-sand rounded px-3 py-2.5 text-xs font-mono text-brand-text focus:outline-none focus:border-brand-gold">
                          <option>Maintenance & Capital Stability Review</option>
                          <option>Tax Document Prep Coordination</option>
                          <option>Transitioning to Full MFO Platform</option>
                        </select>
                      </div>

                      <div className="bg-[#F0ECE4]/50 p-3 rounded text-[10px] font-mono text-slate-500 border border-brand-sand/50 flex items-start gap-2 select-none">
                        <Info className="h-3.5 w-3.5 text-[#A98C5A] shrink-0 mt-0.5" />
                        <span>Confirming this slot lock initiates automated resource scheduling. Rescheduling requires 14-day manual process ticket.</span>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={handleScheduleSubmit}
                        className="w-full py-3 bg-brand-green hover:bg-brand-green/90 text-white text-xs font-mono font-bold tracking-widest uppercase rounded duration-150 cursor-pointer shadow-sm transition-colors"
                      >
                        Reserve Confirmed Consultation
                      </button>
                    </div>
                  </>
                )}

                {meetingStep === 1 && (
                  <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                    <div className="w-10 h-10 border-2 border-brand-gold border-t-transparent rounded-full animate-spin" />
                    <div>
                      <p className="text-xs font-mono text-brand-gold uppercase tracking-widest font-bold">Reserving Enclave Token...</p>
                      <p className="text-[10px] text-slate-500 font-mono mt-1">Routing cryptographically locked scheduling packet to secure server...</p>
                    </div>
                  </div>
                )}

                {meetingStep === 2 && (
                  <div className="py-6 text-center space-y-4">
                    <div className="h-12 w-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-brand-green flex items-center justify-center mx-auto">
                      <CheckCircle className="h-6 w-6 text-brand-green" />
                    </div>
                    <div>
                      <h5 className="text-sm font-sans font-bold text-brand-green">Strategy Consultation Locked</h5>
                      <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                        Your appointment has been registered on the Montreal private enclave ledger. Booking state is locked. Calendar invite dispatched.
                      </p>
                    </div>
                    <div className="bg-brand-base p-4 border border-brand-sand rounded-xl text-left text-xs font-mono space-y-1">
                      <div className="text-[9.5px] text-slate-400 uppercase font-semibold">Ledger receipt details:</div>
                      <div>• Authorized Client ID: {userEmail}</div>
                      <div>• Date: June 17, 2026 at 10:00 AM EST</div>
                      <div>• Annual Consultation Slots remaining: 0 of 1 AVAILABLE</div>
                    </div>
                    <button
                      onClick={() => setIsScheduleModalOpen(false)}
                      className="w-full py-2 bg-brand-sand text-brand-green text-xs font-mono uppercase font-bold rounded duration-150 cursor-pointer hover:bg-brand-sand/80"
                    >
                      Return to Workspace
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>


      {/* POPUP 2: SUPPLEMENTAL PAID RETAINER ($249/hr pre-auth simulation) */}
      <AnimatePresence>
        {isAdHocModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-brand-sand rounded-xl max-w-lg w-full overflow-hidden shadow-2xl relative"
            >
              {/* Gold border */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-brand-gold" />
              
              {/* Header */}
              <div className="p-6 border-b border-brand-sand flex justify-between items-center bg-brand-base/40">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-brand-gold" />
                  <h4 className="text-sm font-mono tracking-wider uppercase text-brand-green font-bold">
                    Pre-Fund Supplemental Advisory
                  </h4>
                </div>
                <button
                  onClick={() => setIsAdHocModalOpen(false)}
                  className="text-slate-400 hover:text-brand-green font-mono text-xs cursor-pointer p-1 font-bold"
                >
                  [Close]
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-4">
                {adHocStep === 0 && (
                  <>
                    <div className="bg-[#F0ECE4]/80 p-4 border border-brand-sand rounded-xl space-y-2 text-left">
                      <span className="text-[9.5px] font-mono uppercase text-slate-500 block font-bold">Advisory Limit Override</span>
                      <p className="text-xs text-slate-600 leading-normal">
                        Ad-hoc consulting outside standard annual strategy reviews requires pre-authorizing a Retainer block. Billed strictly on-demand at <strong className="text-brand-green font-bold">$249/hr</strong>.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-[9.5px] font-mono uppercase tracking-wider text-slate-500 font-bold mb-1.5 flex justify-between">
                          <span>Target consulting volume</span>
                          <span className="text-brand-gold font-bold">${planningHours * 249}.00 USD estimated value</span>
                        </label>
                        <div className="flex items-center gap-3">
                          <input
                            type="range"
                            min="1"
                            max="8"
                            value={planningHours}
                            onChange={(e) => setPlanningHours(parseInt(e.target.value))}
                            className="flex-grow accent-brand-gold cursor-ew-resize bg-brand-base h-2 rounded border border-brand-sand"
                          />
                          <span className="text-xs font-mono font-bold text-brand-green w-16 text-center bg-[#F0ECE4] border border-brand-sand px-2.5 py-1 rounded">
                            {planningHours} hr{planningHours > 1 ? "s" : ""}
                          </span>
                        </div>
                      </div>

                      <div className="bg-brand-base p-4 border border-brand-sand rounded-xl space-y-3 text-left">
                        <span className="text-[9.5px] font-mono uppercase tracking-widest text-slate-400 block border-b border-brand-sand/60 pb-1.5 font-bold">
                          Pre-Authorized Stripe Integration
                        </span>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-slate-400 uppercase font-bold">Escrow Account card</label>
                            <input 
                              type="text" 
                              disabled 
                              className="w-full bg-[#F0ECE4]/60 border border-brand-sand px-2 py-1 text-xs font-mono text-brand-text/80 rounded" 
                              value="••••  ••••  ••••  5015" 
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-slate-400 uppercase font-bold font-bold">Sign-on Token state</label>
                            <input 
                              type="text" 
                              disabled 
                              className="w-full bg-[#F0ECE4]/60 border border-brand-sand px-2 py-1 text-xs font-mono text-brand-text/80 rounded" 
                              value="05/29  [SECURE]" 
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={handlePayRetainer}
                        className="w-full py-3 bg-brand-green hover:bg-brand-green/90 text-white text-xs font-mono font-bold tracking-widest uppercase rounded duration-150 cursor-pointer shadow-sm"
                      >
                        Authorize & Wire Fund (${planningHours * 249}.00)
                      </button>
                    </div>
                  </>
                )}

                {adHocStep === 1 && (
                  <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                    <div className="w-10 h-10 border-2 border-brand-gold border-t-transparent rounded-full animate-spin" />
                    <div>
                      <p className="text-xs font-mono text-brand-gold uppercase tracking-widest font-bold">Routing retainer packet...</p>
                      <p className="text-[10px] text-slate-500 font-mono mt-1">Acquiring escrow authorization ticks via private Montreal net...</p>
                    </div>
                  </div>
                )}

                {adHocStep === 2 && (
                  <div className="py-6 text-center space-y-4">
                    <div className="h-12 w-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-brand-green flex items-center justify-center mx-auto">
                      <CheckCircle className="h-6 w-6 text-brand-green" />
                    </div>
                    <div>
                      <h5 className="text-sm font-sans font-bold text-brand-green">Retainer Clearance Confirmed</h5>
                      <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                        Value lock committed. {planningHours} Hour-Credits assigned to partner node <span className="text-brand-gold font-mono font-bold">{userEmail}</span>.
                      </p>
                    </div>
                    <div className="bg-brand-base p-4 border border-brand-sand rounded-xl text-left text-xs font-mono space-y-1">
                      <div className="text-[9.5px] text-slate-400 font-semibold uppercase">Token metadata:</div>
                      <div>• Escrow Agent ID: Square Montreal Terminal Node #6</div>
                      <div>• Allocated Limit: {planningHours} Hours Strategic Consulting</div>
                      <div>• Safe Escrow Block Auth: EST-${planningHours * 249}.00</div>
                    </div>
                    <button
                      onClick={() => setIsAdHocModalOpen(false)}
                      className="w-full py-2 bg-brand-sand text-brand-green text-xs font-mono uppercase font-bold rounded duration-150 cursor-pointer hover:bg-brand-sand/80"
                    >
                      Acknowledge Token Receipt
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>


      {/* POPUP 3: EXPLAIN SOVEREIGN ARCHITECTURE & MFO UPGRADE MATRIX */}
      <AnimatePresence>
        {isUpsellModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              className="bg-white border border-brand-sand rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl relative my-8 text-left"
            >
              {/* Premium Top Border Design */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-green via-brand-gold to-brand-green" />
              
              {/* Header */}
              <div className="p-6 md:p-8 border-b border-brand-sand flex justify-between items-center bg-[#F0ECE4]/30">
                <div className="space-y-1">
                  <span className="text-[9px] font-mono bg-[#F0ECE4] text-brand-gold px-2.5 py-0.5 rounded border border-brand-sand uppercase tracking-widest font-bold inline-block">
                    Upgrade Spec Protocol
                  </span>
                  <h4 className="text-xl font-display font-light text-brand-green tracking-tight font-bold">
                    Multi-Family Office Enclave Spec
                  </h4>
                </div>
                <button
                  onClick={() => setIsUpsellModalOpen(false)}
                  className="text-slate-400 hover:text-brand-green font-mono text-xs cursor-pointer p-2 font-bold"
                >
                  [Dismiss]
                </button>
              </div>

              {/* Body */}
              <div className="p-6 md:p-8 space-y-6">
                
                <p className="text-slate-600 text-xs leading-relaxed font-sans">
                  Sovereignty Operating System™
                </p>

                {/* Grid Capabilities description */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {UPSELL_CAPABILITIES.map((cap, i) => (
                    <div 
                      key={i} 
                      className="p-4 bg-brand-base border border-brand-sand/65 rounded-xl relative space-y-1.5"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[9.5px] font-mono text-brand-[#A98C5A] text-brand-gold font-bold uppercase">
                          {cap.title}
                        </span>
                        <span className="text-[8px] font-mono text-slate-500 uppercase px-1.5 py-0.5 bg-white border border-brand-sand rounded font-semibold">
                          {cap.tier}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-normal font-sans">
                        {cap.description}
                      </p>
                      <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 duration-150">
                        <Lock className="h-3 w-3 text-brand-gold" />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Simulated UI lock representation */}
                <div className="border border-brand-sand bg-brand-base rounded-2xl p-4 space-y-3 relative overflow-hidden text-center justify-center flex flex-col h-32">
                  <div className="absolute inset-0 bg-[#F0ECE4]/90 backdrop-blur-[1px] flex flex-col items-center justify-center text-center p-4">
                    <Lock className="h-6 w-6 text-brand-gold animate-pulse mb-1.5" />
                    <span className="text-[10px] font-mono uppercase text-brand-green tracking-widest font-bold">
                      Agentic SOS Dashboard Interface Locked
                    </span>
                    <span className="text-[9px] font-mono text-slate-500 max-w-sm mt-0.5 font-semibold">
                      Private database keys are allocated upon formal engagement of Tier 2/3 multi-key schemas.
                    </span>
                  </div>
                </div>

                {/* Action CTA */}
                <div className="pt-2 flex flex-col sm:flex-row items-center gap-4">
                  <div className="text-center sm:text-left">
                    <span className="text-[9.5px] font-mono text-slate-400 uppercase block font-semibold">Reach out directly</span>
                    <span className="text-xs font-mono text-brand-green font-bold">Standard Retainer: $8,000/yr (estate minimum)</span>
                  </div>
                  
                  <a
                    href="mailto:coordination@prosperwise.ca?subject=Requesting%20Tier%202%20Agentic%20SOS%20Upgrade"
                    className="w-full sm:w-auto sm:ml-auto px-6 py-3 rounded-lg bg-brand-green hover:bg-brand-green/95 text-white text-xs font-mono font-bold tracking-widest uppercase duration-150 text-center shadow-sm cursor-pointer"
                  >
                    Request Premium Upgrade
                  </a>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
