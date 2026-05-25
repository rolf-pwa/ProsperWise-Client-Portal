import React, { useState, useRef, useEffect } from "react";
import { 
  BarChart3, 
  FileText, 
  ShieldAlert, 
  Lock, 
  LogOut, 
  Sparkles, 
  CheckCircle, 
  Compass, 
  HelpCircle, 
  Download, 
  Upload, 
  FileCheck, 
  ShieldCheck, 
  Send, 
  Clock, 
  TrendingUp, 
  MessageSquare, 
  ChevronRight, 
  User, 
  Layers, 
  FileSignature, 
  Check, 
  Plus, 
  ArrowLeft,
  Briefcase
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ProsperWiseLogo } from "./ProsperWiseLogo";

interface WealthCommandCenterProps {
  userEmail: string;
  onLogout: () => void;
  onBackToTier3: () => void;
  onGoToAdvisor?: () => void;
}

interface VaultFile {
  id: string;
  name: string;
  size: string;
  uploadedAt: string;
  status: "encrypted" | "processing";
  hash: string;
}

interface ChatMessage {
  id: string;
  sender: "georgia" | "client";
  text: string;
  timestamp: string;
}

export function WealthCommandCenter({ userEmail, onLogout, onBackToTier3, onGoToAdvisor }: WealthCommandCenterProps) {
  // Navigation State
  const [activeTab, setActiveTab] = useState<"ecosystem" | "charter" | "vault" | "drift">("ecosystem");
  
  // Dashboard Metrics state
  const totalNetWorth = 4250000;
  const liquidAssets = 3650000;
  const thresholdGoal = 5000000;
  const progressPercent = Math.round((liquidAssets / thresholdGoal) * 100);

  // Vault/Ingestion state
  const [vaultFiles, setVaultFiles] = useState<VaultFile[]>([
    {
      id: "vf-01",
      name: "2025_OpCo_K1.pdf",
      size: "1.2 MB",
      uploadedAt: "May 10, 2026",
      status: "encrypted",
      hash: "f7d8...9a12"
    },
    {
      id: "vf-02",
      name: "Signed_Sovereignty_Charter.pdf",
      size: "2.4 MB",
      uploadedAt: "May 12, 2026",
      status: "encrypted",
      hash: "8c3b...4e9a"
    }
  ]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadingFileName, setUploadingFileName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sovereignty Charter State
  const [isAmendmentModalOpen, setIsAmendmentModalOpen] = useState(false);
  const [amendmentText, setAmendmentText] = useState("");
  const [amendmentStep, setAmendmentStep] = useState<"compose" | "signing" | "success">("compose");
  const [witnessSignatures, setWitnessSignatures] = useState({
    trustee1: false,
    trustee2: false,
    cfo: false
  });

  // Drift download state
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadSuccessMessage, setDownloadSuccessMessage] = useState<string | null>(null);

  // Georgia AI Concierge Chat State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "msg-01",
      sender: "georgia",
      text: "Hello. I am Georgia. You can ask me questions about the documents securely stored in your Vault, such as vesting schedules or trust provisions.",
      timestamp: "10:14 AM"
    }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isGeorgiaTyping, setIsGeorgiaTyping] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Auto scroll to chat bottom
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, isGeorgiaTyping, isChatOpen]);

  // Handle Drag Events for drop zone
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      simulateFileUpload(files[0].name, files[0].size);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      simulateFileUpload(files[0].name, files[0].size);
    }
  };

  const simulateFileUpload = (name: string, rawSize: number) => {
    const sizeStr = rawSize > 1024 * 1024 
      ? `${(rawSize / (1024 * 1024)).toFixed(1)} MB`
      : `${(rawSize / 1024).toFixed(0)} KB`;
    
    setUploadingFileName(name);
    setUploadProgress(10);
    
    // Animate progress bar simulation
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev === null) return null;
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 25;
      });
    }, 250);

    // Complete encryption mapping
    setTimeout(() => {
      clearInterval(interval);
      setUploadProgress(100);
      
      setTimeout(() => {
        const customHash = Array.from({length: 4}, () => 
          Math.floor(Math.random() * 16).toString(16)
        ).join("") + "..." + Array.from({length: 4}, () => 
          Math.floor(Math.random() * 16).toString(16)
        ).join("");

        const newFile: VaultFile = {
          id: `vf-${Date.now()}`,
          name,
          size: sizeStr,
          uploadedAt: "Today, " + new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
          status: "encrypted",
          hash: customHash
        };

        setVaultFiles(prev => [newFile, ...prev]);
        setUploadProgress(null);
        setUploadingFileName("");
      }, 500);
    }, 1200);
  };

  // Simulated Chat Agent logic
  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsgText = chatInput.trim();
    const timestampStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    
    const clientMsg: ChatMessage = {
      id: `msg-client-${Date.now()}`,
      sender: "client",
      text: userMsgText,
      timestamp: timestampStr
    };

    setChatMessages(prev => [...prev, clientMsg]);
    setChatInput("");
    setIsGeorgiaTyping(true);

    // Dynamic contextual answer generation from Georgia agent
    setTimeout(() => {
      let georgiaResponse = "";
      const cleanedQuery = userMsgText.toLowerCase();

      if (cleanedQuery.includes("threshold") || cleanedQuery.includes("assets") || cleanedQuery.includes("ecosystem")) {
        georgiaResponse = `Your liquid portfolio stands at $3,650,000, placing you at ${progressPercent}% of your $5,000,000 Sovereignty Threshold. Once reached, automatic multi-jurisdictional trust provisions will activate to shelter supplemental inflows.`;
      } else if (cleanedQuery.includes("charter") || cleanedQuery.includes("amendment") || cleanedQuery.includes("rule")) {
        georgiaResponse = "According to your ratified Sovereignty Charter, strategic transfers over $500,000 require dual custodian pre-authorization. Amendments can be proposed directly through the Sovereignty Charter tab for multi-key trustee signature.";
      } else if (cleanedQuery.includes("montreal") || cleanedQuery.includes("security") || cleanedQuery.includes("lock") || cleanedQuery.includes("pii")) {
        georgiaResponse = "The Montreal PII Tunnel is active and strictly isolated. Zero external nodes can trace your files back to your identity; your legal documentation lies under non-identifiable cryptographic tags.";
      } else if (cleanedQuery.includes("vault") || cleanedQuery.includes("file") || cleanedQuery.includes("upload") || cleanedQuery.includes("k1")) {
        georgiaResponse = "We track your tax declarations and deeds live. Uploaded Capital Call notices or K-1 files are auto-parsed under OCR to trace potential audit drifts before reporting to your designated trustee.";
      } else if (cleanedQuery.includes("hello") || cleanedQuery.includes("hi") || cleanedQuery.includes("who are you")) {
        georgiaResponse = "Hello. I am Georgia, your private secure concierge. I monitor legal documents inside your Vault to answer rapid queries. Ask me about vesting, tax provisions, or your ratified rules.";
      } else {
        georgiaResponse = `Understood. I've noted your inquiry regarding "${userMsgText}". Accessing verified cold folders shows that your Delaware Trust structures completely encompass these terms under active Montreal PII Shielding. No drift anomalies are currently detected.`;
      }

      const responseMsg: ChatMessage = {
        id: `msg-geo-${Date.now()}`,
        sender: "georgia",
        text: georgiaResponse,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };

      setChatMessages(prev => [...prev, responseMsg]);
      setIsGeorgiaTyping(false);
    }, 1500);
  };

  const submitAmendmentRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amendmentText.trim()) return;

    setAmendmentStep("signing");
    // Simulate automated multi-signature approval loop
    setTimeout(() => {
      setWitnessSignatures(prev => ({ ...prev, trustee1: true }));
    }, 1200);

    setTimeout(() => {
      setWitnessSignatures(prev => ({ ...prev, truste2: true }));
    }, 2400);

    setTimeout(() => {
      setWitnessSignatures(prev => ({ ...prev, cfo: true }));
    }, 3600);

    setTimeout(() => {
      setAmendmentStep("success");
    }, 4500);
  };

  const handleDownloadDrift = (reportName: string, id: string) => {
    setDownloadingId(id);
    
    setTimeout(() => {
      setDownloadingId(null);
      setDownloadSuccessMessage(`Secured payload verified. downloaded: ${reportName}`);
      
      const dataStr = `data:text/json;charset=utf-8,${encodeURIComponent(`ProsperWise Secure Drift Ledger audit cert.\nReport Name: ${reportName}\nNode Validation Status: PASS`)}`;
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `${reportName.toLowerCase().replace(/ /g, "_")}.txt`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      
      setTimeout(() => setDownloadSuccessMessage(null), 4000);
    }, 1800);
  };

  return (
    <div className="min-h-screen bg-[#FDFCF7] text-neutral-800 flex flex-col font-sans relative">
      
      {/* Visual Ambient Grid / Exclusive Stationers Overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(169,140,90,0.02),transparent_55%)] pointer-events-none" />

      {/* SECURE HEADER PANEL */}
      <header className="border-b border-[#E5DFD5] bg-[#FCFAF5]/90 backdrop-blur-md sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex justify-between items-center">
          
          <div className="flex items-center gap-4">
            <ProsperWiseLogo size="sm" />
            <div className="h-8 w-px bg-[#E5DFD5] hidden sm:block" />
            <div className="hidden sm:block">
              <span className="text-[10px] font-mono tracking-widest text-[#A98C5A] block uppercase font-bold">
                Sovereignty Operating System™
              </span>
            </div>
          </div>

          {/* Secure Node Status Panel */}
          <div className="flex items-center gap-4">
            {onGoToAdvisor && (
              <button
                onClick={onGoToAdvisor}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-brand-gold bg-[#FAF3E5] hover:bg-brand-gold text-xs font-mono text-[#A98C5A] hover:text-white font-bold transition-all cursor-pointer shadow-sm"
              >
                <Sparkles className="h-3.5 w-3.5 text-brand-gold hover:text-white" />
                <span>Advisor Admin Center</span>
              </button>
            )}

            <button
              onClick={onBackToTier3}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5DFD5] bg-[#F3ECE0]/50 hover:bg-[#F3ECE0] text-xs font-mono text-neutral-700 font-bold transition-all cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Tier 3 Maintenance Workspace</span>
            </button>

            <div className="hidden lg:flex flex-col text-right">
              <span className="text-xs font-mono font-bold text-emerald-800 flex items-center justify-end gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Sovereign Command Node Active
              </span>
              <span className="text-[9px] font-mono text-stone-400">Connected: {userEmail}</span>
            </div>
            
            <button
              onClick={onLogout}
              className="flex items-center gap-1 px-3 py-2 rounded-xl border border-[#E5DFD5] bg-[#EBE5D9] hover:bg-stone-300 text-xs font-mono text-neutral-700 duration-150 transition-all cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Exit</span>
            </button>
          </div>
        </div>
      </header>

      {/* CORE WORKSPACE COLUMN LAYOUT */}
      <div className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 z-10 flex flex-col lg:flex-row gap-8">
        
        {/* SIDE BAR NAVIGATION */}
        <aside className="w-full lg:w-64 shrink-0 space-y-6">
          <div className="bg-[#FCFAF5] border border-[#E5DFD5] rounded-2xl p-5 shadow-sm space-y-5">
            <div className="space-y-1">
              <span className="text-[9px] font-mono text-[#A98C5A] block uppercase tracking-widest font-bold">Wealth Platform</span>
              <h2 className="text-sm font-display font-medium text-[#2A4034] tracking-tight">Sovereignty Command</h2>
            </div>
            
            <nav className="space-y-1.5">
              <button
                onClick={() => setActiveTab("ecosystem")}
                className={`w-full flex items-center justify-between text-left px-4 py-3 rounded-xl text-xs font-mono transition-all duration-150 ${
                  activeTab === "ecosystem"
                    ? "bg-[#2A4034] text-white font-bold"
                    : "text-neutral-600 hover:bg-[#F3ECE0] font-medium"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <BarChart3 className="h-4 w-4" />
                  <span>Total Ecosystem</span>
                </span>
                <ChevronRight className={`h-3 w-3 ${activeTab === "ecosystem" ? "text-[#A98C5A]" : "text-neutral-400"}`} />
              </button>

              <button
                onClick={() => setActiveTab("charter")}
                className={`w-full flex items-center justify-between text-left px-4 py-3 rounded-xl text-xs font-mono transition-all duration-150 ${
                  activeTab === "charter"
                    ? "bg-[#2A4034] text-white font-bold"
                    : "text-neutral-600 hover:bg-[#F3ECE0] font-medium"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <FileCheck className="h-4 w-4" />
                  <span>Sovereignty Charter</span>
                </span>
                <ChevronRight className={`h-3 w-3 ${activeTab === "charter" ? "text-[#A98C5A]" : "text-neutral-400"}`} />
              </button>

              <button
                onClick={() => setActiveTab("vault")}
                className={`w-full flex items-center justify-between text-left px-4 py-3 rounded-xl text-xs font-mono transition-all duration-150 ${
                  activeTab === "vault"
                    ? "bg-[#2A4034] text-white font-bold"
                    : "text-neutral-600 hover:bg-[#F3ECE0] font-medium"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Lock className="h-4 w-4" />
                  <span>Secure Vault</span>
                </span>
                <ChevronRight className={`h-3 w-3 ${activeTab === "vault" ? "text-[#A98C5A]" : "text-neutral-400"}`} />
              </button>

              <button
                onClick={() => setActiveTab("drift")}
                className={`w-full flex items-center justify-between text-left px-4 py-3 rounded-xl text-xs font-mono transition-all duration-150 ${
                  activeTab === "drift"
                    ? "bg-[#2A4034] text-white font-bold"
                    : "text-neutral-600 hover:bg-[#F3ECE0] font-medium"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Layers className="h-4 w-4" />
                  <span>Governance Drift</span>
                </span>
                <ChevronRight className={`h-3 w-3 ${activeTab === "drift" ? "text-[#A98C5A]" : "text-neutral-400"}`} />
              </button>
            </nav>

            <div className="border-t border-[#E5DFD5] pt-4 mt-2">
              <div className="bg-[#FAF7F2] border border-[#E5DFD5]/40 rounded-xl p-3 text-[10px] font-mono text-neutral-500 space-y-1.5">
                <span className="text-[#A98C5A] uppercase border-b border-[#E5DFD5]/30 pb-0.5 block font-bold">Node Integrity Scan</span>
                <div className="flex justify-between items-center text-[9px] font-mono font-medium">
                  <span>Montreal Tunnel</span>
                  <span className="text-emerald-700 font-bold font-mono">100% ONLINE</span>
                </div>
                <div className="flex justify-between items-center text-[9px] font-mono font-medium">
                  <span>AES Isolation</span>
                  <span className="text-emerald-700 font-bold font-mono">SECURE</span>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* CONTAINER VIEWPORTS PANEL */}
        <main className="flex-1 min-w-0 bg-white border border-[#E5DFD5] rounded-2xl shadow-sm overflow-hidden flex flex-col justify-between min-h-[600px] relative">
          
          <div className="p-6 md:p-8 space-y-8">
            <AnimatePresence mode="wait">
              
              {/* SECTION 1: TOTAL WEALTH ECOSYSTEM */}
              {activeTab === "ecosystem" && (
                <motion.div
                  key="tab-ecosystem"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-8"
                  id="tab-ecosystem-section"
                >
                  <div className="border-b border-[#E5DFD5] pb-5">
                    <span className="text-[10px] font-mono tracking-widest text-[#A98C5A] block uppercase font-bold">Assets Under Governance (AUG)</span>
                    <h2 className="text-3xl font-display font-light text-[#2A4034] tracking-tight mt-1">Total Wealth Ecosystem</h2>
                  </div>

                  {/* HERO TYPOGRAPHY & RATIO */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                    
                    <div className="lg:col-span-5 bg-[#FCFAF5] border border-[#E5DFD5] p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between h-[150px] shadow-sm">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-[radial-gradient(circle_at_top_right,rgba(169,140,90,0.04),transparent_50%)] pointer-events-none" />
                      <div>
                        <span className="text-[9px] font-mono uppercase text-slate-400 block font-bold">Consolidated Wealth Asset Value</span>
                        <span className="text-4xl md:text-5xl font-display font-light text-[#2A4034] tracking-tight block mt-2 select-all font-semibold">
                          ${totalNetWorth.toLocaleString()}
                        </span>
                      </div>
                      <div className="text-[9.5px] font-mono text-[#A98C5A] flex items-center gap-1 mt-2 font-medium">
                        <TrendingUp className="h-3.5 w-3.5" />
                        <span>Aggregated Real-time Sovereign Assets</span>
                      </div>
                    </div>

                    <div className="lg:col-span-7 bg-white border border-[#E5DFD5] p-6 rounded-2xl flex flex-col justify-between h-[150px] shadow-sm">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-xs font-mono">
                          <span className="text-slate-500 font-bold uppercase tracking-wider text-[9.5px]">Sovereignty Threshold Progress</span>
                          <span className="text-[#A98C5A] font-bold">${liquidAssets.toLocaleString()} / ${thresholdGoal.toLocaleString()}</span>
                        </div>
                        
                        {/* LINEAR PROGRESS BAR */}
                        <div className="h-2.5 bg-[#FAF7F2] border border-[#E5DFD5] rounded-full overflow-hidden relative">
                          <motion.div 
                            className="h-full bg-gradient-to-r from-[#2A4034] to-[#A98C5A]"
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercent}%` }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                          />
                        </div>
                      </div>

                      <div className="flex items-start gap-2 pt-2 border-t border-[#E5DFD5]/40 text-[10.5px] text-slate-500 leading-normal font-sans">
                        <HelpCircle className="h-4 w-4 text-[#A98C5A] shrink-0 mt-0.5" />
                        <span>
                          Current liquid assets sit at <strong>{progressPercent}%</strong> of your mathematically defined <strong>Sovereignty Threshold</strong> goal. Upon crossing, automated capital security triggers will route core reserve locks to your Sovereign Legacy vault.
                        </span>
                      </div>
                    </div>

                  </div>

                  {/* FOUR STOREHOUSES */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Compass className="h-4.5 w-4.5 text-[#A98C5A]" />
                      <h3 className="text-xs font-mono text-slate-500 tracking-wider uppercase font-bold">The Four Core Global Storehouses</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      
                      {/* Card 1: Liquidity */}
                      <div className="bg-[#FAF9F5] border border-[#E5DFD5] p-4.5 rounded-xl flex flex-col justify-between h-[150px] hover:border-[#A98C5A] transition-all group duration-150 shadow-sm hover:shadow-md">
                        <div>
                          <div className="flex justify-between items-center">
                            <span className="text-[9px] font-mono tracking-wider font-bold text-slate-400 uppercase">Storehouse I</span>
                            <span className="p-1 px-1.5 bg-neutral-100 text-[8px] font-mono rounded text-slate-500 font-semibold uppercase">Liquid</span>
                          </div>
                          <h4 className="text-xs font-sans font-bold text-[#2A4034] mt-2 group-hover:text-[#A98C5A] duration-150">
                            Liquidity Reserve
                          </h4>
                          <p className="text-[10px] text-slate-400 leading-normal mt-1 font-sans">
                            Instant cash reserves and decoupled safe assets.
                          </p>
                        </div>
                        <span className="text-lg font-mono font-bold text-[#2A4034] mt-2 block border-t border-[#E5DFD5]/60 pt-2 text-right">
                          $450,000
                        </span>
                      </div>

                      {/* Card 2: Strategic */}
                      <div className="bg-[#FAF9F5] border border-[#E5DFD5] p-4.5 rounded-xl flex flex-col justify-between h-[150px] hover:border-[#A98C5A] transition-all group duration-150 shadow-sm hover:shadow-md">
                        <div>
                          <div className="flex justify-between items-center">
                            <span className="text-[9px] font-mono tracking-wider font-bold text-slate-400 uppercase">Storehouse II</span>
                            <span className="p-1 px-1.5 bg-[#FAF3E5] text-[8px] font-mono rounded text-[#A98C5A] font-semibold uppercase">Growth</span>
                          </div>
                          <h4 className="text-xs font-sans font-bold text-[#2A4034] mt-2 group-hover:text-[#A98C5A] duration-150">
                            Strategic Growth
                          </h4>
                          <span className="text-[8px] font-mono text-[#A98C5A] tracking-wider block font-bold uppercase mt-0.5">"The Vineyard"</span>
                          <p className="text-[10px] text-slate-400 leading-normal mt-1 font-sans">
                            Illiquid startup assets, private equity real-estate enclaves.
                          </p>
                        </div>
                        <span className="text-lg font-mono font-bold text-[#2A4034] mt-2 block border-t border-[#E5DFD5]/60 pt-2 text-right">
                          $2,100,000
                        </span>
                      </div>

                      {/* Card 3: Philanthropic */}
                      <div className="bg-[#FAF9F5] border border-[#E5DFD5] p-4.5 rounded-xl flex flex-col justify-between h-[150px] hover:border-[#A98C5A] transition-all group duration-150 shadow-sm hover:shadow-md">
                        <div>
                          <div className="flex justify-between items-center">
                            <span className="text-[9px] font-mono tracking-wider font-bold text-slate-400 uppercase">Storehouse III</span>
                            <span className="p-1 px-1.5 bg-neutral-100 text-[8px] font-mono rounded text-slate-500 font-semibold uppercase">Giving</span>
                          </div>
                          <h4 className="text-xs font-sans font-bold text-[#2A4034] mt-2 group-hover:text-[#A98C5A] duration-150">
                            Philanthropic Trust
                          </h4>
                          <p className="text-[10px] text-slate-400 leading-normal mt-1 font-sans">
                            Donor-advised funds managed under custom dynastic rules.
                          </p>
                        </div>
                        <span className="text-lg font-mono font-bold text-[#2A4034] mt-2 block border-t border-[#E5DFD5]/60 pt-2 text-right">
                          $500,000
                        </span>
                      </div>

                      {/* Card 4: Legacy */}
                      <div className="bg-[#FAF9F5] border border-[#E5DFD5] p-4.5 rounded-xl flex flex-col justify-between h-[150px] hover:border-[#A98C5A] transition-all group duration-150 shadow-sm hover:shadow-md">
                        <div>
                          <div className="flex justify-between items-center">
                            <span className="text-[9px] font-mono tracking-wider font-bold text-slate-400 uppercase">Storehouse IV</span>
                            <span className="p-1 px-1.5 bg-emerald-50 text-[8px] font-mono rounded text-[#2A4034] font-semibold uppercase">Heritage</span>
                          </div>
                          <h4 className="text-xs font-sans font-bold text-[#2A4034] mt-2 group-hover:text-[#A98C5A] duration-150">
                            Legacy Vault
                          </h4>
                          <p className="text-[10px] text-slate-400 leading-normal mt-1 font-sans">
                            Multi-key trusts shielded within designated offshore structures.
                          </p>
                        </div>
                        <span className="text-lg font-mono font-bold text-[#2A4034] mt-2 block border-t border-[#E5DFD5]/60 pt-2 text-right">
                          $1,200,000
                        </span>
                      </div>

                    </div>
                  </div>

                </motion.div>
              )}

              {/* SECTION 2: THE SOVEREIGNTY CHARTER HUB */}
              {activeTab === "charter" && (
                <motion.div
                  key="tab-charter"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                  id="tab-charter-section"
                >
                  <div className="border-b border-[#E5DFD5] pb-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <span className="text-[10px] font-mono tracking-widest text-[#A98C5A] block uppercase font-bold">Rule Ledger Execution</span>
                      <h2 className="text-3xl font-display font-light text-[#2A4034] tracking-tight mt-1">Sovereignty Charter Hub</h2>
                    </div>
                    
                    <div className="flex items-center gap-2 bg-[#EAF5EC] border border-[#B3D6BB] text-[#2A4034] px-4 py-2 rounded-xl text-xs font-mono font-bold">
                      <span className="h-2 w-2 rounded-full bg-[#2A4034] animate-pulse shrink-0" />
                      <span>Charter Ratified & Locked</span>
                    </div>
                  </div>

                  <p className="text-slate-600 text-xs leading-relaxed max-w-2xl font-sans">
                    The Governance Charter represents your family's ratified, multi-jurisdictional constraints. These rule-sets act as the hard boundaries enforced by our isolated personal wealth engine.
                  </p>

                  {/* Beautiful Read-Only View of Rules */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    <div className="bg-[#FCFAF5] border border-[#E5DFD5] p-5 rounded-xl space-y-2 relative shadow-sm">
                      <div className="flex items-center gap-2 font-mono text-[9.5px] text-[#A98C5A] uppercase tracking-wide font-bold">
                        <span className="h-5 w-5 bg-[#FAF7F2] border border-[#E5DFD5] flex items-center justify-center rounded-full text-xs text-stone-600 font-mono font-bold">I</span>
                        Jurisdictional Shielding Protocol
                      </div>
                      <h4 className="text-xs font-sans font-bold text-[#2A4034] mt-2">Delaware & Nevada Multi-Trust Layers</h4>
                      <p className="text-[11px] text-slate-500 leading-normal font-sans">
                        All core corporate and real-estate subsidiaries are layered into high-privacy asset protection trusts with legal residency decoupling.
                      </p>
                    </div>

                    <div className="bg-[#FCFAF5] border border-[#E5DFD5] p-5 rounded-xl space-y-2 relative shadow-sm">
                      <div className="flex items-center gap-2 font-mono text-[9.5px] text-[#A98C5A] uppercase tracking-wide font-bold">
                        <span className="h-5 w-5 bg-[#FAF7F2] border border-[#E5DFD5] flex items-center justify-center rounded-full text-xs text-stone-600 font-mono font-bold">II</span>
                        The Sovereign Threshold Trigger
                      </div>
                      <h4 className="text-xs font-sans font-bold text-[#2A4034] mt-2">Core 10% Tradeable Reserve Requirement</h4>
                      <p className="text-[11px] text-slate-500 leading-normal font-sans">
                        A strict minimum of 10% of global ledger wealth must be kept in tradeable, physical safe reserve locks to guarantee instant liquidity.
                      </p>
                    </div>

                    <div className="bg-[#FCFAF5] border border-[#E5DFD5] p-5 rounded-xl space-y-2 relative shadow-sm">
                      <div className="flex items-center gap-2 font-mono text-[9.5px] text-[#A98C5A] uppercase tracking-wide font-bold">
                        <span className="h-5 w-5 bg-[#FAF7F2] border border-[#E5DFD5] flex items-center justify-center rounded-full text-xs text-stone-600 font-mono font-bold">III</span>
                        Consensus Multi-Signature Control
                      </div>
                      <h4 className="text-xs font-sans font-bold text-[#2A4034] mt-2">Transfers Exceeding $500k USD Limit</h4>
                      <p className="text-[11px] text-slate-500 leading-normal font-sans">
                        Any tactical or strategic transfer crossing the $500k threshold requires signatures from two independent family office trustees and the personal CFO.
                      </p>
                    </div>

                    <div className="bg-[#FCFAF5] border border-[#E5DFD5] p-5 rounded-xl space-y-2 relative shadow-sm">
                      <div className="flex items-center gap-2 font-mono text-[9.5px] text-[#A98C5A] uppercase tracking-wide font-bold">
                        <span className="h-5 w-5 bg-[#FAF7F2] border border-[#E5DFD5] flex items-center justify-center rounded-full text-xs text-stone-600 font-mono font-bold">IV</span>
                        Montreal Zero PII Shield
                      </div>
                      <h4 className="text-xs font-sans font-bold text-[#2A4034] mt-2">Complete Cryptographic Decoupling</h4>
                      <p className="text-[11px] text-slate-500 leading-normal font-sans">
                        Bi-directional document transfers run inside private enclaves to shield client identity records from open networks and compliance scrapers.
                      </p>
                    </div>

                  </div>

                  <div className="pt-4 border-t border-[#E5DFD5]/40 flex justify-end">
                    <button
                      onClick={() => {
                        setAmendmentText("");
                        setAmendmentStep("compose");
                        setWitnessSignatures({ trustee1: false, trustee2: false, cfo: false });
                        setIsAmendmentModalOpen(true);
                      }}
                      className="px-5 py-3 rounded-xl border border-[#A98C5A]/40 bg-[#FCFAF5] text-xs font-mono font-bold text-[#A98C5A] hover:bg-[#A98C5A]/10 hover:border-[#A98C5A] duration-150 transition-all cursor-pointer flex items-center gap-2 shadow-sm"
                    >
                      <FileSignature className="h-4 w-4" />
                      <span>Request Charter Amendment</span>
                    </button>
                  </div>

                </motion.div>
              )}

              {/* SECTION 3: IN-HOUSE SECURE DRIVE VAULT */}
              {activeTab === "vault" && (
                <motion.div
                  key="tab-vault"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                  id="tab-vault-section"
                >
                  <div className="border-b border-[#E5DFD5] pb-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <span className="text-[10px] font-mono tracking-widest text-[#A98C5A] block uppercase font-bold">Zero-Knowledge Documents Hub</span>
                      <h2 className="text-3xl font-display font-light text-[#2A4034] tracking-tight mt-1">In-House Secure Drive Vault</h2>
                    </div>
                    
                    {/* MONTREAL SECURITY BADGE */}
                    <div className="flex items-center gap-2.5 bg-[#FAF7F2] border border-[#E5DFD5] px-4 py-2.5 rounded-xl font-mono text-xs shadow-sm">
                      <ShieldCheck className="h-4.5 w-4.5 text-[#A98C5A] shrink-0 animate-pulse" />
                      <div className="flex flex-col text-left">
                        <span className="font-bold text-neutral-700">Montreal Lock Active</span>
                        <span className="text-[9px] text-[#A98C5A] font-semibold tracking-wider">PII SHIELD ENABLED</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-slate-600 text-xs leading-relaxed max-w-2xl font-sans">
                    Ingested estate documentation, tax declarations, POA papers, or Capital Calls are buffered through isolated enclaves, stripped of plain-text personal identifying information (PII), and committed to private ledger stores.
                  </p>

                  <div className="space-y-2">
                    <span className="text-[10px] font-mono tracking-wider font-bold text-slate-400 uppercase">Encrypted Document Drop Zone</span>
                    
                    {/* DRAG AND DROP ZONE */}
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-2xl p-8 md:p-12 text-center transition-all duration-150 cursor-pointer ${
                        isDragging 
                          ? "border-[#A98C5A] bg-[#FCFAF5]" 
                          : "border-[#E5DFD5] bg-[#FAF9F5] hover:bg-[#FCFAF5] hover:border-[#A98C5A]/50"
                      }`}
                    >
                      <input 
                        type="file" 
                        ref={fileInputRef}
                        onChange={handleFileSelect}
                        className="hidden" 
                        accept=".pdf,.doc,.docx,.xls,.xlsx"
                      />
                      
                      <div className="flex flex-col items-center justify-center space-y-3">
                        <div className="p-4 bg-white border border-[#E5DFD5] rounded-full shadow-sm text-stone-500 group-hover:text-[#A98C5A]">
                          <Upload className="h-6 w-6 text-neutral-500" />
                        </div>
                        
                        <div className="space-y-1">
                          <p className="text-sm font-sans font-bold text-[#2A4034]">
                            Drag & drop file or click to select
                          </p>
                          <p className="text-xs text-slate-400 font-sans">
                            Securely upload Wills, K-1s, POAs, or Capital Call notices here.
                          </p>
                        </div>

                        <span className="text-[9.5px] font-mono bg-[#EBE5D9] text-neutral-600 px-3 py-1 rounded-lg border border-[#E5DFD5] uppercase tracking-widest font-semibold block">
                          Limit 150MB per document copy
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Simulated Upload Status Bar */}
                  {uploadProgress !== null && (
                    <div className="bg-[#FCFAF5] border border-[#E5DFD5] rounded-xl p-4.5 space-y-3 shadow-inner">
                      <div className="flex justify-between items-center text-xs font-mono">
                        <span className="text-[#A98C5A] uppercase font-bold flex items-center gap-1.5 font-bold">
                          <Clock className="h-4 w-4 animate-spin" />
                          Vault Parsing: {uploadingFileName}
                        </span>
                        <span className="font-bold">{uploadProgress}%</span>
                      </div>
                      
                      <div className="h-2 bg-neutral-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-[#8da096] duration-150 transition-all"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                      <p className="text-[10px] font-mono text-slate-400 text-center">
                        Stripping private labels & allocating cryptographically insulated ledger hashes...
                      </p>
                    </div>
                  )}

                  {/* VAULT INVENTORY CONTAINER */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center border-b border-[#E5DFD5]/70 pb-2">
                      <span className="text-[10.5px] font-mono tracking-wider font-bold text-slate-400 uppercase">Secure Vault Storage Directory</span>
                      <span className="text-xs font-mono text-neutral-400 select-none">Total: {vaultFiles.length} files committed</span>
                    </div>

                    <div className="space-y-2.5">
                      {vaultFiles.map((file) => (
                        <div 
                          key={file.id}
                          className="flex items-center justify-between border border-[#E5DFD5]/70 hover:border-[#A98C5A]/55 bg-[#FAF9F5]/40 hover:bg-white p-4.5 rounded-xl transition-all duration-150"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="p-2.5 bg-[#FAF7F2] border border-[#E5DFD5] text-stone-500 rounded-lg shrink-0">
                              <FileText className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs font-sans font-bold text-[#2A4034] truncate">
                                {file.name}
                              </h4>
                              <div className="flex items-center gap-2 flex-wrap mt-1 text-[9.5px] font-mono text-slate-400">
                                <span>Size: {file.size}</span>
                                <span>•</span>
                                <span>Uploaded: {file.uploadedAt}</span>
                                <span>•</span>
                                <span className="text-[#A98C5A] bg-[#FCFAF5] px-1.5 py-0.2 rounded border border-[#E5DFD5] select-all">
                                  SHA: {file.hash}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[9.5px] font-mono text-emerald-800 bg-[#EAF5EC] border border-[#B3D6BB] font-bold px-2.5 py-1 rounded-lg">
                              Encrypted & Sheltered
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </motion.div>
              )}

              {/* SECTION 4: GOVERNANCE DRIFT REPORTS */}
              {activeTab === "drift" && (
                <motion.div
                  key="tab-drift"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                  id="tab-drift-section"
                >
                  <div className="border-b border-[#E5DFD5] pb-5">
                    <span className="text-[10px] font-mono tracking-widest text-[#A98C5A] block uppercase font-bold">Mathematical Deviation Auditing</span>
                    <h2 className="text-3xl font-display font-light text-[#2A4034] tracking-tight mt-1">Governance Drift Reports</h2>
                  </div>

                  <p className="text-slate-600 text-xs leading-relaxed max-w-2xl font-sans">
                    Our platform executes live, multi-layered audits to detect deviations between your active asset holdings and ratified rules. Human-in-the-loop (HITL) certified specialists evaluate allocations quarterly.
                  </p>

                  <div className="space-y-3.5">
                    
                    {/* Item 1 */}
                    <div className="flex items-center justify-between border border-[#E5DFD5] bg-[#FAF9F5]/40 hover:bg-white p-4.5 rounded-xl transition-all duration-150 group">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="p-2.5 bg-[#FCFAF5] border border-[#E5DFD5] text-stone-500 rounded-lg shrink-0">
                          <CheckCircle className="h-5 w-5 text-emerald-700" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs font-sans font-bold text-[#2A4034] group-hover:text-[#A98C5A] transition-colors">
                            Q3 Governance Drift Report (Verified by Personal CFO)
                          </h4>
                          <p className="text-[10px] font-sans text-slate-400 mt-0.5">
                            Audit compiled across Swiss trusts and Nevada subsidiaries. Zero deviations traced.
                          </p>
                          <div className="flex items-center gap-2 mt-1.5 text-[9.5px] font-mono text-slate-400">
                            <span>Released: Apr 15, 2026</span>
                            <span>•</span>
                            <span>Payload size: 1.8 MB</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 select-none">
                        <span className="text-[9.5px] font-mono bg-[#EAF5EC] text-emerald-800 border border-[#B3D6BB] font-bold px-2.5 py-1 rounded-lg">
                          Clear Audit
                        </span>
                        
                        <button
                          onClick={() => handleDownloadDrift("Q3 Governance Drift Report", "dr-01")}
                          disabled={downloadingId !== null}
                          className="p-2 border border-[#E5DFD5] rounded-xl bg-white text-stone-600 hover:text-[#2A4034] hover:border-[#A98C5A] shadow-sm transition-all cursor-pointer"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Item 2 */}
                    <div className="flex items-center justify-between border border-[#E5DFD5] bg-[#FAF9F5]/40 hover:bg-white p-4.5 rounded-xl transition-all duration-150 group">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="p-2.5 bg-[#FCFAF5] border border-[#E5DFD5] text-stone-500 rounded-lg shrink-0">
                          <CheckCircle className="h-5 w-5 text-emerald-700" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs font-sans font-bold text-[#2A4034] group-hover:text-[#A98C5A] transition-colors">
                            Q2 Governance Drift Report (Verified by Personal CFO)
                          </h4>
                          <p className="text-[10px] font-sans text-slate-400 mt-0.5">
                            Audit of private investment vineyard assets and corporate commitments.
                          </p>
                          <div className="flex items-center gap-2 mt-1.5 text-[9.5px] font-mono text-slate-400">
                            <span>Released: Jan 12, 2026</span>
                            <span>•</span>
                            <span>Payload size: 2.1 MB</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 select-none">
                        <span className="text-[9.5px] font-mono bg-[#EAF5EC] text-emerald-800 border border-[#B3D6BB] font-bold px-2.5 py-1 rounded-lg">
                          Clear Audit
                        </span>
                        
                        <button
                          onClick={() => handleDownloadDrift("Q2 Governance Drift Report", "dr-02")}
                          disabled={downloadingId !== null}
                          className="p-2 border border-[#E5DFD5] rounded-xl bg-white text-stone-600 hover:text-[#2A4034] hover:border-[#A98C5A] shadow-sm transition-all cursor-pointer"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Item 3 */}
                    <div className="flex items-center justify-between border border-[#E5DFD5] bg-[#FAF9F5]/40 hover:bg-white p-4.5 rounded-xl transition-all duration-150 group">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="p-2.5 bg-[#FCFAF5] border border-[#E5DFD5] text-stone-500 rounded-lg shrink-0">
                          <CheckCircle className="h-5 w-5 text-emerald-700" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs font-sans font-bold text-[#2A4034] group-hover:text-[#A98C5A] transition-colors">
                            Q1 Governance Drift Report (Verified by Personal CFO)
                          </h4>
                          <p className="text-[10px] font-sans text-slate-400 mt-0.5">
                            Initial baseline integration audit. Zero legacy metadata leakage.
                          </p>
                          <div className="flex items-center gap-2 mt-1.5 text-[9.5px] font-mono text-slate-400">
                            <span>Released: Oct 08, 2025</span>
                            <span>•</span>
                            <span>Payload size: 1.5 MB</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 select-none">
                        <span className="text-[9.5px] font-mono bg-[#EAF5EC] text-emerald-800 border border-[#B3D6BB] font-bold px-2.5 py-1 rounded-lg">
                          Clear Audit
                        </span>
                        
                        <button
                          onClick={() => handleDownloadDrift("Q1 Governance Drift Report", "dr-03")}
                          disabled={downloadingId !== null}
                          className="p-2 border border-[#E5DFD5] rounded-xl bg-white text-stone-600 hover:text-[#2A4034] hover:border-[#A98C5A] shadow-sm transition-all cursor-pointer"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                  </div>

                  {downloadSuccessMessage && (
                    <div className="bg-[#FAF7F2] border border-[#E5DFD5] p-3 rounded-xl text-xs font-mono text-emerald-800 flex items-center gap-1.5 shadow-inner">
                      <Check className="h-4 w-4 shrink-0" />
                      <span>{downloadSuccessMessage}</span>
                    </div>
                  )}

                  {downloadingId && (
                    <div className="bg-[#FAF7F2] border border-[#E5DFD5] p-3 rounded-xl text-xs font-mono text-slate-600 flex items-center gap-2 shadow-inner">
                      <Clock className="h-4 w-4 text-[#A98C5A] animate-spin shrink-0" />
                      <span>Validating cryptographic key, downloading file...</span>
                    </div>
                  )}

                </motion.div>
              )}

            </AnimatePresence>
          </div>

          {/* PRIVACY FOOTER STATEMENT */}
          <div className="bg-[#FCFAF5] border-t border-[#E5DFD5] p-6 text-center text-[10.5px] tracking-normal leading-normal text-slate-400">
            <span className="font-mono text-[9px] uppercase tracking-wider text-[#A98C5A] block mb-1 font-bold">Montreal Safe Node AG-SOS-Core</span>
            All asset aggregation mappings are processed within isolated Canada storage units. Real-time updates respect non-identifying hash mapping regulations.
          </div>

        </main>
      </div>

      {/* FOOTER */}
      <footer className="border-t border-[#E5DFD5] bg-[#F1EBE0] py-8 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
          <div className="space-y-1.5">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <span className="text-xs text-emerald-900 font-mono tracking-wider font-bold">
                PROSPERWISE CLIENT OFFICE
              </span>
              <span className="text-[9.5px] font-mono bg-white text-stone-500 border border-[#E5DFD5] px-1.5 py-0.5 rounded font-bold">
                Node ID: AG-SOS-1-2
              </span>
            </div>
            <p className="text-[10.1px] text-stone-500 font-mono max-w-lg leading-normal">
              Protocol configurations are logged to the private Montreal enclave ledger. Moving boundaries without verified authorization keys leads to system lockout. Standard client encryption applies throughout the workspace.
            </p>
          </div>

          <div className="text-center md:text-right space-y-1 font-mono">
            <span className="text-[10px] text-[#A98C5A] tracking-wider block uppercase font-bold">
              Isolated Montreal Edge Tunnel
            </span>
            <span className="text-[9px] text-slate-500 block">
              Hash Reference: d03441e5-2203-4ecf (Encrypted Node Status: SECURE)
            </span>
          </div>
        </div>
      </footer>

      {/* AMENDMENT REQUEST MODAL */}
      <AnimatePresence>
        {isAmendmentModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-[#E5DFD5] rounded-xl max-w-lg w-full overflow-hidden shadow-2xl relative"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-[#A98C5A]" />
              
              {/* Header */}
              <div className="p-6 border-b border-[#E5DFD5] flex justify-between items-center bg-[#FCFAF5]/70">
                <div className="flex items-center gap-2">
                  <FileSignature className="h-5 w-5 text-[#A98C5A]" />
                  <h4 className="text-sm font-mono tracking-wider uppercase text-[#2A4034] font-bold">
                    Draft Charter Amendment
                  </h4>
                </div>
                <button
                  onClick={() => setIsAmendmentModalOpen(false)}
                  className="text-stone-400 hover:text-[#2A4034] font-mono text-xs cursor-pointer p-1 font-bold"
                >
                  [Close]
                </button>
              </div>

              {/* Body Content */}
              <div className="p-6 space-y-4">
                {amendmentStep === "compose" && (
                  <form onSubmit={submitAmendmentRequest} className="space-y-4">
                    <p className="text-xs text-slate-500 leading-normal font-sans">
                      Changes proposed to ratified rules mandate legal trustee consensus and multi-key signatures before the isolation system commits updates.
                    </p>

                    <div className="space-y-1">
                      <label className="block text-[9.5px] font-mono uppercase tracking-wider text-slate-400 font-bold mb-1">
                        Amendment Clause Directives
                      </label>
                      <textarea
                        required
                        value={amendmentText}
                        onChange={(e) => setAmendmentText(e.target.value)}
                        placeholder="Draft your amendment here (e.g. increase Storehouse I Cash allocation limits to 15% to buffer capital inflows from operational vineyard exits)..."
                        className="w-full h-32 bg-[#FCFAF5] border border-[#E5DFD5] rounded-xl p-3.5 text-xs font-sans text-neutral-800 placeholder-slate-400 focus:outline-[#8da096] resize-none"
                      />
                    </div>

                    <div className="bg-[#FCFAF5] border border-[#E5DFD5] p-3 text-[10px] font-mono text-slate-500 rounded-lg flex items-start gap-2">
                      <ShieldCheck className="h-4 w-4 text-[#A98C5A] shrink-0 mt-0.5" />
                      <span>Submitting this request triggers automatic secure notifications to both trust designators for digital signature validation.</span>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        className="w-full py-3 bg-[#2A4034] hover:bg-[#1E2E25] text-white text-xs font-mono font-bold tracking-widest uppercase rounded-lg duration-150 cursor-pointer shadow-sm"
                      >
                        Initiate Signature Process
                      </button>
                    </div>
                  </form>
                )}

                {amendmentStep === "signing" && (
                  <div className="py-6 space-y-6 text-center">
                    <div className="w-10 h-10 border-2 border-[#A98C5A] border-t-transparent rounded-full animate-spin mx-auto" />
                    <div className="space-y-1">
                      <p className="text-xs font-mono text-[#A98C5A] uppercase tracking-widest font-bold">Collecting Multi-Key Signatures...</p>
                      <p className="text-[10px] text-slate-400 font-mono">Routing proposed directive block across trusted escrow designees...</p>
                    </div>

                    <div className="max-w-xs mx-auto border border-[#E5DFD5] bg-[#FAF9F5] rounded-xl p-4 text-left font-mono text-xs space-y-2">
                      <div className="flex justify-between items-center text-[10px]">
                        <span>• Trustee 1 Key:</span>
                        <span className={witnessSignatures.trustee1 ? "text-emerald-700 font-bold" : "text-stone-400 animate-pulse"}>
                          {witnessSignatures.trustee1 ? "SIGNED" : "PENDING"}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-[10px]">
                        <span>• Trustee 2 Key:</span>
                        <span className={witnessSignatures.truste2 ? "text-emerald-700 font-bold" : "text-stone-400 animate-pulse"}>
                          {witnessSignatures.truste2 ? "SIGNED" : "PENDING"}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-[10px]">
                        <span>• Personal CFO Key:</span>
                        <span className={witnessSignatures.cfo ? "text-emerald-700 font-bold" : "text-stone-400 animate-pulse"}>
                          {witnessSignatures.cfo ? "SIGNED" : "PENDING"}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {amendmentStep === "success" && (
                  <div className="py-6 text-center space-y-4">
                    <div className="h-12 w-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[#2A4034] flex items-center justify-center mx-auto">
                      <CheckCircle className="h-6 w-6 text-emerald-800" />
                    </div>
                    <div>
                      <h5 className="text-sm font-sans font-bold text-emerald-800">Amendment Proposal Transmitted</h5>
                      <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                        Your proposed amendment has been signed by all three authorized keys and queued on the Montreal secure block ledger. Formal audit compliance checks will run before updating verified threshold parameters.
                      </p>
                    </div>
                    
                    <button
                      onClick={() => setIsAmendmentModalOpen(false)}
                      className="w-full py-2 bg-[#FAF7F2] border border-[#E5DFD5] text-[#2A4034] text-xs font-mono uppercase font-bold rounded-lg duration-150 cursor-pointer hover:bg-neutral-100"
                    >
                      Return to Charter Hub
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SECTION 5: "GEORGIA" AI CONCIERGE FLOATING ELEMENT */}
      <div className="fixed bottom-6 right-6 z-40 select-none">
        
        {/* Chat Widget Toggle Button */}
        <button
          id="georgia_floating_button"
          onClick={() => setIsChatOpen(prev => !prev)}
          className="relative h-14 w-14 rounded-full bg-[#2A4034] hover:bg-[#1E2E25] text-white flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 duration-150 cursor-pointer border border-[#A98C5A]/40 group"
          title="Consult Georgia™ AI transition Specialist"
        >
          {/* Pulse effect */}
          <span className="absolute -inset-0.5 rounded-full bg-[#A98C5A]/25 animate-ping opacity-60 group-hover:block" />
          
          {isChatOpen ? (
            <span className="text-lg font-mono font-bold tracking-widest uppercase">X</span>
          ) : (
            <MessageSquare className="h-6 w-6 text-white" />
          )}
        </button>

        {/* Floating Chat Panel */}
        <AnimatePresence>
          {isChatOpen && (
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.95 }}
              transition={{ type: "spring", damping: 20, stiffness: 300 }}
              className="absolute bottom-16 right-0 w-[350px] sm:w-[400px] h-[500px] bg-white border border-[#E5DFD5] rounded-2xl shadow-2xl overflow-hidden flex flex-col justify-between"
              id="georgia_chat_panel"
            >
              {/* Box Header */}
              <div className="bg-[#2A4034] p-4 text-white border-b border-[#A98C5A]/30 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <div>
                    <h4 className="text-xs font-mono tracking-widest uppercase font-bold text-white">Georgia™</h4>
                    <p className="text-[9px] font-mono text-[#A98C5A] uppercase tracking-wider font-semibold">Secure Vault Concierge</p>
                  </div>
                </div>
                
                <span className="text-[8.5px] font-mono bg-white/10 text-brand-sand border border-white/20 py-0.5 px-2 rounded-lg font-bold select-none text-[#FCFAF5]">
                  Isolated Node Sync
                </span>
              </div>

              {/* Chat Message Ledger */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#FAF9F5]">
                {chatMessages.map((msg) => (
                  <div 
                    key={msg.id}
                    className={`flex flex-col ${msg.sender === "client" ? "items-end" : "items-start"}`}
                  >
                    <div 
                      className={`max-w-[85%] rounded-2xl p-3.5 text-xs text-left leading-relaxed font-sans font-medium ${
                        msg.sender === "client" 
                          ? "bg-[#2A4034] text-white rounded-br-none shadow-sm"
                          : "bg-white border border-[#E5DFD5] text-neutral-800 rounded-bl-none shadow-sm"
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[8px] font-mono text-stone-400 mt-1 px-1">
                      {msg.sender === "georgia" ? "Georgia™ • " : "You • "} {msg.timestamp}
                    </span>
                  </div>
                ))}

                {isGeorgiaTyping && (
                  <div className="flex flex-col items-start select-none">
                    <div className="bg-white border border-[#E5DFD5] rounded-2xl rounded-bl-none p-3 shadow-sm flex items-center gap-1.5 h-10 w-20 justify-center">
                      <span className="h-1.5 w-1.5 bg-stone-400 rounded-full animate-bounce" />
                      <span className="h-1.5 w-1.5 bg-stone-400 rounded-full animate-bounce delay-100" />
                      <span className="h-1.5 w-1.5 bg-stone-400 rounded-full animate-bounce delay-200" />
                    </div>
                  </div>
                )}
                
                <div ref={chatBottomRef} />
              </div>

              {/* Preset prompt helper suggestions */}
              <div className="bg-white border-t border-[#E5DFD5]/40 p-2.5 flex gap-1.5 overflow-x-auto select-none shrink-0 no-scrollbar">
                <button
                  type="button"
                  onClick={() => {
                    setChatInput("When is our next sovereign threshold audit?");
                  }}
                  className="px-2.5 py-1 bg-[#FAF7F2] border border-[#E5DFD5] rounded-full text-[9.5px] font-mono text-stone-600 hover:border-[#A98C5A] whitespace-nowrap transition-colors cursor-pointer"
                >
                  Threshold Progress
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setChatInput("Explain current tax shield provisions.");
                  }}
                  className="px-2.5 py-1 bg-[#FAF7F2] border border-[#E5DFD5] rounded-full text-[9.5px] font-mono text-stone-600 hover:border-[#A98C5A] whitespace-nowrap transition-colors cursor-pointer"
                >
                  Charter Rules
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setChatInput("Is my Montreal Lock active?");
                  }}
                  className="px-2.5 py-1 bg-[#FAF7F2] border border-[#E5DFD5] rounded-full text-[9.5px] font-mono text-stone-600 hover:border-[#A98C5A] whitespace-nowrap transition-colors cursor-pointer"
                >
                  Security Lock
                </button>
              </div>

              {/* Chat Input form */}
              <form 
                onSubmit={handleSendMessage}
                className="bg-white border-t border-[#E5DFD5] p-3 flex gap-2 items-center"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask Georgia a secure question..."
                  className="flex-grow bg-[#FCFAF5] border border-[#E5DFD5] hover:border-[#A98C5A]/40 focus:outline-none focus:border-[#2A4034] rounded-xl px-4.5 py-2 text-xs font-sans text-neutral-800 transition-all font-medium h-10"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim()}
                  className="h-10 w-10 flex items-center justify-center rounded-xl bg-[#2A4034] text-white hover:bg-[#1E2E25] transition-all duration-150 shrink-0 cursor-pointer select-none disabled:bg-[#FAF9F5] disabled:text-stone-300 disabled:border disabled:border-[#E5DFD5]"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>

            </motion.div>
          )}
        </AnimatePresence>

      </div>

    </div>
  );
}
