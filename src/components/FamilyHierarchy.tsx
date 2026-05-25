import React, { useState } from "react";
import { 
  Users, 
  Home, 
  User, 
  ChevronRight, 
  ChevronDown, 
  Lock, 
  Unlock, 
  PlusCircle, 
  Edit3, 
  Info,  
  Layers,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { FamilyNode, HouseholdNode, ClientNode } from "../types";
import { FAMILY_HIERARCHY } from "../data";

export function FamilyHierarchy() {
  const [familyData, setFamilyData] = useState<FamilyNode>(FAMILY_HIERARCHY);
  
  // Navigation & details interaction
  const [selectedEntity, setSelectedEntity] = useState<{
    type: "family" | "household" | "client";
    id: string;
    parentId?: string;
  }>({ type: "family", id: "fam-01" });

  const [expandedHouseholds, setExpandedHouseholds] = useState<Record<string, boolean>>({
    "hh-01": true,
    "hh-02": true,
    "hh-03": true
  });

  // Modal / Form triggers for dynamic creation
  const [isAddHouseholdOpen, setIsAddHouseholdOpen] = useState(false);
  const [isAddClientOpen, setIsAddClientOpen] = useState(false);
  const [isEditClientOpen, setIsEditClientOpen] = useState(false);

  // Form states
  const [newHhName, setNewHhName] = useState("");
  const [newHhLocation, setNewHhLocation] = useState("");

  const [targetHhId, setTargetHhId] = useState("");
  const [newCliName, setNewCliName] = useState("");
  const [newCliRole, setNewCliRole] = useState("");
  const [newCliEmail, setNewCliEmail] = useState("");
  const [newCliAum, setNewCliAum] = useState("$250,000");
  const [newCliJurisdiction, setNewCliJurisdiction] = useState("United States (Delaware Trust)");
  const [newCliUnlocked, setNewCliUnlocked] = useState(false);

  const [editCliName, setEditCliName] = useState("");
  const [editCliRole, setEditCliRole] = useState("");
  const [editCliAum, setEditCliAum] = useState("");
  const [editCliJurisdiction, setEditCliJurisdiction] = useState("");
  const [editCliUnlocked, setEditCliUnlocked] = useState(false);

  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  const toggleHousehold = (id: string) => {
    setExpandedHouseholds(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleEntitySelect = (type: "family" | "household" | "client", id: string, parentId?: string) => {
    setSelectedEntity({ type, id, parentId });
  };

  // Logic to locate active selection details
  const getSelectedEntityDetails = () => {
    if (selectedEntity.type === "family") {
      const totalClients = familyData.households.reduce((acc, h) => acc + h.clients.length, 0);
      return {
        title: familyData.name,
        subtitle: "Sovereign Trust Family Estate",
        typeLabel: "Family Office Root Node",
        details: [
          { label: "Asset Hierarchy Level", value: "Root Level (Tier 1)" },
          { label: "Households Registered", value: `${familyData.households.length} Households` },
          { label: "Active Beneficiaries", value: `${totalClients} Members` },
          { label: "Primary Sovereign Ledger", value: "Montreal Cryptographic Mainnet" }
        ],
        rawNode: familyData
      };
    } else if (selectedEntity.type === "household") {
      const hh = familyData.households.find(h => h.id === selectedEntity.id);
      if (!hh) return null;
      return {
        title: hh.name,
        subtitle: hh.location,
        typeLabel: "Household Hub Node",
        details: [
          { label: "Hierarchy Layer", value: "Mid-level Aggregation" },
          { label: "Branch Jurisdiction", value: hh.location },
          { label: "Account Members count", value: `${hh.clients.length} Clients` },
          { label: "Vesting State", value: "Sovereign Multi-Key Authorization" }
        ],
        rawNode: hh
      };
    } else {
      const hh = familyData.households.find(h => h.id === selectedEntity.parentId);
      const cli = hh?.clients.find(c => c.id === selectedEntity.id);
      if (!cli) return null;
      return {
        title: cli.name,
        subtitle: cli.role,
        typeLabel: "Client Estate Account Node",
        details: [
          { label: "Family Role", value: cli.role },
          { label: "Sovereign Identity Reference", value: cli.email || "N/A (Cold-vault anonymous)" },
          { label: "Asset Signature Value", value: cli.aumLabel },
          { label: "Regulatory Jurisdiction", value: cli.jurisdiction },
          { label: "Authorization State", value: cli.isUnlocked ? "Unlocked & Active (R/W)" : "Security Sealed (Cold Vault Lock)" }
        ],
        rawNode: cli
      };
    }
  };

  const selectedDetails = getSelectedEntityDetails();

  // Handlers for dynamic creation & editing
  const handleAddHouseholdSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHhName.trim() || !newHhLocation.trim()) return;

    const newHh: HouseholdNode = {
      id: `hh-${Date.now()}`,
      name: newHhName,
      location: newHhLocation,
      clients: []
    };

    setFamilyData(prev => ({
      ...prev,
      households: [...prev.households, newHh]
    }));

    setSelectedEntity({ type: "household", id: newHh.id });
    setExpandedHouseholds(prev => ({ ...prev, [newHh.id]: true }));

    setNewHhName("");
    setNewHhLocation("");
    setIsAddHouseholdOpen(false);
    triggerAlert("Dynamic Sovereign Household registry committed successfully to current session.");
  };

  const handleAddClientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetHhId || !newCliName.trim() || !newCliRole.trim()) return;

    const newCli: ClientNode = {
      id: `cli-${Date.now()}`,
      name: newCliName,
      role: newCliRole,
      email: newCliEmail.trim() || undefined,
      aumLabel: newCliAum,
      jurisdiction: newCliJurisdiction,
      isUnlocked: newCliUnlocked
    };

    setFamilyData(prev => ({
      ...prev,
      households: prev.households.map(hh => {
        if (hh.id === targetHhId) {
          return {
            ...hh,
            clients: [...hh.clients, newCli]
          };
        }
        return hh;
      })
    }));

    setSelectedEntity({ type: "client", id: newCli.id, parentId: targetHhId });

    setNewCliName("");
    setNewCliRole("");
    setNewCliEmail("");
    setNewCliAum("$250,000");
    setNewCliUnlocked(false);
    setIsAddClientOpen(false);
    triggerAlert("Dynamic Client Node provisioned and integrated under specified Household hierarchy.");
  };

  const handleStartEditClient = () => {
    if (selectedEntity.type !== "client" || !selectedEntity.parentId) return;
    const hh = familyData.households.find(h => h.id === selectedEntity.parentId);
    const cli = hh?.clients.find(c => c.id === selectedEntity.id);
    if (!cli) return;

    setEditCliName(cli.name);
    setEditCliRole(cli.role);
    setEditCliAum(cli.aumLabel);
    setEditCliJurisdiction(cli.jurisdiction);
    setEditCliUnlocked(cli.isUnlocked);
    setIsEditClientOpen(true);
  };

  const handleEditClientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedEntity.type !== "client" || !selectedEntity.parentId) return;

    setFamilyData(prev => ({
      ...prev,
      households: prev.households.map(hh => {
        if (hh.id === selectedEntity.parentId) {
          return {
            ...hh,
            clients: hh.clients.map(cli => {
              if (cli.id === selectedEntity.id) {
                return {
                  ...cli,
                  name: editCliName,
                  role: editCliRole,
                  aumLabel: editCliAum,
                  jurisdiction: editCliJurisdiction,
                  isUnlocked: editCliUnlocked
                };
              }
              return cli;
            })
          };
        }
        return hh;
      })
    }));

    setIsEditClientOpen(false);
    triggerAlert("Client node registry modified and updated in private session.");
  };

  const handleToggleAuthorizationStatus = () => {
    if (selectedEntity.type !== "client" || !selectedEntity.parentId) return;
    
    const hh = familyData.households.find(h => h.id === selectedEntity.parentId);
    const cli = hh?.clients.find(c => c.id === selectedEntity.id);
    if (!cli) return;

    // Simulate warning for other dynasty members
    if (!cli.isUnlocked && cli.email !== "rolf@prosperwise.ca") {
      triggerAlert("SECURITY WATCHDOG: Unlocking secondary family nodes requires Tier 1/2 Multi-Key sovereign quorum verification.");
      return;
    }

    setFamilyData(prev => ({
      ...prev,
      households: prev.households.map(h => {
        if (h.id === selectedEntity.parentId) {
          return {
            ...h,
            clients: h.clients.map(c => {
              if (c.id === selectedEntity.id) {
                return { ...c, isUnlocked: !c.isUnlocked };
              }
              return c;
            })
          };
        }
        return h;
      })
    }));

    triggerAlert(`Sovereign authorization state changed to ${!cli.isUnlocked ? "UNLOCKED & DYNAMIC" : "SEALED COLD VAULT"}.`);
  };

  const triggerAlert = (msg: string) => {
    setAlertMessage(msg);
    setTimeout(() => {
      setAlertMessage(null);
    }, 4500);
  };

  return (
    <section className="bg-white border border-brand-sand rounded-2xl p-6 md:p-8 space-y-6 shadow-sm relative">
      
      {/* Delicate horizontal gold bar */}
      <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-brand-gold/40 to-transparent" />

      {/* Header Panel */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-brand-sand">
        <div>
          <span className="text-[9.5px] uppercase font-mono tracking-widest text-[#A98C5A] flex items-center gap-1.5 mb-1 font-bold">
            <Layers className="h-3.5 w-3.5" />
            Family Estate Structure Node Explorer
          </span>
          <h3 className="text-lg md:text-xl font-display font-light text-brand-green tracking-tight font-semibold">
            Household & Beneficiary Hierarchy Directory
          </h3>
          <p className="text-[10px] text-slate-500 font-mono mt-0.5">
            Path Specs: Family Root ➔ Household Aggregator ➔ Client Allocation Node
          </p>
        </div>

        {/* Dynamic Controls */}
        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => setIsAddHouseholdOpen(true)}
            className="px-3.5 py-1.5 rounded-xl bg-white border border-brand-sand hover:bg-[#F0ECE4]/40 text-brand-green duration-150 text-xs font-mono flex items-center gap-1.5 cursor-pointer font-bold"
          >
            <PlusCircle className="h-3.5 w-3.5 text-brand-gold" />
            <span>+ Household</span>
          </button>
          
          <button
            onClick={() => {
              if (familyData.households.length === 0) {
                triggerAlert("Error: Please register at least one household first.");
                return;
              }
              setTargetHhId(familyData.households[0].id);
              setIsAddClientOpen(true);
            }}
            className="px-3.5 py-1.5 rounded-xl bg-white border border-brand-sand hover:bg-[#F0ECE4]/40 text-brand-green duration-150 text-xs font-mono flex items-center gap-1.5 cursor-pointer font-bold"
          >
            <PlusCircle className="h-3.5 w-3.5 text-brand-gold" />
            <span>+ Member Node</span>
          </button>
        </div>
      </div>

      {/* Interactive alert banners */}
      <AnimatePresence>
        {alertMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="p-3 bg-[#F0ECE4] border border-brand-sand text-brand-green rounded-xl text-xs font-mono flex items-center gap-2 shadow-inner"
          >
            <Info className="h-4 w-4 shrink-0 text-brand-gold animate-bounce" />
            <span className="flex-1 text-brand-text font-semibold">{alertMessage}</span>
            <button onClick={() => setAlertMessage(null)} className="text-slate-500 hover:text-brand-green font-mono p-1">
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Explorer Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Tree column */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Family root parent card */}
          <div 
            onClick={() => handleEntitySelect("family", "fam-01")}
            className={`p-4 rounded-xl border transition-all cursor-pointer ${
              selectedEntity.type === "family"
                ? "bg-brand-gold/15 border-brand-gold shadow-sm"
                : "bg-brand-base border-brand-sand/70 hover:bg-[#F0ECE4]/30"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-[#F0ECE4] border border-brand-sand text-brand-gold">
                  <Users className="h-5 w-5 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-brand-green tracking-wide uppercase font-sans">
                      {familyData.name}
                    </span>
                    <span className="text-[8px] font-mono bg-brand-green text-white px-1.5 py-0.5 rounded uppercase tracking-wider font-bold">
                      Root Sovereign
                    </span>
                  </div>
                  <span className="text-[9.5px] text-slate-500 font-mono block mt-0.5">
                    Multi-jurisdiction estate structures allocated
                  </span>
                </div>
              </div>
              <ChevronDown className="h-4 w-4 text-brand-green" />
            </div>
          </div>

          {/* Connective lineage map line */}
          <div className="pl-6 space-y-4 border-l border-brand-sand/80 ml-7 py-2 relative">
            
            {familyData.households.map((hh) => (
              <div key={hh.id} className="space-y-3 relative">
                
                {/* Connector line anchor */}
                <div className="absolute top-6 -left-6 w-6 border-t border-brand-sand/80" />

                {/* Household container card */}
                <div 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEntitySelect("household", hh.id);
                  }}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    selectedEntity.type === "household" && selectedEntity.id === hh.id
                      ? "bg-[#F0ECE4] border-brand-gold shadow-xs"
                      : "bg-brand-base/40 border-brand-sand hover:bg-[#F0ECE4]/20"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleHousehold(hh.id);
                        }}
                        className="p-1 rounded hover:bg-[#F0ECE4] duration-150 text-slate-500 hover:text-brand-green cursor-pointer transition-colors"
                      >
                        {expandedHouseholds[hh.id] ? (
                          <ChevronDown className="h-4 w-4 text-brand-gold" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-brand-sand" />
                        )}
                      </button>

                      <div className="p-1.5 rounded-lg bg-white border border-brand-sand text-brand-green">
                        <Home className="h-4 w-4" />
                      </div>
                      
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-sans font-bold text-brand-green">
                            {hh.name}
                          </h4>
                          <span className="text-[8.5px] font-mono text-brand-gold bg-[#F0ECE4] border border-brand-sand px-1.5 py-0.5 rounded font-bold">
                            {hh.location}
                          </span>
                        </div>
                        <span className="text-[9px] font-mono text-slate-500 block">
                          Estate Registry Sub-Allocation Node
                        </span>
                      </div>
                    </div>

                    <span className="text-[9.5px] font-mono text-brand-green bg-[#F0ECE4] px-2.5 py-1 rounded-md border border-brand-sand font-bold uppercase shrink-0">
                      {hh.clients.length} Nodes
                    </span>
                  </div>
                </div>

                {/* Nested Clients (Leaf nodes of directory) */}
                <AnimatePresence>
                  {expandedHouseholds[hh.id] && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="pl-6 pb-1 space-y-2.5 border-l border-brand-sand ml-6 relative"
                    >
                      {hh.clients.length === 0 ? (
                        <div className="text-[9.5px] font-mono text-slate-400 py-1 pl-4">
                          [No active member client nodes registered under this household]
                        </div>
                      ) : (
                        hh.clients.map((cli) => {
                          const isSelected = selectedEntity.type === "client" && selectedEntity.id === cli.id;
                          return (
                            <div key={cli.id} className="relative">
                              {/* Horizontal list connector */}
                              <div className="absolute top-5.5 -left-6 w-6 border-t border-brand-sand" />

                              <div
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEntitySelect("client", cli.id, hh.id);
                                }}
                                className={`p-3 rounded-xl border transition-all cursor-pointer ${
                                  isSelected
                                    ? "bg-brand-gold/15 border-brand-gold"
                                    : "bg-white border-brand-sand/70 hover:bg-brand-base"
                                }`}
                              >
                                <div className="flex items-center justify-between gap-4">
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <div className={`p-1.5 rounded-full ${
                                      cli.isUnlocked 
                                        ? "bg-emerald-500/10 border border-emerald-500/20 text-brand-green" 
                                        : "bg-brand-gold/10 border border-brand-gold/20 text-brand-gold"
                                    }`}>
                                      <User className="h-3.5 w-3.5" />
                                    </div>
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="text-xs font-sans font-bold text-brand-green truncate">
                                          {cli.name}
                                        </span>
                                        {cli.email === "rolf@prosperwise.ca" && (
                                          <span className="text-[8px] font-mono bg-brand-green text-white px-1.5 py-0.5 rounded border border-brand-green font-bold shadow-sm">
                                            Current Host Node
                                          </span>
                                        )}
                                      </div>
                                      <div className="flex items-center gap-2 font-mono text-[9px] text-slate-400 mt-0.5">
                                        <span className="truncate font-semibold">{cli.role}</span>
                                        <span>•</span>
                                        <span className="truncate font-semibold">{cli.jurisdiction}</span>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0">
                                    <span className={`text-[9.5px] font-mono font-bold uppercase px-2 py-0.5 rounded-md ${
                                      cli.isUnlocked 
                                        ? "text-emerald-600 bg-emerald-50/80 border border-emerald-200" 
                                        : "text-slate-500 bg-[#F0ECE4] border border-brand-sand"
                                    }`}>
                                      {cli.aumLabel}
                                    </span>
                                    {cli.isUnlocked ? (
                                      <Unlock className="h-3.5 w-3.5 text-emerald-500" title="Signatures Authenticated (R/W)" />
                                    ) : (
                                      <Lock className="h-3.5 w-3.5 text-brand-gold" title="Sealed Dynasty Node" />
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

              </div>
            ))}

          </div>

        </div>

        {/* Right Inspector column */}
        <div className="lg:col-span-5">
          {selectedDetails ? (
            <div className="bg-white border border-brand-sand rounded-xl overflow-hidden shadow-sm relative">
              
              {/* Premium Top glow Accent */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-brand-gold" />

              <div className="p-5 border-b border-brand-sand bg-gradient-to-b from-[#F0ECE4]/30 to-transparent text-left">
                <span className="text-[8.5px] font-mono uppercase text-[#A98C5A] tracking-widest font-bold">
                  {selectedDetails.typeLabel}
                </span>
                <h4 className="text-sm font-sans font-bold text-brand-green tracking-wide mt-1">
                  {selectedDetails.title}
                </h4>
                <p className="text-[10px] font-mono text-slate-500 font-semibold">
                  {selectedDetails.subtitle}
                </p>
              </div>

              {/* Inspector specs parameters */}
              <div className="p-5 space-y-4">
                <div className="space-y-2">
                  {selectedDetails.details.map((detail, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs pb-2 border-b border-brand-sand last:border-0 last:pb-0">
                      <span className="font-mono text-slate-400 font-semibold">{detail.label}</span>
                      <span className="font-sans font-bold text-brand-green text-right">{detail.value}</span>
                    </div>
                  ))}
                </div>

                {/* Ledger hashes */}
                <div className="bg-[#F0ECE4]/60 p-3 rounded-xl border border-brand-sand font-mono text-[9px] text-[#A98C5A] space-y-1 text-left shadow-inner">
                  <div className="flex justify-between font-semibold">
                    <span>Cryptographic ID hash</span>
                    <span className="text-slate-600 select-all font-bold">integrity:{selectedEntity.id}</span>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <span>Verification Signature</span>
                    <span className="text-brand-green font-bold">Decoupled OK (100% Verified)</span>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <span>Active Gateway</span>
                    <span className="text-slate-600 font-bold">Montreal Node Cluster #5</span>
                  </div>
                </div>

                {/* Action buttons inside inspector */}
                <div className="space-y-2 pt-1">
                  {selectedEntity.type === "client" && (
                    <>
                      <button
                        onClick={handleToggleAuthorizationStatus}
                        className="w-full py-2 bg-brand-base hover:bg-[#F0ECE4] border border-brand-sand text-brand-green rounded-xl text-[10.5px] font-mono uppercase font-bold tracking-wider flex items-center justify-center gap-1.5 duration-150 transition-colors cursor-pointer"
                      >
                        {selectedDetails.rawNode.isUnlocked ? (
                          <>
                            <Lock className="h-3.5 w-3.5 text-brand-gold animate-pulse" />
                            <span>Seal Dynamic Access</span>
                          </>
                        ) : (
                          <>
                            <Unlock className="h-3.5 w-3.5 text-emerald-500" />
                            <span>Verify Custody Signatures</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={handleStartEditClient}
                        className="w-full py-2 bg-brand-green hover:bg-brand-green/90 text-white rounded-xl text-[10.5px] font-mono uppercase tracking-wider font-bold flex items-center justify-center gap-1.5 duration-150 cursor-pointer shadow-sm"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Edit Client Parameters</span>
                      </button>
                    </>
                  )}

                  {selectedEntity.type === "household" && (
                    <button
                      onClick={() => {
                        setTargetHhId(selectedEntity.id);
                        setIsAddClientOpen(true);
                      }}
                      className="w-full py-2 bg-brand-green hover:bg-brand-green/90 text-white rounded-xl text-[10.5px] font-mono uppercase tracking-wider font-bold flex items-center justify-center gap-1.5 duration-150 cursor-pointer shadow-sm"
                    >
                      <PlusCircle className="h-3.5 w-3.5 text-white" />
                      <span>Provision Member Node Here</span>
                    </button>
                  )}

                  {selectedEntity.type === "family" && (
                    <button
                      onClick={() => setIsAddHouseholdOpen(true)}
                      className="w-full py-2 bg-brand-green hover:bg-brand-green/90 text-white rounded-xl text-[10.5px] font-mono uppercase tracking-wider font-bold flex items-center justify-center gap-1.5 duration-150 cursor-pointer shadow-sm"
                    >
                      <PlusCircle className="h-3.5 w-3.5" />
                      <span>Register Estate Household</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-brand-base/40 border border-dashed border-brand-sand rounded-xl p-8 text-center text-xs font-mono text-slate-500 flex flex-col items-center justify-center h-48 select-none">
              <span>Select any block in the estate hierarchy map to load cryptographic verification metadata & credentials.</span>
            </div>
          )}
        </div>

      </div>

      {/* POPUP 1: REGISTER HOUSEHOLD MODAL */}
      <AnimatePresence>
        {isAddHouseholdOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-brand-sand rounded-xl max-w-md w-full overflow-hidden shadow-2xl relative text-left"
            >
              {/* Gold Top line */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-brand-gold" />
              
              <div className="p-6 border-b border-brand-sand flex justify-between items-center bg-[#F0ECE4]/30">
                <div className="flex items-center gap-2">
                  <Home className="h-5 w-5 text-brand-gold" />
                  <h4 className="text-sm font-mono tracking-wider uppercase text-brand-green font-bold">
                    Register Estate Household
                  </h4>
                </div>
                <button
                  onClick={() => setIsAddHouseholdOpen(false)}
                  className="text-slate-400 hover:text-brand-green font-mono text-xs cursor-pointer p-1 font-bold"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleAddHouseholdSubmit} className="p-6 space-y-4">
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-[9.5px] font-mono uppercase tracking-wider text-slate-500 font-bold mb-1">
                      Household Assembly Identifier
                    </label>
                    <input 
                      type="text"
                      className="w-full bg-brand-base border border-brand-sand rounded px-3 py-2.5 text-xs font-sans text-brand-text focus:outline-none focus:border-brand-gold"
                      placeholder="e.g. Cayman Island Dynasty Trust"
                      value={newHhName}
                      onChange={(e) => setNewHhName(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[9.5px] font-mono uppercase tracking-wider text-slate-500 font-bold mb-1">
                      Tax/Estate Jurisdictional Nesting
                    </label>
                    <input 
                      type="text"
                      className="w-full bg-brand-base border border-brand-sand rounded px-3 py-2.5 text-xs font-sans text-brand-text focus:outline-none focus:border-brand-gold"
                      placeholder="e.g. United Kingdom & Grand Cayman"
                      value={newHhLocation}
                      onChange={(e) => setNewHhLocation(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="pt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAddHouseholdOpen(false)}
                    className="w-1/2 py-2.5 bg-white border border-brand-sand rounded-xl text-slate-500 hover:text-brand-green text-xs font-mono uppercase tracking-wider duration-150 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 py-2.5 bg-brand-green hover:bg-brand-green/90 text-white rounded-xl text-xs font-mono font-bold tracking-wider uppercase duration-150 cursor-pointer shadow-sm"
                  >
                    Commit Node
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* POPUP 2: PROVISION CLIENT NODE MODAL */}
      <AnimatePresence>
        {isAddClientOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-brand-sand rounded-xl max-w-md w-full overflow-hidden shadow-2xl relative text-left"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-brand-gold" />
              
              <div className="p-6 border-b border-brand-sand flex justify-between items-center bg-[#F0ECE4]/30">
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5 text-brand-gold" />
                  <h4 className="text-sm font-mono tracking-wider uppercase text-brand-green font-bold">
                    Provision Dynasty Member Node
                  </h4>
                </div>
                <button
                  onClick={() => setIsAddClientOpen(false)}
                  className="text-slate-400 hover:text-brand-green font-mono text-xs cursor-pointer p-1 font-bold"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleAddClientSubmit} className="p-6 space-y-4">
                <div className="space-y-3">
                  <div>
                    <label className="block text-[9.5px] font-mono uppercase tracking-wider text-slate-500 font-bold mb-1">
                      Parent Household Placement
                    </label>
                    <select 
                      className="w-full bg-brand-base border border-brand-sand rounded px-3 py-2.5 text-xs font-mono text-brand-text focus:outline-none focus:border-brand-gold"
                      value={targetHhId}
                      onChange={(e) => setTargetHhId(e.target.value)}
                    >
                      {familyData.households.map(h => (
                        <option key={h.id} value={h.id}>{h.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9.5px] font-mono uppercase tracking-wider text-slate-500 font-bold mb-1">
                      Account Holonym / Client Name
                    </label>
                    <input 
                      type="text"
                      className="w-full bg-brand-base border border-brand-sand rounded px-3 py-2.5 text-xs font-sans text-brand-text focus:outline-none focus:border-brand-gold"
                      placeholder="e.g. Winston Sterling"
                      value={newCliName}
                      onChange={(e) => setNewCliName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[9.5px] font-mono uppercase tracking-wider text-slate-500 font-bold mb-1">
                        Dynasty / Trustee Role
                      </label>
                      <input 
                        type="text"
                        className="w-full bg-brand-base border border-brand-sand rounded px-3 py-2.5 text-xs font-sans text-brand-text focus:outline-none focus:border-brand-gold"
                        placeholder="e.g. Heir Apparent"
                        value={newCliRole}
                        onChange={(e) => setNewCliRole(e.target.value)}
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[9.5px] font-mono uppercase tracking-wider text-slate-500 font-bold mb-1">
                        Asset Signature Value
                      </label>
                      <input 
                        type="text"
                        className="w-full bg-brand-base border border-brand-sand rounded px-3 py-2.5 text-xs font-sans text-brand-text focus:outline-none focus:border-brand-gold"
                        placeholder="e.g. $450,000"
                        value={newCliAum}
                        onChange={(e) => setNewCliAum(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9.5px] font-mono uppercase tracking-wider text-slate-500 font-bold mb-1">
                      Core Signature Email Hash
                    </label>
                    <input 
                      type="email"
                      className="w-full bg-brand-base border border-brand-sand rounded px-3 py-2.5 text-xs font-mono text-brand-text focus:outline-none focus:border-brand-gold"
                      placeholder="e.g. winston@dynasty.co"
                      value={newCliEmail}
                      onChange={(e) => setNewCliEmail(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-[9.5px] font-mono uppercase tracking-wider text-slate-500 font-bold mb-1">
                      Legal Trust Jurisdiction
                    </label>
                    <input 
                      type="text"
                      className="w-full bg-brand-base border border-brand-sand rounded px-3 py-2.5 text-xs font-sans text-brand-text focus:outline-none focus:border-brand-gold"
                      placeholder="e.g. Singapore (Sovereign VCC)"
                      value={newCliJurisdiction}
                      onChange={(e) => setNewCliJurisdiction(e.target.value)}
                      required
                    />
                  </div>

                  <div className="flex items-center gap-2 bg-brand-base p-2.5 border border-brand-sand/50 rounded-xl">
                    <input 
                      type="checkbox"
                      id="newCliUnlocked"
                      className="accent-brand-gold cursor-pointer"
                      checked={newCliUnlocked}
                      onChange={(e) => setNewCliUnlocked(e.target.checked)}
                    />
                    <label htmlFor="newCliUnlocked" className="text-[9.5px] font-mono text-slate-500 cursor-pointer select-none font-semibold">
                      Unlock dynamic ledger signatures immediately (R/W)
                    </label>
                  </div>
                </div>

                <div className="pt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAddClientOpen(false)}
                    className="w-1/2 py-2.5 bg-white border border-brand-sand rounded-xl text-slate-500 hover:text-brand-green text-xs font-mono uppercase tracking-wider duration-150 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 py-2.5 bg-brand-green hover:bg-brand-green/90 text-white rounded-xl text-xs font-mono font-bold tracking-wider uppercase duration-150 cursor-pointer shadow-sm"
                  >
                    Commit Node
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* POPUP 3: EDIT CLIENT NODE MODAL */}
      <AnimatePresence>
        {isEditClientOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-brand-sand rounded-xl max-w-md w-full overflow-hidden shadow-2xl relative text-left"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-brand-gold" />
              
              <div className="p-6 border-b border-brand-sand flex justify-between items-center bg-[#F0ECE4]/30">
                <div className="flex items-center gap-2">
                  <Edit3 className="h-5 w-5 text-brand-gold" />
                  <h4 className="text-sm font-mono tracking-wider uppercase text-brand-green font-bold">
                    Modify Partner Node Details
                  </h4>
                </div>
                <button
                  onClick={() => setIsEditClientOpen(false)}
                  className="text-slate-400 hover:text-brand-green font-mono text-xs cursor-pointer p-1 font-bold"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleEditClientSubmit} className="p-6 space-y-4">
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-[9.5px] font-mono uppercase tracking-wider text-slate-500 font-bold mb-1">
                      Sovereign Client Holder Name
                    </label>
                    <input 
                      type="text"
                      className="w-full bg-brand-base border border-brand-sand rounded px-3 py-2.5 text-xs font-sans text-brand-text focus:outline-none focus:border-brand-gold"
                      value={editCliName}
                      onChange={(e) => setEditCliName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[9.5px] font-mono uppercase tracking-wider text-slate-500 font-bold mb-1">
                        Dynasty Role
                      </label>
                      <input 
                        type="text"
                        className="w-full bg-brand-base border border-brand-sand rounded px-3 py-2.5 text-xs font-sans text-brand-text focus:outline-none focus:border-brand-gold"
                        value={editCliRole}
                        onChange={(e) => setEditCliRole(e.target.value)}
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[9.5px] font-mono uppercase tracking-wider text-slate-500 font-bold mb-1">
                        Allocated Portfolio Value
                      </label>
                      <input 
                        type="text"
                        className="w-full bg-brand-base border border-brand-sand rounded px-3 py-2.5 text-xs font-sans text-brand-text focus:outline-none focus:border-brand-gold"
                        value={editCliAum}
                        onChange={(e) => setEditCliAum(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9.5px] font-mono uppercase tracking-wider text-slate-500 font-bold mb-1">
                      Legal Trust Jurisdiction
                    </label>
                    <input 
                      type="text"
                      className="w-full bg-brand-base border border-brand-sand rounded px-3 py-2.5 text-xs font-sans text-brand-text focus:outline-none focus:border-brand-gold"
                      value={editCliJurisdiction}
                      onChange={(e) => setEditCliJurisdiction(e.target.value)}
                      required
                    />
                  </div>

                  <div className="flex items-center gap-2 bg-brand-base p-2.5 border border-brand-sand/50 rounded-xl">
                    <input 
                      type="checkbox"
                      id="editCliUnlocked"
                      className="accent-brand-gold cursor-pointer"
                      checked={editCliUnlocked}
                      onChange={(e) => setEditCliUnlocked(e.target.checked)}
                    />
                    <label htmlFor="editCliUnlocked" className="text-[9.5px] font-mono text-slate-500 cursor-pointer select-none font-semibold">
                      Unlock dynamic ledger signatures immediately (R/W)
                    </label>
                  </div>
                </div>

                <div className="pt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsEditClientOpen(false)}
                    className="w-1/2 py-2.5 bg-white border border-brand-sand rounded-xl text-slate-500 hover:text-brand-green text-xs font-mono uppercase tracking-wider duration-150 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 py-2.5 bg-brand-green hover:bg-brand-green/90 text-white rounded-xl text-xs font-mono font-bold tracking-wider uppercase duration-150 cursor-pointer shadow-sm font-semibold"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </section>
  );
}
