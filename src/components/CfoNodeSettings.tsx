import React, { useState } from "react";
import { 
  ShieldCheck, 
  Settings, 
  Check, 
  AlertTriangle, 
  RefreshCw, 
  Activity, 
  Lock,
  Clock
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AuditLog {
  id: string;
  timestamp: string;
  event: string;
  severity: "info" | "warning" | "success";
}

export function CfoNodeSettings() {
  const [switches, setSwitches] = useState({
    aesForce: true,
    zkSync: true,
    piiAnonymizer: false,
    liveSync: true
  });

  const [alertLevel, setAlertLevel] = useState<"high" | "standard" | "reduced">("standard");

  const [logs, setLogs] = useState<AuditLog[]>([
    { id: "log-1", timestamp: "Sat May 23 11:24:02", event: "Perplexity AI API premium transaction interdicted - credit status check", severity: "warning" },
    { id: "log-2", timestamp: "Sat May 23 11:20:15", event: "Standard UTC Node audit completed successfully - integrity: 99.8%", severity: "success" },
    { id: "log-3", timestamp: "Fri May 22 17:01:45", event: "George Sterling Singapore VCC escrow vault variables sealed under SHA-256", severity: "info" },
    { id: "log-4", timestamp: "Fri May 22 11:00:22", event: "Erica Pilcher Canadian PAC TFSA discontinue staging file submitted", severity: "info" }
  ]);

  const [simulatingLog, setSimulatingLog] = useState(false);

  const triggerSimulationSync = () => {
    setSimulatingLog(true);
    setTimeout(() => {
      const newL: AuditLog = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString("en-US", { hour12: false }) + " UTC",
        event: "Advisory fee schedule audit initialized. Integrity tokens updated on mainnet.",
        severity: "success"
      };
      setLogs([newL, ...logs]);
      setSimulatingLog(false);
    }, 1500);
  };

  const handleToggleSwitch = (key: keyof typeof switches) => {
    setSwitches(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-8 text-left">
      <div className="border-b border-[#E9E1D2] pb-5">
        <h2 className="text-xl font-display font-semibold tracking-tight text-[#2A4034] flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#A98C5A]" /> CFO Node Security & Compliance Desk
        </h2>
        <p className="text-stone-500 text-xs mt-1">
          Configure physical ledger enclaves, adjust compliance verification routines, and inspect local logs.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Left Column Settings checklist */}
        <div className="md:col-span-6 bg-white border border-[#EBE6DC] rounded-2xl p-5 space-y-6 shadow-xs">
          <span className="text-xs font-mono text-stone-500 uppercase tracking-widest font-bold block">
            Node Staging Checklists
          </span>

          <div className="space-y-4">
            {/* Switch 1: force AES */}
            <div className="flex items-center justify-between p-3.5 bg-[#FAF8F5]/50 border border-[#E9E1D2]/80 rounded-xl">
              <div>
                <span className="text-xs font-sans font-bold text-stone-850 leading-none">Force AES-256 Vault Encryption</span>
                <span className="text-[10px] text-stone-400 font-sans block mt-1">Requires local hardware enclave tokens</span>
              </div>

              <button
                onClick={() => handleToggleSwitch("aesForce")}
                className={`h-5 w-10.5 rounded-full p-0.5 transition-colors cursor-pointer ${
                  switches.aesForce ? "bg-[#2A4034]" : "bg-stone-200"
                }`}
              >
                <div className={`h-4 w-4 bg-white rounded-full shadow-xs duration-200 transition-transform ${
                  switches.aesForce ? "translate-x-5.5" : "translate-x-0"
                }`} />
              </button>
            </div>

            {/* Switch 2: ZK sync */}
            <div className="flex items-center justify-between p-3.5 bg-[#FAF8F5]/50 border border-[#E9E1D2]/80 rounded-xl">
              <div>
                <span className="text-xs font-sans font-bold text-stone-850 leading-none">ZK Cryptographic Verification</span>
                <span className="text-[10px] text-stone-400 font-sans block mt-1">Conceal absolute valuations from custody observers</span>
              </div>

              <button
                onClick={() => handleToggleSwitch("zkSync")}
                className={`h-5 w-10.5 rounded-full p-0.5 transition-colors cursor-pointer ${
                  switches.zkSync ? "bg-[#2A4034]" : "bg-stone-200"
                }`}
              >
                <div className={`h-4 w-4 bg-white rounded-full shadow-xs duration-200 transition-transform ${
                  switches.zkSync ? "translate-x-5.5" : "translate-x-0"
                }`} />
              </button>
            </div>

            {/* Switch 3: PII anonymity */}
            <div className="flex items-center justify-between p-3.5 bg-[#FAF8F5]/50 border border-[#E9E1D2]/80 rounded-xl">
              <div>
                <span className="text-xs font-sans font-bold text-stone-850 leading-none">PII Anonymization Filter</span>
                <span className="text-[10px] text-stone-400 font-sans block mt-1">Anonymize family names in network logs</span>
              </div>

              <button
                onClick={() => handleToggleSwitch("piiAnonymizer")}
                className={`h-5 w-10.5 rounded-full p-0.5 transition-colors cursor-pointer ${
                  switches.piiAnonymizer ? "bg-[#2A4034]" : "bg-stone-200"
                }`}
              >
                <div className={`h-4 w-4 bg-white rounded-full shadow-xs duration-200 transition-transform ${
                  switches.piiAnonymizer ? "translate-x-5.5" : "translate-x-0"
                }`} />
              </button>
            </div>
          </div>

          {/* Compliance level selections */}
          <div className="space-y-3 pt-3 border-t border-[#FAF7F2]">
            <span className="text-[10px] font-mono text-stone-400 font-bold uppercase block">Compliance Alert Grade</span>
            <div className="grid grid-cols-3 gap-2">
              {["reduced", "standard", "high"].map((level) => (
                <button
                  key={level}
                  onClick={() => setAlertLevel(level as any)}
                  className={`py-2 rounded-xl border text-[10.5px] font-mono font-bold uppercase cursor-pointer transition-colors ${
                    alertLevel === level 
                      ? "bg-[#A98C5A] text-white border-[#A98C5A]" 
                      : "bg-white text-stone-600 border-[#EBEBEB] hover:bg-stone-50"
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column Compliance logs */}
        <div className="md:col-span-6 bg-white border border-[#EBE6DC] rounded-2xl p-5 space-y-4 shadow-xs">
          <div className="flex justify-between items-center pb-2 border-b border-[#FAF7F2]">
            <span className="text-xs font-mono text-stone-500 uppercase tracking-widest font-bold">
              Secure Ledger Node Logs
            </span>

            <button
              onClick={triggerSimulationSync}
              disabled={simulatingLog}
              className="text-xs font-mono font-bold text-[#A98C5A] hover:underline flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`h-3 w-3 ${simulatingLog ? "animate-spin" : ""}`} />
              <span>Verify Node Consistency</span>
            </button>
          </div>

          <div className="space-y-3 max-h-[360px] overflow-y-auto scrollbar-thin">
            {logs.map((item) => (
              <div 
                key={item.id} 
                className={`p-3 rounded-xl border text-xs text-stone-700 font-mono text-left leading-normal space-y-1.5 ${
                  item.severity === "warning" 
                    ? "bg-amber-50/40 border-amber-200" 
                    : item.severity === "success"
                    ? "bg-emerald-50/30 border-emerald-200"
                    : "bg-[#FCFAF7] border-slate-200"
                }`}
              >
                <div className="flex justify-between items-center text-[10px] text-stone-400">
                  <span className="font-semibold flex items-center gap-1 text-[#A98C5A]">
                    <Clock className="h-2.5 w-2.5" />
                    {item.timestamp}
                  </span>
                  <span className={`text-[8px] font-bold uppercase px-1 rounded ${
                    item.severity === "warning" 
                      ? "text-amber-800 bg-amber-100" 
                      : item.severity === "success" 
                      ? "text-emerald-800 bg-emerald-100"
                      : "text-stone-500 bg-stone-100"
                  }`}>
                    {item.severity}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-[#2A4034]">{item.event}</p>
              </div>
            ))}
          </div>

          <p className="text-[10px] text-stone-400 font-mono italic block text-center pt-2">
            Audit logs are encrypted locally and routed via proxy shielding.
          </p>
        </div>
      </div>
    </div>
  );
}
