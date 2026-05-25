import React, { useState } from "react";
import { 
  Search, 
  Filter, 
  Users, 
  Settings, 
  Pencil, 
  ArrowLeft, 
  ExternalLink, 
  Trash2, 
  X, 
  Home, 
  Layers, 
  Check, 
  Plus, 
  ChevronRight, 
  ChevronDown, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  ShoppingBag, 
  CreditCard, 
  Tag, 
  MoreHorizontal,
  DollarSign,
  Briefcase,
  Download,
  Upload,
  ShieldCheck,
  Shield,
  Sparkles,
  MessageSquare
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ClientProfile, CrmNote, CrmFile, AdvisorTask } from "./crmData";

export interface AumDetails {
  holdingTank: number;
  vineyard: number;
  storehouseTotal: number;
  liquidityReserve: number;
  strategicReserve: number;
  philanthropicTrust: number;
  legacyTrust: number;
}

export function getClientAumDetails(cli: ClientProfile): AumDetails {
  const holdingTank = cli.liquidManaged || 0;
  const vineyard = cli.privateTrustLocked || 0;
  
  let storehouseTotal = cli.coldVaultIsolated || 0;
  if (storehouseTotal === 0) {
    if (cli.id === "cli-lisa") storehouseTotal = 2000000;
    else if (cli.id === "cli-robyn") storehouseTotal = 3500000;
    else if (cli.id === "cli-claudine") storehouseTotal = 800000;
    else if (cli.id === "cli-erica") storehouseTotal = 400000;
    else storehouseTotal = Math.round((holdingTank + vineyard) * 0.25);
  }

  return {
    holdingTank,
    vineyard,
    storehouseTotal,
    liquidityReserve: Math.round(storehouseTotal * 0.15),
    strategicReserve: Math.round(storehouseTotal * 0.45),
    philanthropicTrust: Math.round(storehouseTotal * 0.10),
    legacyTrust: Math.round(storehouseTotal * 0.30)
  };
}

export function getHouseholdAumDetails(hhId: string, clients: ClientProfile[]): AumDetails {
  const members = clients.filter(c => c.householdId === hhId);
  let holdingTank = 0;
  let vineyard = 0;
  let liquidityReserve = 0;
  let strategicReserve = 0;
  let philanthropicTrust = 0;
  let legacyTrust = 0;

  members.forEach(m => {
    const details = getClientAumDetails(m);
    holdingTank += details.holdingTank;
    vineyard += details.vineyard;
    liquidityReserve += details.liquidityReserve;
    strategicReserve += details.strategicReserve;
    philanthropicTrust += details.philanthropicTrust;
    legacyTrust += details.legacyTrust;
  });

  const storehouseTotal = liquidityReserve + strategicReserve + philanthropicTrust + legacyTrust;

  return {
    holdingTank,
    vineyard,
    storehouseTotal,
    liquidityReserve,
    strategicReserve,
    philanthropicTrust,
    legacyTrust
  };
}

export function getFamilyAumDetails(
  famId: string,
  households: { id: string; familyId: string }[],
  clients: ClientProfile[]
): AumDetails {
  const famHouseholds = households.filter(h => h.familyId === famId);
  let holdingTank = 0;
  let vineyard = 0;
  let liquidityReserve = 0;
  let strategicReserve = 0;
  let philanthropicTrust = 0;
  let legacyTrust = 0;

  famHouseholds.forEach(hh => {
    const details = getHouseholdAumDetails(hh.id, clients);
    holdingTank += details.holdingTank;
    vineyard += details.vineyard;
    liquidityReserve += details.liquidityReserve;
    strategicReserve += details.strategicReserve;
    philanthropicTrust += details.philanthropicTrust;
    legacyTrust += details.legacyTrust;
  });

  const storehouseTotal = liquidityReserve + strategicReserve + philanthropicTrust + legacyTrust;

  return {
    holdingTank,
    vineyard,
    storehouseTotal,
    liquidityReserve,
    strategicReserve,
    philanthropicTrust,
    legacyTrust
  };
}

interface ClientCrmHubProps {
  clients: ClientProfile[];
  onUpdateClients: (updated: ClientProfile[]) => void;
  onSwitchToClientWorkspace: () => void;
  tasks?: AdvisorTask[];
  toggleTaskCompleted?: (id: string, e: React.MouseEvent) => void;
}

export function ClientCrmHub({ 
  clients, 
  onUpdateClients, 
  onSwitchToClientWorkspace,
  tasks = [],
  toggleTaskCompleted
}: ClientCrmHubProps) {
  // Navigation & View States matching the Screenshots
  const [selectedId, setSelectedId] = useState<string>("cli-lisa");
  const [isViewingDetail, setIsViewingDetail] = useState(false);
  const [activeTab, setActiveTab] = useState<"Overview" | "Inbox" | "Pipelines" | "Notes" | "Subscriptions" | "Bookings" | "Invoices" | "Orders">("Overview");
  
  // Filtering & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [pipelineFilter, setPipelineFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"name" | "assets" | "tier">("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [isFiltersExpanded, setIsFiltersExpanded] = useState(true);
  const [crmViewMode, setCrmViewMode] = useState<"individuals" | "households" | "families" | "leads" | "general">("individuals");

  // Selection Logic
  const [selectedRows, setSelectedRows] = useState<Record<string, boolean>>({});

  // Local state extensions for extra CRM interactivity
  const [isAddNodeOpen, setIsAddNodeOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  
  // Custom type or mode in register contact modal
  const [newContactType, setNewContactType] = useState<"individual" | "lead" | "general">("individual");
  
  // Add Client / Lead / General Form states
  const [newClientName, setNewClientName] = useState("");
  const [newClientUsername, setNewClientUsername] = useState("");
  const [newClientEmail, setNewClientEmail] = useState("");
  const [newClientPhone, setNewClientPhone] = useState("");
  const [newClientAddress, setNewClientAddress] = useState("");
  const [newClientSubscription, setNewClientSubscription] = useState<"SUBSCRIBED" | "NEVER SUBSCRIBED">("SUBSCRIBED");
  const [newClientMemberStatus, setNewClientMemberStatus] = useState<"SITE MEMBER" | "PENDING" | "NONE">("SITE MEMBER");
  
  // Leads specific states
  const [newLeadSource, setNewLeadSource] = useState("Referral");
  const [newLeadTemp, setNewLeadTemp] = useState<"Hot" | "Warm" | "Cool">("Warm");
  const [newLeadEstAssets, setNewLeadEstAssets] = useState("5000000");
  const [newLeadNotes, setNewLeadNotes] = useState("");
  
  // General Contacts specific states
  const [newGeneralCompany, setNewGeneralCompany] = useState("");
  const [newGeneralRole, setNewGeneralRole] = useState("");
  const [newGeneralCategory, setNewGeneralCategory] = useState("Vendor");
  const [newGeneralNotes, setNewGeneralNotes] = useState("");

  // Edit Client Form
  const [editName, setEditName] = useState("");
  const [editUsername, setEditUsername] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editSubscription, setEditSubscription] = useState<"SUBSCRIBED" | "NEVER SUBSCRIBED">("SUBSCRIBED");
  const [editMemberStatus, setEditMemberStatus] = useState<"SITE MEMBER" | "PENDING" | "NONE">("SITE MEMBER");
  const [editTier, setEditTier] = useState<1 | 2 | 3>(1);
  const [editPipelineStage, setEditPipelineStage] = useState<"lead" | "onboarding" | "staged" | "audited" | "settled">("onboarding");

  // Internal interactive list of families
  const [families, setFamilies] = useState([
    { id: "fam-eastern", name: "Eastern Heritage Dynasty", headOfFamily: "Lisa Issler", location: "Geneva, New York & Silicon Valley" },
    { id: "fam-southern", name: "Alpine-Pacific Alliance", headOfFamily: "Marcus Vane", location: "Singapore, New Zealand & Global" }
  ]);

  const [expandedFamilies, setExpandedFamilies] = useState<Record<string, boolean>>({
    "fam-eastern": true,
    "fam-southern": false
  });

  const [selectedFamilyId, setSelectedFamilyId] = useState<string>("fam-eastern");
  const [isViewingFamilyDetail, setIsViewingFamilyDetail] = useState(false);

  // Internal interactive list of households
  const [households, setHouseholds] = useState([
    { id: "hh-eastern", name: "Eastern Estate Household", location: "Geneva & New York", familyId: "fam-eastern" },
    { id: "hh-west", name: "West Coast Founders Trust", location: "Silicon Valley", familyId: "fam-eastern" },
    { id: "hh-southern", name: "Southern Alps Custody Association", location: "Singapore & New Zealand", familyId: "fam-southern" },
    { id: "hh-indep", name: "Independent Family Portfolios", location: "Global Routing", familyId: "fam-southern" }
  ]);

  const [expandedHouseholds, setExpandedHouseholds] = useState<Record<string, boolean>>({
    "hh-eastern": true,
    "hh-west": false,
    "hh-southern": false,
    "hh-indep": false
  });

  const [selectedHouseholdId, setSelectedHouseholdId] = useState<string>("hh-eastern");
  const [isViewingHouseholdDetail, setIsViewingHouseholdDetail] = useState(false);

  // Internal interactive database of leads matching PWA high-craft styling
  const [leads, setLeads] = useState([
    { id: "lead-1", name: "Alastair Sterling", email: "alastair@sterlingholdings.co", phone: "+44 20 7946 0192", source: "Referral (Lisa Issler)", status: "Active Pitch", temp: "Hot", estAssets: 15500000, lastContact: "May 18, 2026", notes: "Negotiating Jersey offshore trust wrapper." },
    { id: "lead-2", name: "Helena Vance", email: "helena.vance@vancetech.io", phone: "+1 415 555 2671", source: "Briefing Subscriber", status: "Nurturing", temp: "Warm", estAssets: 8200000, lastContact: "May 20, 2026", notes: "Sent secondary allocation whitepaper." },
    { id: "lead-3", name: "Douglas Finch", email: "dfinch@finchcapital.de", phone: "+49 89 2019 4811", source: "Direct Inbound", status: "Intro Call Staged", temp: "Cool", estAssets: 12000000, lastContact: "May 22, 2026", notes: "Germany wealth tax flight risk interest." }
  ]);

  // Internal interactive database of general contacts (technical vendors, consultants, custodians)
  const [generalContacts, setGeneralContacts] = useState([
    { id: "gen-1", name: "Balthazar Vance", company: "Vance Legal Swiss", role: "Sovereign Trust Advisor", email: "balthazar@vancelegal.ch", phone: "+41 22 731 9283", category: "Legal Expert", notes: "Liaison for Liechtenstein trust structures" },
    { id: "gen-2", name: "Gregory Cole", company: "Aegis Custodians", role: "Head of Physical Vaults", email: "g.cole@aegiscustody.uk", phone: "+44 20 3192 8812", category: "Custodian", notes: "Coordinates gold storage under Storehouse IV" },
    { id: "gen-3", name: "Theresa Reinhardt", company: "Reinhard & Partners", role: "Overseas Tax Counsel", email: "t.reinhardt@reinhardtax.de", phone: "+49 69 4920 1192", category: "Tax Support", notes: "EU exit tax and citizenship by investment expert" },
    { id: "gen-4", name: "Julian Drake", company: "Apex Security Systems", role: "Cybersecurity Advisor", email: "jdrake@apexsecurity.com", phone: "+1 212 555 8910", category: "Vendor", notes: "Maintains hardware security modules (HSMs)" }
  ]);

  // Handle active client selection derived from state
  const activeClient = (clients.find(c => c.id === selectedId) || clients[0] || {
    id: "cli-lisa",
    name: "Lisa Issler",
    email: "ljissler@gmail.com",
    username: "ljissler",
    phone: "7782152556",
    address: "1191 Sunset Dr 1004",
    subscriptionStatus: "SUBSCRIBED",
    memberStatus: "SITE MEMBER",
    notes: [],
    vaultFiles: [],
    labels: ["PWA - Master List", "Status: Client", "The Alliance"],
    segments: ["PWA: Alliance Briefing Subscribers"],
    purchasesCount: 1,
    totalPurchasesAmount: 60.00,
    pipelineStage: "audited",
    tier: 1
  }) as ClientProfile;

  const getHouseholdName = (householdId?: string) => {
    if (!householdId) return "";
    const hh = households.find(h => h.id === householdId);
    return hh ? hh.name.replace(" Household", "").replace(" Trust", "").replace(" Custody Association", "").replace(" Portfolios", "") : "";
  };

  // Selection handlers
  const toggleSelectAll = () => {
    const allSelected = filteredClients.every(c => selectedRows[c.id]);
    const updated: Record<string, boolean> = {};
    if (!allSelected) {
      filteredClients.forEach(c => {
        updated[c.id] = true;
      });
    }
    setSelectedRows(updated);
  };

  const toggleSelectRow = (id: string) => {
    setSelectedRows(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Filter & Search Implementation
  const filteredClients = clients.filter(c => {
    const matchesSearch = 
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      c.email.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (c.username || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.address || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery);

    const matchesTier = tierFilter === "all" || c.tier.toString() === tierFilter;
    const matchesPipeline = pipelineFilter === "all" || c.pipelineStage === pipelineFilter;

    return matchesSearch && matchesTier && matchesPipeline;
  }).sort((a, b) => {
    let comparison = 0;
    if (sortBy === "name") {
      comparison = a.name.localeCompare(b.name);
    } else if (sortBy === "tier") {
      comparison = a.tier - b.tier;
    } else if (sortBy === "assets") {
      const aVal = a.liquidManaged + a.privateTrustLocked + a.coldVaultIsolated;
      const bVal = b.liquidManaged + b.privateTrustLocked + b.coldVaultIsolated;
      comparison = bVal - aVal; // Higher assets first
    }
    return sortOrder === "asc" ? comparison : -comparison;
  });

  // Action Menu Handlers
  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName.trim() || !newClientEmail.trim()) return;

    if (newContactType === "individual") {
      const newProfile: ClientProfile = {
        id: `cli-${Date.now()}`,
        name: newClientName.trim(),
        role: "Private Member Node",
        email: newClientEmail.trim(),
        phone: newClientPhone.trim(),
        avatar: newClientName.split(" ").map(n => n[0]).join("").toUpperCase().substring(0, 2),
        tier: 2,
        liquidManaged: 100000,
        privateTrustLocked: 0,
        coldVaultIsolated: 0,
        jurisdiction: "General Staging",
        isUnlocked: true,
        onboardingStatus: "complete",
        pipelineStage: "onboarding",
        lastContact: "May 25, 2026",
        notes: [],
        vaultFiles: [],
        username: newClientUsername.trim() || newClientName.toLowerCase().replace(/\s/g, ""),
        subscriptionStatus: newClientSubscription,
        memberStatus: newClientMemberStatus,
        address: newClientAddress.trim(),
        lastActivity: "May 25, 2026",
        labels: ["PWA - Master List"],
        segments: [],
        purchasesCount: 0,
        totalPurchasesAmount: 0.00
      };
      onUpdateClients([newProfile, ...clients]);
    } else if (newContactType === "lead") {
      const newLeadObj = {
        id: `lead-${Date.now()}`,
        name: newClientName.trim(),
        email: newClientEmail.trim(),
        phone: newClientPhone.trim(),
        source: newLeadSource || "Direct Inbound",
        status: "Prospect Initialized",
        temp: newLeadTemp,
        estAssets: parseFloat(newLeadEstAssets) || 1000000,
        lastContact: "May 25, 2026",
        notes: newLeadNotes || "Added from PWA CRM panel."
      };
      setLeads([newLeadObj, ...leads]);
    } else if (newContactType === "general") {
      const newGenObj = {
        id: `gen-${Date.now()}`,
        name: newClientName.trim(),
        company: newGeneralCompany.trim() || "Independent Consultants",
        role: newGeneralRole.trim() || "Technical Liaison",
        email: newClientEmail.trim(),
        phone: newClientPhone.trim(),
        category: newGeneralCategory,
        notes: newGeneralNotes || "Consulting connection registered."
      };
      setGeneralContacts([newGenObj, ...generalContacts]);
    }
    
    // Clear Form & Close
    setNewClientName("");
    setNewClientUsername("");
    setNewClientEmail("");
    setNewClientPhone("");
    setNewClientAddress("");
    setNewClientSubscription("SUBSCRIBED");
    setNewClientMemberStatus("SITE MEMBER");
    setNewLeadSource("Referral");
    setNewLeadTemp("Warm");
    setNewLeadEstAssets("5000000");
    setNewLeadNotes("");
    setNewGeneralCompany("");
    setNewGeneralRole("");
    setNewGeneralCategory("Vendor");
    setNewGeneralNotes("");
    setIsAddNodeOpen(false);
  };

  const openEditModal = () => {
    setEditName(activeClient.name);
    setEditUsername(activeClient.username || "");
    setEditEmail(activeClient.email);
    setEditPhone(activeClient.phone);
    setEditAddress(activeClient.address || "");
    setEditSubscription(activeClient.subscriptionStatus || "SUBSCRIBED");
    setEditMemberStatus(activeClient.memberStatus || "SITE MEMBER");
    setEditTier(activeClient.tier);
    setEditPipelineStage(activeClient.pipelineStage);
    setIsEditProfileOpen(true);
  };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = clients.map(c => {
      if (c.id === activeClient.id) {
        return {
          ...c,
          name: editName,
          username: editUsername,
          email: editEmail,
          phone: editPhone,
          address: editAddress,
          subscriptionStatus: editSubscription,
          memberStatus: editMemberStatus,
          tier: editTier,
          pipelineStage: editPipelineStage
        };
      }
      return c;
    });

    onUpdateClients(updated);
    setIsEditProfileOpen(false);
  };

  const handleDeleteClient = (id: string) => {
    const isConfirmed = window.confirm(`Are you sure you want to delete ${activeClient.name} from your contacts registry?`);
    if (isConfirmed) {
      onUpdateClients(clients.filter(c => c.id !== id));
      setIsViewingDetail(false);
    }
  };

  // Interactive Note Addition
  const [newNoteContent, setNewNoteContent] = useState("");
  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteContent.trim()) return;

    const newNote: CrmNote = {
      id: `n-${Date.now()}`,
      author: "Advisory Staff",
      timestamp: `${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} · ${new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}`,
      content: newNoteContent.trim()
    };

    const updated = clients.map(c => {
      if (c.id === activeClient.id) {
        return {
          ...c,
          notes: [newNote, ...(c.notes || [])]
        };
      }
      return c;
    });

    onUpdateClients(updated);
    setNewNoteContent("");
  };

  // Interactive Label Addition
  const [newLabelName, setNewLabelName] = useState("");
  const [isAddingLabel, setIsAddingLabel] = useState(false);
  const handleAddLabel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabelName.trim()) return;

    const updatedLabels = [...(activeClient.labels || []), newLabelName.trim()];
    const updated = clients.map(c => {
      if (c.id === activeClient.id) {
        return { ...c, labels: updatedLabels };
      }
      return c;
    });

    onUpdateClients(updated);
    setNewLabelName("");
    setIsAddingLabel(false);
  };

  const handleRemoveLabel = (labelToRemove: string) => {
    const updatedLabels = (activeClient.labels || []).filter(l => l !== labelToRemove);
    const updated = clients.map(c => {
      if (c.id === activeClient.id) {
        return { ...c, labels: updatedLabels };
      }
      return c;
    });
    onUpdateClients(updated);
  };

  // Client Specific Activity Timelines matching the exact timeline of Lisa Issler
  const getTimelineIssues = (clientId: string) => {
    if (clientId === "cli-lisa") {
      return [
        { id: "tm-1", title: "Opened your email campaign", date: "May 4, 2026", type: "email", url: true },
        { id: "tm-2", title: "Opened your email campaign", date: "May 4, 2026", type: "email", url: true },
        { id: "tm-3", title: "Placed order #10282 for C$60.00", date: "May 4, 2026", type: "order", value: "C$60.00" },
        { id: "tm-4", title: "Opened your email campaign", date: "May 2, 2026", type: "email", url: true },
        { id: "tm-5", title: "Opened your email campaign", date: "May 2, 2026", type: "email", url: true },
        { id: "tm-6", title: "Signed up on site", date: "Apr 28, 2026", type: "signup" }
      ];
    }
    
    // Fallback/other clients timelines
    return [
      { id: "tm-f1", title: "Profile staging complete", date: "May 10, 2026", type: "signup" },
      { id: "tm-f2", title: "Signed Sovereignty Charter Upload Verified", date: "May 12, 2026", type: "document" },
      { id: "tm-f3", title: "Staped ledger assets into Storehouse IV", date: "May 15, 2026", type: "order" }
    ];
  };

  // Tasks local tracking list (for interactive visual satisfaction)
  const clientTasks = tasks.filter(t => t.client === activeClient.name) || [];

  return (
    <div className="w-full text-[#2A4034] font-sans pb-12">
      <AnimatePresence mode="wait">
        {isViewingFamilyDetail ? (
          /* =========================================================================
             SCREEN 4: COHESIVE FAMILY PROFILE DETAILED VIEW (NEW FAMILY AGGREGATION DETAIL)
             ========================================================================= */
          (() => {
            const activeFamily = families.find(f => f.id === selectedFamilyId) || families[0];
            const famHouseholds = households.filter(h => h.familyId === activeFamily.id);
            const famMembers = clients.filter(c => c.householdId && famHouseholds.some(h => h.id === c.householdId));

            const famAum = getFamilyAumDetails(activeFamily.id, households, clients);
            const totalCombined = famAum.holdingTank + famAum.vineyard + famAum.storehouseTotal;

            const formatCurrency = (val: number) => {
              return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
            };

            const formatShortCurrency = (val: number) => {
              if (val >= 1000000) return `$${(val / 1000000).toFixed(2)}M`;
              return formatCurrency(val);
            };

            return (
              <motion.div
                key="crm-family-detail"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
                className="space-y-4 text-left"
              >
                {/* Top Breadcrumbs */}
                <div className="flex items-center gap-1.5 text-xs font-sans text-stone-500 text-left">
                  <button 
                    onClick={() => {
                      setIsViewingFamilyDetail(false);
                      setCrmViewMode("families");
                    }} 
                    className="hover:text-[#A98C5A] transition-colors cursor-pointer font-extrabold flex items-center gap-1"
                  >
                    <ArrowLeft className="h-3 w-3" /> Families
                  </button>
                  <ChevronRight className="h-3 w-3 text-stone-400" />
                  <span className="text-stone-800 font-bold">{activeFamily.name}</span>
                </div>

                {/* Profile Header Box */}
                <div className="bg-white border border-[#E9E1D2] rounded-2xl p-5 text-left shadow-sm space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100/70 pb-4">
                    <div className="flex items-center gap-4">
                      {/* Big Circular Icon */}
                      <div className="h-16 w-16 rounded-full bg-stone-50 border border-stone-200 text-[#A98C5A] flex items-center justify-center font-extrabold shadow-inner select-none shrink-0">
                        <Layers className="h-8 w-8" />
                      </div>

                      {/* Name section */}
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono font-bold text-[#A98C5A] uppercase tracking-widest pl-0.5">Sovereign Dynasty Registry</span>
                        <h1 className="text-xl font-sans font-extrabold text-stone-900 leading-none">
                          {activeFamily.name}
                        </h1>
                      </div>
                    </div>

                    {/* Top Actions panel */}
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => {
                          setIsViewingFamilyDetail(false);
                          setCrmViewMode("families");
                        }}
                        className="px-4 py-2 border border-stone-200 hover:bg-stone-50 text-xs font-bold font-sans text-stone-700 rounded-xl flex items-center gap-1.5 cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5 text-stone-400" />
                        Back to Dynasties
                      </button>

                      <button 
                        onClick={() => {
                          const newLoc = window.prompt("Update family regional headquarters:", activeFamily.location);
                          if (newLoc !== null && newLoc.trim()) {
                            setFamilies(prev => prev.map(f => f.id === activeFamily.id ? { ...f, location: newLoc.trim() } : f));
                          }
                        }}
                        className="px-5 py-2 bg-[#2A4034] hover:bg-[#1E2F26] text-white font-sans font-extrabold text-xs rounded-xl shadow-xs cursor-pointer select-none transition-all flex items-center gap-1.5"
                      >
                        <Pencil className="h-3.5 w-3.5 text-white" />
                        Edit Location
                      </button>
                    </div>
                  </div>

                  {/* Attributes Row details */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-1 text-xs">
                    {/* Location */}
                    <div className="md:col-span-4 space-y-1">
                      <div className="flex items-center gap-1 text-[11px] font-sans font-medium text-stone-400">
                        <span>Regions of Operation</span>
                      </div>
                      <div className="flex items-center gap-2 text-stone-850">
                        <MapPin className="h-4 w-4 text-stone-400 shrink-0" />
                        <span className="font-semibold">{activeFamily.location}</span>
                      </div>
                    </div>

                    {/* Vertical Divider 1 */}
                    <div className="hidden md:block w-[1px] bg-stone-100" />

                    {/* Family Head */}
                    <div className="md:col-span-3 space-y-1">
                      <div className="flex items-center gap-1 text-[11px] font-sans font-medium text-stone-400">
                        <span>Core Representative</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-stone-850 font-bold font-mono">
                        <Users className="h-4 w-4 text-[#A98C5A] shrink-0" />
                        <span>{activeFamily.headOfFamily}</span>
                      </div>
                    </div>

                    {/* Vertical Divider 2 */}
                    <div className="hidden md:block w-[1px] bg-stone-100" />

                    {/* Households Number */}
                    <div className="md:col-span-4 space-y-1">
                      <span className="text-[11px] font-sans font-medium text-stone-400 block mb-1">Associated Family Units</span>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 text-[10px] font-mono leading-none bg-[#FAF8F5] border border-stone-200 text-stone-500 rounded font-bold uppercase shrink-0">
                          {famHouseholds.length} Registered Household{famHouseholds.length !== 1 ? "s" : ""}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Aggregate Bento Box Stats Grid of family */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
                  {/* Holding Tank */}
                  <div className="bg-white border border-[#E9E1D2] rounded-2xl p-4 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-1 h-full bg-stone-700" />
                    <span className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-wider block">Aggregate Holding Tank</span>
                    <div className="mt-1.5 flex items-baseline gap-1">
                      <span className="text-xl font-mono font-extrabold text-[#2A4034]">{formatCurrency(famAum.holdingTank)}</span>
                    </div>
                    <div className="mt-1 text-[10px] text-stone-400 font-sans">Liquid assets for sovereign deployment</div>
                  </div>

                  {/* Vineyard */}
                  <div className="bg-white border border-[#E9E1D2] rounded-2xl p-4 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-1 h-full bg-[#A98C5A]" />
                    <span className="text-[10px] font-mono font-bold text-[#A98C5A] uppercase tracking-wider block">Generational Vineyard</span>
                    <div className="mt-1.5 flex items-baseline gap-1">
                      <span className="text-xl font-mono font-extrabold text-[#A98C5A]">{formatCurrency(famAum.vineyard)}</span>
                    </div>
                    <div className="mt-1 text-[10px] text-stone-400 font-sans">Generational structured trust holdings</div>
                  </div>

                  {/* Family Storehouses Ledger */}
                  <div className="bg-[#FAF8F5]/60 border border-[#E9E1D2] rounded-2xl p-4 shadow-sm relative overflow-hidden col-span-1 sm:col-span-2 lg:col-span-2 font-sans-serif">
                    <div className="absolute top-0 left-0 w-1 h-full bg-[#2A4034]" />
                    <div className="flex justify-between items-center mb-1 pb-1 border-b border-stone-100">
                      <span className="text-[10px] font-mono font-bold text-stone-450 uppercase tracking-wider block">Family Storehouses Ledger</span>
                      <span className="text-sm font-mono font-extrabold text-[#2A4034]">{formatCurrency(famAum.storehouseTotal)}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[10px] pt-1">
                      <div className="flex justify-between border-b border-stone-100/40 pb-0.5">
                        <span className="text-stone-450">Liquidity Reserve</span>
                        <span className="font-mono font-bold text-stone-700">{formatShortCurrency(famAum.liquidityReserve)}</span>
                      </div>
                      <div className="flex justify-between border-b border-stone-100/40 pb-0.5">
                        <span className="text-stone-450">Strategic Reserve</span>
                        <span className="font-mono font-bold text-stone-700">{formatShortCurrency(famAum.strategicReserve)}</span>
                      </div>
                      <div className="flex justify-between border-b border-stone-100/40 pb-0.5">
                        <span className="text-stone-450">Philanthropic Trust</span>
                        <span className="font-mono font-bold text-[#A98C5A]">{formatShortCurrency(famAum.philanthropicTrust)}</span>
                      </div>
                      <div className="flex justify-between border-b border-stone-100/40 pb-0.5">
                        <span className="text-stone-450">Legacy Trust</span>
                        <span className="font-mono font-bold text-stone-700">{formatShortCurrency(famAum.legacyTrust)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Associated Households list Section */}
                <div className="bg-white border border-[#E9E1D2] rounded-2xl p-5 shadow-sm text-left space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                    <div>
                      <h3 className="text-sm font-sans font-extrabold text-[#2A4034]">Associated Households Aggregation</h3>
                      <p className="text-[11.5px] text-stone-400 mt-0.5">Click any household name to explore its member nodes and individual assets.</p>
                    </div>
                    <span className="text-[10px] font-mono bg-stone-100 text-stone-600 px-2.5 py-0.5 rounded-full font-bold">
                      {famHouseholds.length} Family Household{famHouseholds.length !== 1 ? "s" : ""}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs text-[#2A4034]">
                      <thead>
                        <tr className="border-b border-stone-100 bg-stone-50/50 text-[10px] font-mono font-bold text-stone-400 uppercase tracking-widest">
                          <th className="py-3.5 px-4 font-extrabold">Household Group Name</th>
                          <th className="py-3.5 px-4 font-extrabold">Assigned Office Location</th>
                          <th className="py-3.5 px-4 text-center font-extrabold">Individual Nodes</th>
                          <th className="py-3.5 px-4 text-right font-extrabold">Holding Tank</th>
                          <th className="py-3.5 px-4 text-right font-extrabold">Vineyard</th>
                          <th className="py-3.5 px-4 text-right font-extrabold">Storehouses</th>
                          <th className="py-3.5 px-4 text-right font-extrabold">Total Assets</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {famHouseholds.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="py-8 text-center text-stone-400 italic font-mono">
                              No sovereign households linked to this family dynasty.
                            </td>
                          </tr>
                        ) : (
                          famHouseholds.map(hh => {
                            const hhMembers = clients.filter(c => c.householdId === hh.id);
                            const hhLiquid = hhMembers.reduce((sum, m) => sum + (m.liquidManaged || 0), 0);
                            const hhTrust = hhMembers.reduce((sum, m) => sum + (m.privateTrustLocked || 0), 0);
                            const hhCold = hhMembers.reduce((sum, m) => sum + (m.coldVaultIsolated || 0), 0);
                            const hhCombined = hhLiquid + hhTrust + hhCold;
                            return (
                              <tr 
                                key={hh.id} 
                                onClick={() => {
                                  setSelectedHouseholdId(hh.id);
                                  setIsViewingHouseholdDetail(true);
                                  setIsViewingFamilyDetail(false);
                                }}
                                className="hover:bg-stone-50 text-stone-700 transition-colors cursor-pointer"
                                title={`Open ${hh.name} profile`}
                              >
                                <td className="py-3.5 px-4">
                                  <div className="flex items-center gap-2">
                                    <Home className="h-4 w-4 text-[#A98C5A] shrink-0" />
                                    <span className="font-extrabold text-[12.5px] text-stone-850 hover:text-[#A98C5A] transition-colors">
                                      {hh.name}
                                    </span>
                                  </div>
                                </td>
                                <td className="py-3.5 px-4 font-medium text-stone-500">
                                  {hh.location}
                                </td>
                                <td className="py-3.5 px-4 text-center font-mono font-bold text-stone-500">
                                  {hhMembers.length} nodes
                                </td>
                                <td className="py-3.5 px-4 text-right font-mono text-stone-600">
                                  {formatShortCurrency(hhLiquid)}
                                </td>
                                <td className="py-3.5 px-4 text-right font-mono text-[#A98C5A]/80">
                                  {formatShortCurrency(hhTrust)}
                                </td>
                                <td className="py-3.5 px-4 text-right font-mono text-stone-500">
                                  {formatShortCurrency(hhCold)}
                                </td>
                                <td className="py-3.5 px-4 text-right font-mono font-extrabold text-stone-900">
                                  {formatShortCurrency(hhCombined)}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Expanded Family Members List */}
                <div className="bg-white border border-[#E9E1D2] rounded-2xl p-5 shadow-sm text-left space-y-4">
                  <div>
                    <h3 className="text-sm font-sans font-extrabold text-[#2A4034]">Consolidated Member Nodes Directory</h3>
                    <p className="text-[11.5px] text-stone-400 mt-0.5">Continuous ledger of all individual private nodes in this family. Select to open profile.</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs text-[#2A4034]">
                      <thead>
                        <tr className="border-b border-stone-100 bg-stone-50/50 text-[10px] font-mono font-bold text-stone-400 uppercase tracking-widest">
                          <th className="py-3 px-4 font-extrabold">Member Node Name</th>
                          <th className="py-3 px-3 font-extrabold">Household Unit</th>
                          <th className="py-3 px-4 font-extrabold">Jurisdiction</th>
                          <th className="py-3 px-4 font-extrabold">E-mail Connection</th>
                          <th className="py-3 px-4 text-right font-extrabold">Total Combined Assets</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {famMembers.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="py-6 text-center text-stone-400 italic">
                              No sovereign members found inside this family's household groups.
                            </td>
                          </tr>
                        ) : (
                          famMembers.map(m => {
                            const combined = (m.liquidManaged || 0) + (m.privateTrustLocked || 0) + (m.coldVaultIsolated || 0);
                            const hhObj = households.find(h => h.id === m.householdId);
                            return (
                              <tr 
                                key={m.id}
                                onClick={() => {
                                  setSelectedId(m.id);
                                  setIsViewingDetail(true);
                                  setIsViewingFamilyDetail(false);
                                }}
                                className="hover:bg-stone-50 cursor-pointer text-stone-700"
                              >
                                <td className="py-3.5 px-4">
                                  <div className="flex items-center gap-2">
                                    <div className="h-6 w-6 rounded-full bg-stone-100 text-[#A98C5A] flex items-center justify-center font-bold text-[10px]">
                                      {m.avatar}
                                    </div>
                                    <span className="font-bold text-[12px] text-stone-850 hover:text-[#A98C5A] transition-all">
                                      {m.name}
                                    </span>
                                  </div>
                                </td>
                                <td className="py-3.5 px-3 font-mono font-bold text-stone-500">
                                  {hhObj ? hhObj.name.replace(" Household", "") : "--"}
                                </td>
                                <td className="py-3.5 px-4 font-serif italic text-stone-400 text-[11px]">
                                  {m.jurisdiction}
                                </td>
                                <td className="py-3.5 px-4 text-stone-500 font-sans">
                                  {m.email}
                                </td>
                                <td className="py-3.5 px-4 text-right font-mono font-bold text-stone-900">
                                  {formatShortCurrency(combined)}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            );
          })()
        ) : isViewingHouseholdDetail ? (
          /* =========================================================================
             SCREEN 3: COHESIVE HOUSEHOLD PROFILE DETAILED VIEW (NEW!)
             ========================================================================= */
          (() => {
            const activeHousehold = households.find(h => h.id === selectedHouseholdId) || households[0];
            const members = clients.filter(c => c.householdId === activeHousehold.id);

            const hhAum = getHouseholdAumDetails(activeHousehold.id, clients);
            const totalCombined = hhAum.holdingTank + hhAum.vineyard + hhAum.storehouseTotal;

            const formatCurrency = (val: number) => {
              return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
            };

            const formatShortCurrency = (val: number) => {
              if (val >= 1000000) return `$${(val / 1000000).toFixed(2)}M`;
              return formatCurrency(val);
            };

            return (
              <motion.div
                key="crm-household-detail"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
                className="space-y-4 text-left"
              >
                {/* Top Breadcrumbs */}
                <div className="flex items-center gap-1.5 text-xs font-sans text-stone-500 text-left">
                  <button 
                    onClick={() => {
                      setIsViewingHouseholdDetail(false);
                      setCrmViewMode("households");
                    }} 
                    className="hover:text-[#A98C5A] transition-colors cursor-pointer font-extrabold flex items-center gap-1"
                  >
                    <ArrowLeft className="h-3 w-3" /> Households
                  </button>
                  <ChevronRight className="h-3 w-3 text-stone-400" />
                  <span className="text-stone-800 font-bold">{activeHousehold.name}</span>
                </div>

                {/* Profile Header Box */}
                <div className="bg-white border border-[#E9E1D2] rounded-2xl p-5 text-left shadow-sm space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100/70 pb-4">
                    <div className="flex items-center gap-4">
                      {/* Big Circular Icon */}
                      <div className="h-16 w-16 rounded-full bg-[#FAF8F5] border border-[#E9E1D2] text-[#A98C5A] flex items-center justify-center font-extrabold shadow-inner select-none shrink-0">
                        <Home className="h-8 w-8" />
                      </div>

                      {/* Name section */}
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono font-bold text-[#A98C5A] uppercase tracking-widest pl-0.5">Family Office Aggregation</span>
                        <h1 className="text-xl font-sans font-extrabold text-stone-900 leading-none">
                          {activeHousehold.name}
                        </h1>
                      </div>
                    </div>

                    {/* Top Actions panel */}
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => {
                          setIsViewingHouseholdDetail(false);
                          setCrmViewMode("households");
                        }}
                        className="px-4 py-2 border border-stone-200 hover:bg-stone-50 text-xs font-bold font-sans text-stone-700 rounded-xl flex items-center gap-1.5 cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5 text-stone-400" />
                        Back to Registry
                      </button>

                      <button 
                        onClick={() => {
                          const newLoc = window.prompt("Update household location:", activeHousehold.location);
                          if (newLoc && newLoc.trim()) {
                            setHouseholds(prev => prev.map(h => h.id === activeHousehold.id ? { ...h, location: newLoc } : h));
                          }
                        }}
                        className="px-5 py-2 bg-[#2A4034] hover:bg-[#1E2F26] text-white font-sans font-extrabold text-xs rounded-xl shadow-xs cursor-pointer select-none transition-all flex items-center gap-1.5"
                      >
                        <Pencil className="h-3.5 w-3.5 text-white" />
                        Edit Location
                      </button>
                    </div>
                  </div>

                  {/* Attributes Row details */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-1 text-xs">
                    {/* Location */}
                    <div className="md:col-span-4 space-y-1">
                      <div className="flex items-center gap-1 text-[11px] font-sans font-medium text-stone-400">
                        <span>Primary physical location</span>
                      </div>
                      <div className="flex items-center gap-2 text-stone-850">
                        <MapPin className="h-4 w-4 text-stone-400 shrink-0" />
                        <span className="font-semibold">{activeHousehold.location}</span>
                      </div>
                    </div>

                    {/* Vertical Divider 1 */}
                    <div className="hidden md:block w-[1px] bg-stone-100" />

                    {/* Nodes Count */}
                    <div className="md:col-span-3 space-y-1">
                      <div className="flex items-center gap-1 text-[11px] font-sans font-medium text-stone-400">
                        <span>Sovereign nodes in registry</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-stone-850 font-bold font-mono">
                        <Users className="h-4 w-4 text-[#A98C5A] shrink-0" />
                        <span>{members.length} Active Node{members.length !== 1 ? "s" : ""}</span>
                      </div>
                    </div>

                    {/* Vertical Divider 2 */}
                    <div className="hidden md:block w-[1px] bg-stone-100" />

                    {/* Description */}
                    <div className="md:col-span-4 space-y-1">
                      <span className="text-[11px] font-sans font-medium text-stone-400 block mb-1">Custody Allocation Tier</span>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 text-[10px] font-mono leading-none bg-emerald-50 border border-emerald-100 text-[#00A86B] rounded font-bold uppercase shrink-0">
                          Consolidated Multi-Sig Approved
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Aggregate Bento Box Stats Grid of household */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
                  {/* Holding Tank */}
                  <div className="bg-white border border-[#E9E1D2] rounded-2xl p-4 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-1 h-full bg-stone-700" />
                    <span className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-wider block">Aggregate Holding Tank</span>
                    <div className="mt-1.5 flex items-baseline gap-1">
                      <span className="text-xl font-mono font-extrabold text-[#2A4034]">{formatCurrency(hhAum.holdingTank)}</span>
                    </div>
                    <div className="mt-1 text-[10px] text-stone-400 font-sans">Liquid assets for sovereign deployment</div>
                  </div>

                  {/* Vineyard */}
                  <div className="bg-white border border-[#E9E1D2] rounded-2xl p-4 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-1 h-full bg-[#A98C5A]" />
                    <span className="text-[10px] font-mono font-bold text-[#A98C5A] uppercase tracking-wider block">Generational Vineyard</span>
                    <div className="mt-1.5 flex items-baseline gap-1">
                      <span className="text-xl font-mono font-extrabold text-[#A98C5A]">{formatCurrency(hhAum.vineyard)}</span>
                    </div>
                    <div className="mt-1 text-[10px] text-stone-400 font-sans">Generational structured trust holdings</div>
                  </div>

                  {/* Household Storehouses Ledger */}
                  <div className="bg-[#FAF8F5]/60 border border-[#E9E1D2] rounded-2xl p-4 shadow-sm relative overflow-hidden col-span-1 sm:col-span-2 lg:col-span-2 font-sans-serif">
                    <div className="absolute top-0 left-0 w-1 h-full bg-[#2A4034]" />
                    <div className="flex justify-between items-center mb-1 pb-1 border-b border-stone-100">
                      <span className="text-[10px] font-mono font-bold text-stone-450 uppercase tracking-wider block">Household Storehouses Ledger</span>
                      <span className="text-sm font-mono font-extrabold text-[#2A4034]">{formatCurrency(hhAum.storehouseTotal)}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[10px] pt-1">
                      <div className="flex justify-between border-b border-stone-100/40 pb-0.5">
                        <span className="text-stone-450">Liquidity Reserve</span>
                        <span className="font-mono font-bold text-stone-700">{formatShortCurrency(hhAum.liquidityReserve)}</span>
                      </div>
                      <div className="flex justify-between border-b border-stone-100/40 pb-0.5">
                        <span className="text-stone-450">Strategic Reserve</span>
                        <span className="font-mono font-bold text-stone-700">{formatShortCurrency(hhAum.strategicReserve)}</span>
                      </div>
                      <div className="flex justify-between border-b border-stone-100/40 pb-0.5">
                        <span className="text-stone-450">Philanthropic Trust</span>
                        <span className="font-mono font-bold text-[#A98C5A]">{formatShortCurrency(hhAum.philanthropicTrust)}</span>
                      </div>
                      <div className="flex justify-between border-b border-stone-100/40 pb-0.5">
                        <span className="text-stone-450">Legacy Trust</span>
                        <span className="font-mono font-bold text-stone-700">{formatShortCurrency(hhAum.legacyTrust)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Members list Table section */}
                <div className="bg-white border border-[#E9E1D2] rounded-2xl p-5 shadow-sm text-left space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                    <div>
                      <h3 className="text-sm font-sans font-extrabold text-[#2A4034]">Household Registered Members Directory</h3>
                      <p className="text-[11.5px] text-stone-400 mt-0.5">Click any member profile block to navigate to their individual contact profile ledger.</p>
                    </div>
                    <span className="text-[10px] font-mono bg-stone-100 text-stone-600 px-2.5 py-0.5 rounded-full font-bold">
                      {members.length} Member{members.length !== 1 ? "s" : ""}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs text-[#2A4034]">
                      <thead>
                        <tr className="border-b border-stone-100 bg-stone-50/50 text-[10px] font-mono font-bold text-stone-450 uppercase tracking-widest">
                          <th className="py-3 px-4 font-extrabold">Member Name</th>
                          <th className="py-3 px-4 font-extrabold">Jurisdiction / Location</th>
                          <th className="py-3 px-4 font-extrabold">E-mail Connection</th>
                          <th className="py-3 px-4 font-extrabold">Contact Phone</th>
                          <th className="py-3 px-4 text-right font-extrabold">Holding Tank</th>
                          <th className="py-3 px-4 text-right font-extrabold">Vineyard</th>
                          <th className="py-3 px-4 text-right font-extrabold">Storehouses</th>
                          <th className="py-3 px-4 text-right font-extrabold">Cumulative</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {members.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="py-8 text-center text-stone-400 italic font-mono">
                              No sovereign members have been placed in this household aggregation.
                            </td>
                          </tr>
                        ) : (
                          members.map(m => {
                            const combined = (m.liquidManaged || 0) + (m.privateTrustLocked || 0) + (m.coldVaultIsolated || 0);
                            return (
                              <tr 
                                key={m.id} 
                                onClick={() => {
                                  setSelectedId(m.id);
                                  setIsViewingDetail(true);
                                  setIsViewingHouseholdDetail(false);
                                }}
                                className="hover:bg-stone-50 text-stone-700 transition-colors cursor-pointer"
                                title={`Open ${m.name}'s contact profile ledger`}
                              >
                                <td className="py-3.5 px-4">
                                  <div className="flex items-center gap-2">
                                    <div className="h-6 w-6 rounded-full bg-stone-100 text-[#A98C5A] flex items-center justify-center font-bold text-[10px]">
                                      {m.avatar}
                                    </div>
                                    <span className="font-extrabold text-[12.5px] text-stone-850 hover:text-[#A98C5A] transition-colors">
                                      {m.name}
                                    </span>
                                  </div>
                                </td>
                                <td className="py-3.5 px-4 font-serif italic text-stone-450 font-sans font-medium text-[11.5px]">
                                  {m.jurisdiction || "Sovereign Node"}
                                </td>
                                <td className="py-3.5 px-4 font-medium text-stone-500 font-sans text-[11.5px]">
                                  {m.email}
                                </td>
                                <td className="py-3.5 px-4 font-mono font-medium text-stone-500">
                                  {m.phone || "--"}
                                </td>
                                <td className="py-3.5 px-4 text-right font-mono text-stone-600 font-medium">
                                  {formatShortCurrency(m.liquidManaged || 0)}
                                </td>
                                <td className="py-3.5 px-4 text-right font-mono text-[#A98C5A]/80 font-medium">
                                  {formatShortCurrency(m.privateTrustLocked || 0)}
                                </td>
                                <td className="py-3.5 px-4 text-right font-mono text-stone-500 font-medium">
                                  {formatShortCurrency(m.coldVaultIsolated || 0)}
                                </td>
                                <td className="py-3.5 px-4 text-right font-mono font-extrabold text-stone-900">
                                  {formatShortCurrency(combined)}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            );
          })()
        ) : !isViewingDetail ? (
          /* =========================================================================
             SCREEN 1: THE ALL CONTACTS REGISTRY TABLE (MATCHES SCREENSHOT 1)
             ========================================================================= */
          <motion.div
            key="crm-list-view"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.15 }}
          >
            {/* Control Bar */}
            <div className="bg-white border text-left border-[#E9E1D2] rounded-2xl p-4 mb-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex items-center gap-1 cursor-pointer">
                  <h2 className="text-sm font-sans font-extrabold text-[#2A4034]">All contacts</h2>
                  <span className="text-stone-400 font-medium text-xs">({clients.length + leads.length + generalContacts.length})</span>
                  <ChevronDown className="h-4 w-4 text-stone-400 -ml-0.5" />
                </div>
                
                <div className="flex flex-wrap items-center bg-stone-100/70 p-0.5 rounded-lg border border-stone-200 gap-0.5">
                  <button
                    onClick={() => setCrmViewMode("individuals")}
                    className={`px-3 py-1 text-[11px] font-sans font-bold rounded-md transition-all cursor-pointer ${
                      crmViewMode === "individuals"
                        ? "bg-white text-[#2A4034] shadow-xs"
                        : "text-stone-500 hover:text-stone-850"
                    }`}
                  >
                    Individuals
                  </button>
                  <button
                    onClick={() => setCrmViewMode("households")}
                    className={`px-3 py-1 text-[11px] font-sans font-bold rounded-md transition-all cursor-pointer ${
                      crmViewMode === "households"
                        ? "bg-white text-[#2A4034] shadow-xs"
                        : "text-stone-500 hover:text-stone-850"
                    }`}
                  >
                    Households
                  </button>
                  <button
                    onClick={() => setCrmViewMode("families")}
                    className={`px-3 py-1 text-[11px] font-sans font-bold rounded-md transition-all cursor-pointer ${
                      crmViewMode === "families"
                        ? "bg-white text-[#2A4034] shadow-xs"
                        : "text-stone-500 hover:text-stone-850"
                    }`}
                  >
                    Families
                  </button>
                  <button
                    onClick={() => setCrmViewMode("leads")}
                    className={`px-3 py-1 text-[11px] font-sans font-bold rounded-md transition-all cursor-pointer ${
                      crmViewMode === "leads"
                        ? "bg-white text-[#2A4034] shadow-xs"
                        : "text-stone-500 hover:text-stone-850"
                    }`}
                  >
                    Leads
                  </button>
                  <button
                    onClick={() => setCrmViewMode("general")}
                    className={`px-3 py-1 text-[11px] font-sans font-bold rounded-md transition-all cursor-pointer ${
                      crmViewMode === "general"
                        ? "bg-white text-[#2A4034] shadow-xs"
                        : "text-stone-500 hover:text-stone-850"
                    }`}
                  >
                    General / Vendors
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Filter Options */}
                <button 
                  onClick={() => setIsFiltersExpanded(!isFiltersExpanded)}
                  className={`px-3 py-1.5 border rounded-xl flex items-center gap-1.5 text-xs font-medium cursor-pointer transition-all ${
                    isFiltersExpanded || pipelineFilter !== "all" || tierFilter !== "all" || sortBy !== "name"
                      ? "bg-[#FAF8F5] border-[#A98C5A] text-[#A98C5A] font-bold"
                      : "bg-white border-[#E9E1D2] text-stone-600 hover:text-stone-800"
                  }`}
                >
                  <Filter className="h-3.5 w-3.5 text-current" />
                  Filter
                </button>

                {/* Custom Action Config Button */}
                <button 
                  onClick={() => {
                    setPipelineFilter("all");
                    setTierFilter("all");
                    setSortBy("name");
                  }}
                  className="p-1.5 border border-[#E9E1D2] rounded-lg text-stone-500 hover:text-stone-800 bg-white"
                  title="Reset list settings"
                >
                  <Settings className="h-3.5 w-3.5" />
                </button>

                {/* Import / Export dropdown */}
                <div className="relative group">
                  <button className="px-3 py-1.5 border border-[#E9E1D2] rounded-xl bg-white hover:bg-stone-50 text-xs font-medium text-stone-700 flex items-center gap-1.5 cursor-pointer">
                    Import / Export
                    <ChevronDown className="h-3 w-3 text-stone-400" />
                  </button>
                  <div className="absolute right-0 top-full mt-1 hidden group-hover:block bg-white border border-[#EBE6DC] rounded-xl shadow-lg py-1.5 w-42 z-10 text-left">
                    <button 
                      onClick={() => {
                        const blob = new Blob([JSON.stringify({ clients, leads, generalContacts }, null, 2)], { type: "application/json" });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = "ProsperWise_Contact_Registry.json";
                        a.click();
                      }}
                      className="w-full px-4 py-2 text-xs text-stone-600 hover:bg-stone-50 hover:text-stone-900 flex items-center gap-1.5 text-left font-sans"
                    >
                      <Download className="h-3.5 w-3.5" /> Export DB as JSON
                    </button>
                    <button 
                      onClick={() => setIsAddNodeOpen(true)}
                      className="w-full px-4 py-2 text-xs text-stone-600 hover:bg-stone-50 hover:text-stone-900 flex items-center gap-1.5 text-left font-sans"
                    >
                      <Plus className="h-3.5 w-3.5" /> Quick Register Contact
                    </button>
                  </div>
                </div>

                {/* Main "+ Add Contact" */}
                <button
                  onClick={() => setIsAddNodeOpen(true)}
                  className="px-3.5 py-1.5 bg-[#2A4034] hover:bg-[#1E2F26] text-white rounded-xl text-xs font-bold leading-none cursor-pointer flex items-center gap-1 transition-all duration-150"
                >
                  <Plus className="h-3.5 w-3.5 text-white" /> Add Connection
                </button>
              </div>
            </div>

            {/* Expandable Advanced Filtering panel inside registry */}
            {isFiltersExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden mb-4"
              >
                <div className="p-4 bg-white border border-[#E9E1D2] rounded-2xl grid grid-cols-1 md:grid-cols-4 gap-4 text-left">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-[#A98C5A] uppercase tracking-wider block">Search Directory</label>
                    <div className="relative">
                      <Search className="absolute left-3 inset-y-0 my-auto h-3.5 w-3.5 text-stone-400" />
                      <input 
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Type to search..."
                        className="w-full bg-white border border-[#E9E1D2] rounded-xl pl-8.5 pr-3 py-1.5 text-xs font-sans placeholder-stone-400 focus:outline-none focus:border-[#A98C5A] focus:ring-0"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-wider block">Membership Tier</label>
                    <select
                      value={tierFilter}
                      onChange={(e) => setTierFilter(e.target.value)}
                      className="w-full bg-white border border-[#E9E1D2] rounded-xl px-3 py-1.5 text-xs text-[#2A4034] focus:outline-none cursor-pointer"
                    >
                      <option value="all">All Tiers</option>
                      <option value="1">Tier 1 (Family Leaders)</option>
                      <option value="2">Tier 2 (Sovereign Partners)</option>
                      <option value="3">Tier 3 (Individual Nodes)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-wider block">Pipeline Stage</label>
                    <select
                      value={pipelineFilter}
                      onChange={(e) => setPipelineFilter(e.target.value)}
                      className="w-full bg-white border border-[#E9E1D2] rounded-xl px-3 py-1.5 text-xs text-[#2A4034] focus:outline-none cursor-pointer"
                    >
                      <option value="all">All Pipeline Stages</option>
                      <option value="lead">Leads only</option>
                      <option value="onboarding">In Onboarding</option>
                      <option value="staged">Asset Staged</option>
                      <option value="audited">Compliance Audited</option>
                      <option value="settled">Fully Settled</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-wider block">Sort Order</label>
                    <div className="flex gap-2">
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="flex-1 bg-white border border-[#E9E1D2] rounded-xl px-3 py-1.5 text-xs text-[#2A4034] focus:outline-none cursor-pointer"
                      >
                        <option value="name">Name (Alphabetical)</option>
                        <option value="tier">Priority Tier</option>
                        <option value="assets">Total Wealth Assets</option>
                      </select>
                      <button
                        onClick={() => setSortOrder(prev => prev === "asc" ? "desc" : "asc")}
                        className="border border-[#E9E1D2] hover:bg-stone-50 px-3 rounded-xl text-xs font-mono font-bold uppercase transition-colors"
                      >
                        {sortOrder}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Main Interactive Work Area */}
            {crmViewMode === "individuals" ? (
              <div className="bg-white border border-[#E9E1D2] rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-stone-100 bg-stone-50/50 text-[10px] font-mono font-bold text-stone-400 uppercase tracking-widest">
                        <th className="py-4.5 px-4 w-12 text-center">
                          <input 
                            type="checkbox"
                            checked={filteredClients.length > 0 && filteredClients.every(c => selectedRows[c.id])}
                            onChange={toggleSelectAll}
                            className="h-3.5 w-3.5 accent-[#A98C5A] rounded cursor-pointer border-[#E9E1D2] focus:ring-0"
                          />
                        </th>
                        <th className="py-4.5 px-4 font-extrabold">Name</th>
                        <th className="py-4.5 px-4 font-extrabold">Email</th>
                        <th className="py-4.5 px-4 font-extrabold">Phone</th>
                        <th className="py-4.5 px-4 font-extrabold">Address</th>
                        <th className="py-4.5 px-4 font-extrabold">Household</th>
                        <th className="py-4.5 px-4 font-extrabold">Last activity</th>
                        <th className="py-4.5 px-4 w-12 text-center"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 text-xs">
                      {filteredClients.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-12 text-center text-stone-400 font-sans">
                            No active contacts found matching your filters.
                          </td>
                        </tr>
                      ) : (
                        filteredClients.map((cli) => {
                          const isSelected = !!selectedRows[cli.id];
                          const hasPhone = !!cli.phone;
                          const hasAddress = !!cli.address;
                          
                          // Determine dynamic aesthetic avatar backgrounds
                          const avatarBg = cli.avatar === "LI" ? "bg-cyan-100 text-cyan-700"
                                         : cli.avatar === "R" ? "bg-purple-100 text-purple-700"
                                         : cli.avatar === "CM" ? "bg-fuchsia-100 text-fuchsia-700"
                                         : cli.avatar === "SH" ? "bg-stone-100 text-[#A98C5A]"
                                         : cli.avatar === "EP" ? "bg-emerald-100 text-emerald-700"
                                         : cli.avatar === "DL" ? "bg-indigo-100 text-indigo-700"
                                         : cli.avatar === "S" ? "bg-rose-100 text-rose-700"
                                         : "bg-stone-100 text-stone-700";

                          return (
                            <tr 
                              key={cli.id}
                              className={`hover:bg-stone-50 transition-all cursor-pointer ${
                                isSelected ? "bg-[#FAF8F5]" : ""
                              }`}
                            >
                              <td 
                                className="py-4 px-4 text-center cursor-default"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <input 
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => toggleSelectRow(cli.id)}
                                  className="h-3.5 w-3.5 accent-[#A98C5A] rounded cursor-pointer border-[#E9E1D2] focus:ring-0"
                                />
                              </td>
                              
                              {/* Name column */}
                              <td 
                                className="py-4 px-4 font-sans text-stone-850"
                                onClick={() => {
                                  setSelectedId(cli.id);
                                  setIsViewingDetail(true);
                                }}
                              >
                                <div className="text-left">
                                  <span className="font-extrabold text-[13px] block hover:text-[#A98C5A] transition-colors">
                                    {cli.name}
                                  </span>
                                  {cli.username && (
                                    <span className="text-[11px] text-stone-400 font-sans block">
                                      &quot;{cli.username}&quot;
                                    </span>
                                  )}
                                </div>
                              </td>

                              {/* Email & subscription status */}
                              <td 
                                className="py-4 px-4 text-left"
                                onClick={() => {
                                  setSelectedId(cli.id);
                                  setIsViewingDetail(true);
                                }}
                              >
                                <div>
                                  <span className="text-[12px] text-stone-700 hover:text-stone-950 font-medium block">
                                    {cli.email}
                                  </span>
                                  {cli.subscriptionStatus && (
                                    <span className="inline-block px-1.5 py-0.5 text-[8.5px] font-mono leading-none bg-[#EBE5D9]/40 border border-stone-200 text-stone-600 rounded mt-1 font-bold">
                                      {cli.subscriptionStatus}
                                    </span>
                                  )}
                                </div>
                              </td>

                              {/* Phone */}
                              <td 
                                className="py-4 px-4 text-left font-sans text-stone-600"
                                onClick={() => {
                                  setSelectedId(cli.id);
                                  setIsViewingDetail(true);
                                }}
                              >
                                {hasPhone ? (
                                  <div>
                                    <span className="text-[12px] block">{cli.phone}</span>
                                    {cli.subscriptionStatus === "NEVER SUBSCRIBED" && (
                                      <span className="inline-block px-1.5 py-0.5 text-[8.5px] font-mono leading-none bg-stone-100/70 text-stone-400 rounded mt-1">
                                        NEVER SUBSCRIBED
                                      </span>
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-stone-300 italic font-mono text-[10px]">--</span>
                                )}
                              </td>

                              {/* Address */}
                              <td 
                                className="py-4 px-4 text-left text-stone-600 max-w-[160px] truncate"
                                onClick={() => {
                                  setSelectedId(cli.id);
                                  setIsViewingDetail(true);
                                }}
                              >
                                {hasAddress ? (
                                  <span className="text-[11.5px]">{cli.address}</span>
                                ) : (
                                  <span className="text-stone-300 italic font-mono text-[10px]">--</span>
                                )}
                              </td>

                              {/* Member status */}
                              <td 
                                className="py-4 px-4 text-left"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (cli.householdId) {
                                    setSelectedHouseholdId(cli.householdId);
                                    setIsViewingHouseholdDetail(true);
                                  } else {
                                    setSelectedId(cli.id);
                                    setIsViewingDetail(true);
                                  }
                                }}
                              >
                                {cli.householdId ? (
                                  <button 
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono font-bold leading-none bg-[#F7F4EB] text-[#A98C5A] hover:bg-[#FAF8F5] border border-[#E9E1D2] hover:border-[#A98C5A] hover:text-[#A98C5A] rounded-full uppercase transition-all duration-150 cursor-pointer"
                                    title={`Open ${getHouseholdName(cli.householdId)} Household`}
                                  >
                                    <Home className="h-3.5 w-3.5 shrink-0" />
                                    <span>{getHouseholdName(cli.householdId)}</span>
                                  </button>
                                ) : (
                                  <span className="text-stone-300 text-[10px] font-sans">--</span>
                                )}
                              </td>

                              {/* Last activity */}
                              <td 
                                className="py-4 px-4 text-left text-stone-500 font-sans"
                                onClick={() => {
                                  setSelectedId(cli.id);
                                  setIsViewingDetail(true);
                                }}
                              >
                                <div className="flex items-center gap-1.5 text-stone-500 font-medium">
                                  <Calendar className="h-3.5 w-3.5 text-stone-400" />
                                  <span>{cli.lastActivity || cli.lastContact}</span>
                                </div>
                              </td>

                              {/* Context dropdown action */}
                              <td 
                                className="py-4 px-4 text-center cursor-default"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="relative group/actions inline-block">
                                  <button className="p-1 hover:bg-stone-100 rounded text-stone-400 hover:text-stone-700">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </button>
                                  <div className="absolute right-0 bottom-full mb-1 hidden group-hover/actions/block group-focus-within/actions/block hover:block focus:block bg-white border border-stone-200 rounded-xl shadow-lg py-1.5 w-32 z-10 text-left">
                                    <button 
                                      onClick={() => {
                                        setSelectedId(cli.id);
                                        setIsViewingDetail(true);
                                      }}
                                      className="w-full px-3 py-1.5 text-[11px] text-stone-600 hover:bg-stone-50 flex items-center gap-1"
                                    >
                                      View details
                                    </button>
                                    <button 
                                      onClick={() => {
                                        setSelectedId(cli.id);
                                        openEditModal();
                                      }}
                                      className="w-full px-3 py-1.5 text-[11px] text-stone-600 hover:bg-stone-50 flex items-center gap-1"
                                    >
                                      Edit node
                                    </button>
                                    <button 
                                      onClick={() => handleDeleteClient(cli.id)}
                                      className="w-full px-3 py-1.5 text-[11px] text-red-600 hover:bg-red-50 flex items-center gap-1 font-bold"
                                    >
                                      Delete node
                                    </button>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : crmViewMode === "households" ? (
              /* aggregate households display in cohesive table view mirroring the Contact view */
              <div className="bg-white border border-[#E9E1D2] rounded-2xl overflow-hidden shadow-sm text-left">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs text-[#2A4034]">
                    <thead>
                      <tr className="border-b border-stone-100 bg-stone-50/50 text-[10px] font-mono font-bold text-stone-400 uppercase tracking-widest">
                        <th className="py-4.5 px-4 w-12 text-center"></th>
                        <th className="py-4.5 px-4 font-extrabold">Household Name</th>
                        <th className="py-4.5 px-4 font-extrabold">Primary Location</th>
                        <th className="py-4.5 px-4 font-extrabold text-right">Holding Tank</th>
                        <th className="py-4.5 px-4 text-right font-extrabold">Vineyard</th>
                        <th className="py-4.5 px-4 text-right font-extrabold">Storehouses</th>
                        <th className="py-4.5 px-4 text-right font-extrabold">Total Combined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {households.map((hh) => {
                        const isExpanded = !!expandedHouseholds[hh.id];
                        const members = clients.filter(c => c.householdId === hh.id);

                        const totalLiquid = members.reduce((sum, m) => sum + (m.liquidManaged || 0), 0);
                        const totalTrust = members.reduce((sum, m) => sum + (m.privateTrustLocked || 0), 0);
                        const totalCold = members.reduce((sum, m) => sum + (m.coldVaultIsolated || 0), 0);
                        const totalCombined = totalLiquid + totalTrust + totalCold;

                        const formatCurrency = (val: number) => {
                          if (val >= 1000000) {
                            return `$${(val / 1000000).toFixed(2)}M`;
                          }
                          return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
                        };

                        return (
                          <React.Fragment key={hh.id}>
                            {/* Household Header Row */}
                            <tr 
                              className="hover:bg-[#FAF8F5]/60 transition-all cursor-pointer bg-stone-50/15"
                              onClick={() => {
                                setExpandedHouseholds(prev => ({
                                  ...prev,
                                  [hh.id]: !isExpanded
                                }));
                              }}
                            >
                              <td className="py-4 px-4 text-center">
                                <span className="p-1 hover:bg-stone-150 inline-block rounded text-[#A98C5A] cursor-pointer">
                                  {isExpanded ? (
                                    <ChevronDown className="h-4 w-4" />
                                  ) : (
                                    <ChevronRight className="h-4 w-4" />
                                  )}
                                </span>
                              </td>
                              <td className="py-4 px-4">
                                <div className="flex items-center gap-2">
                                  <Home className="h-4 w-4 text-[#A98C5A] shrink-0" />
                                  <span 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedHouseholdId(hh.id);
                                      setIsViewingHouseholdDetail(true);
                                    }}
                                    className="font-extrabold text-[13px] text-[#2A4034] hover:text-[#A98C5A] hover:underline transition-colors cursor-pointer flex items-center gap-1"
                                    title="Open Household Profile Page"
                                  >
                                    {hh.name}
                                    <ExternalLink className="h-3 w-3 text-stone-300 group-hover:text-[#A98C5A] opacity-60 ml-0.5 inline shrink-0" />
                                  </span>
                                  <span className="ml-1.5 px-1.5 py-0.5 text-[9px] font-mono font-bold bg-[#FAF8F5] border border-stone-200 text-stone-500 rounded-full">
                                    {members.length} node{members.length !== 1 ? "s" : ""}
                                  </span>
                                </div>
                              </td>
                              <td className="py-4 px-4 text-stone-500 font-semibold font-sans">
                                <div className="flex items-center gap-1">
                                  <MapPin className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                                  <span>{hh.location}</span>
                                </div>
                              </td>
                              <td className="py-4 px-4 text-right font-mono font-bold text-stone-700">
                                {formatCurrency(totalLiquid)}
                              </td>
                              <td className="py-4 px-4 text-right font-mono font-bold text-[#A98C5A]">
                                {formatCurrency(totalTrust)}
                              </td>
                              <td className="py-4 px-4 text-right font-mono font-bold text-[#A98C5A]">
                                {formatCurrency(totalCold)}
                              </td>
                              <td className="py-4 px-4 text-right font-mono font-extrabold text-[#2A4034]">
                                {formatCurrency(totalCombined)}
                              </td>
                            </tr>
                            
                            {/* Expanded Members Sub-rows */}
                            {isExpanded && (
                              members.length === 0 ? (
                                <tr className="bg-white">
                                  <td className="py-3 px-4 border-l-2 border-[#A98C5A]/30"></td>
                                  <td colSpan={6} className="py-3 px-4 pl-12 text-stone-400 italic font-mono text-[11px]">
                                    No registered individual nodes inside this household group.
                                  </td>
                                </tr>
                              ) : (
                                members.map((cli) => {
                                  const cliLiquid = cli.liquidManaged || 0;
                                  const cliTrust = cli.privateTrustLocked || 0;
                                  const cliCold = cli.coldVaultIsolated || 0;
                                  const cliCombined = cliLiquid + cliTrust + cliCold;

                                  return (
                                    <tr 
                                      key={cli.id}
                                      className="bg-white hover:bg-stone-50 transition-all cursor-pointer"
                                      onClick={() => {
                                        setSelectedId(cli.id);
                                        setIsViewingDetail(true);
                                      }}
                                    >
                                      {/* Left border indicator */}
                                      <td className="py-3 px-4 border-l-2 border-[#A98C5A]/30 text-center"></td>
                                      <td className="py-3 px-4">
                                        <div className="flex items-center gap-2 pl-4">
                                          <span className="text-stone-300 font-mono text-xs select-none">└─</span>
                                          <div className="text-left">
                                            <span className="font-extrabold text-[12.5px] hover:text-[#A98C5A] transition-colors text-stone-800">
                                              {cli.name}
                                            </span>
                                            {cli.username && (
                                              <span className="text-[10px] text-stone-400 block font-normal">
                                                &quot;{cli.username}&quot;
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      </td>
                                      <td className="py-3 px-4 text-left font-serif italic text-stone-400 font-sans">
                                        {cli.jurisdiction || "Sovereign Node"}
                                      </td>
                                      <td className="py-3 px-4 text-right font-mono text-stone-500">
                                        {formatCurrency(cliLiquid)}
                                      </td>
                                      <td className="py-3 px-4 text-right font-mono text-[#A98C5A]/80">
                                        {formatCurrency(cliTrust)}
                                      </td>
                                      <td className="py-3 px-4 text-right font-mono text-stone-500">
                                        {formatCurrency(cliCold)}
                                      </td>
                                      <td className="py-3 px-4 text-right font-mono font-bold text-stone-600">
                                        {formatCurrency(cliCombined)}
                                      </td>
                                    </tr>
                                  );
                                })
                              )
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : crmViewMode === "families" ? (
              /* aggregate families display in cohesive table view mirroring the Contacts / Households view */
              <div className="bg-[#FAF8F5]/30 border border-[#E9E1D2] rounded-2xl overflow-hidden shadow-sm text-left font-sans">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs text-[#2A4034]">
                    <thead>
                      <tr className="border-b border-[#E9E1D2] bg-white text-[10px] font-mono font-bold text-stone-400 uppercase tracking-widest">
                        <th className="py-4.5 px-4 w-12 text-center"></th>
                        <th className="py-4.5 px-4 font-extrabold text-[10.5px]">Family Dynasty Name</th>
                        <th className="py-4.5 px-4 font-extrabold text-[10.5px]">Representative Head</th>
                        <th className="py-4.5 px-4 font-extrabold text-[10.5px] text-right">Holding Tank</th>
                        <th className="py-4.5 px-4 text-right font-extrabold text-[10.5px]">Vineyard</th>
                        <th className="py-4.5 px-4 text-right font-extrabold text-[10.5px]">Storehouses</th>
                        <th className="py-4.5 px-4 text-right font-extrabold text-[10.5px]">Aggregate Combined Assets</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 bg-white">
                      {families.map((fam) => {
                        const isExpanded = !!expandedFamilies[fam.id];
                        const famHouseholds = households.filter((h) => h.familyId === fam.id);
                        const famMembers = clients.filter(
                          (c) => c.householdId && famHouseholds.some((h) => h.id === c.householdId)
                        );

                        const totalLiquid = famMembers.reduce((sum, m) => sum + (m.liquidManaged || 0), 0);
                        const totalTrust = famMembers.reduce((sum, m) => sum + (m.privateTrustLocked || 0), 0);
                        const totalCold = famMembers.reduce((sum, m) => sum + (m.coldVaultIsolated || 0), 0);
                        const totalCombined = totalLiquid + totalTrust + totalCold;

                        const formatCurrency = (val: number) => {
                          if (val >= 1000000) {
                            return `$${(val / 1000000).toFixed(2)}M`;
                          }
                          return new Intl.NumberFormat("en-US", {
                            style: "currency",
                            currency: "USD",
                            maximumFractionDigits: 0,
                          }).format(val);
                        };

                        return (
                          <React.Fragment key={fam.id}>
                            {/* Family Row */}
                            <tr
                              className="hover:bg-[#FAF8F5]/80 transition-all cursor-pointer bg-[#FAF8F5]/30"
                              onClick={() => {
                                setExpandedFamilies((prev) => ({
                                  ...prev,
                                  [fam.id]: !isExpanded,
                                }));
                              }}
                            >
                              <td className="py-4.5 px-4 text-center">
                                <span className="p-1 inline-block rounded text-[#A98C5A] cursor-pointer">
                                  {isExpanded ? (
                                    <ChevronDown className="h-4 w-4" />
                                  ) : (
                                    <ChevronRight className="h-4 w-4" />
                                  )}
                                </span>
                              </td>
                              <td className="py-4.5 px-4">
                                <div className="flex items-center gap-2">
                                  <Layers className="h-4 w-4 text-[#A98C5A] shrink-0" />
                                  <span
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedFamilyId(fam.id);
                                      setIsViewingFamilyDetail(true);
                                    }}
                                    className="font-extrabold text-[13px] text-[#2A4034] hover:text-[#A98C5A] hover:underline transition-colors cursor-pointer flex items-center gap-1"
                                    title="Open Family Profile Page"
                                  >
                                    {fam.name}
                                    <ExternalLink className="h-3 w-3 text-stone-300 group-hover:text-[#A98C5A] opacity-60 ml-0.5 inline shrink-0" />
                                  </span>
                                  <span className="ml-[6px] px-2 py-0.5 text-[9px] font-mono leading-none bg-[#FAF8F5] border border-[#E9E1D2] text-[#A98C5A] rounded">
                                    {famHouseholds.length} Households
                                  </span>
                                </div>
                              </td>
                              <td className="py-4.5 px-4">
                                <span className="font-serif italic text-stone-600 text-[12.5px] font-medium">
                                  {fam.headOfFamily}
                                </span>
                              </td>
                              <td className="py-4.5 px-4 text-right font-mono font-bold text-stone-600">
                                {formatCurrency(totalLiquid)}
                              </td>
                              <td className="py-4.5 px-4 text-right font-mono font-bold text-[#A98C5A]">
                                {formatCurrency(totalTrust)}
                              </td>
                              <td className="py-4.5 px-4 text-right font-mono font-bold text-stone-600">
                                {formatCurrency(totalCold)}
                              </td>
                              <td className="py-4.5 px-4 text-right font-mono font-extrabold text-stone-850">
                                {formatCurrency(totalCombined)}
                              </td>
                            </tr>

                            {/* Family Households Sub-rows + Individuals nested */}
                            {isExpanded &&
                              (famHouseholds.length === 0 ? (
                                <tr className="bg-white">
                                  <td></td>
                                  <td colSpan={6} className="py-3 px-4 pl-12 text-stone-400 italic font-mono text-[11px]">
                                    No registered family households placed inside this dynasty.
                                  </td>
                                </tr>
                              ) : (
                                famHouseholds.map((hh) => {
                                  const hhMembers = clients.filter((c) => c.householdId === hh.id);
                                  const hhLiquid = hhMembers.reduce((sum, m) => sum + (m.liquidManaged || 0), 0);
                                  const hhTrust = hhMembers.reduce((sum, m) => sum + (m.privateTrustLocked || 0), 0);
                                  const hhCold = hhMembers.reduce((sum, m) => sum + (m.coldVaultIsolated || 0), 0);
                                  const hhCombined = hhLiquid + hhTrust + hhCold;

                                  return (
                                    <React.Fragment key={hh.id}>
                                      {/* Household nested row */}
                                      <tr
                                        className="bg-stone-50/40 hover:bg-[#FAF8F5]/50 transition-all cursor-pointer"
                                        onClick={() => {
                                          setSelectedHouseholdId(hh.id);
                                          setIsViewingHouseholdDetail(true);
                                        }}
                                      >
                                        <td className="py-3 px-4 border-l-2 border-[#A98C5A]/30 text-center"></td>
                                        <td className="py-3 px-4">
                                          <div className="flex items-center gap-2 pl-4">
                                            <span className="text-stone-300 font-mono text-xs select-none">└─</span>
                                            <div className="text-left flex items-center gap-1.5">
                                              <Home className="h-3.5 w-3.5 text-[#A98C5A] shrink-0" />
                                              <span className="font-extrabold text-[12px] hover:text-[#A98C5A] transition-colors text-stone-800">
                                                {hh.name}
                                              </span>
                                              <span className="text-[9px] font-mono text-stone-500 bg-stone-150 rounded-full px-1.5 py-0.2">
                                                {hhMembers.length} nodes
                                              </span>
                                            </div>
                                          </div>
                                        </td>
                                        <td className="py-3 px-4 text-left font-sans text-stone-405">
                                          <div className="flex items-center gap-1">
                                            <MapPin className="h-3 w-3 text-stone-400 shrink-0" />
                                            <span className="text-[11px] font-medium text-stone-500">{hh.location}</span>
                                          </div>
                                        </td>
                                        <td className="py-3 px-4 text-right font-mono text-stone-500">
                                          {formatCurrency(hhLiquid)}
                                        </td>
                                        <td className="py-3 px-4 text-right font-mono text-[#A98C5A]/80">
                                          {formatCurrency(hhTrust)}
                                        </td>
                                        <td className="py-3 px-4 text-right font-mono text-stone-500">
                                          {formatCurrency(hhCold)}
                                        </td>
                                        <td className="py-3 px-4 text-right font-mono font-medium text-stone-600">
                                          {formatCurrency(hhCombined)}
                                        </td>
                                      </tr>

                                      {/* Individual member nodes nested UNDER their household */}
                                      {hhMembers.map((m) => {
                                        const mCombined = (m.liquidManaged || 0) + (m.privateTrustLocked || 0) + (m.coldVaultIsolated || 0);
                                        return (
                                          <tr 
                                            key={m.id}
                                            className="bg-[#FAF8F5]/10 hover:bg-[#FAF8F5]/30 transition-all cursor-pointer"
                                            onClick={() => {
                                              setSelectedId(m.id);
                                              setIsViewingDetail(true);
                                            }}
                                          >
                                            <td className="py-2.5 px-4 border-l-2 border-transparent text-center"></td>
                                            <td className="py-2.5 px-4" colSpan={2}>
                                              <div className="flex items-center gap-2 pl-12">
                                                <span className="text-stone-300 font-mono text-xs select-none">└──</span>
                                                <div className="h-5 w-5 rounded-full bg-stone-100 border border-stone-200 text-[#2A4034] flex items-center justify-center font-extrabold text-[9px]">
                                                  {m.avatar}
                                                </div>
                                                <div className="text-left">
                                                  <span className="font-bold text-[11.5px] hover:text-[#A98C5A] text-stone-700">
                                                    {m.name}
                                                  </span>
                                                  <span className="text-[9px] font-mono text-stone-400 ml-2">({m.role})</span>
                                                </div>
                                              </div>
                                            </td>
                                            <td className="py-2.5 px-4 text-right font-mono text-stone-500 font-medium">
                                              {formatCurrency(m.liquidManaged || 0)}
                                            </td>
                                            <td className="py-2.5 px-4 text-right font-mono text-[#A98C5A]/70">
                                              {formatCurrency(m.privateTrustLocked || 0)}
                                            </td>
                                            <td className="py-2.5 px-4 text-right font-mono text-stone-400">
                                              {formatCurrency(m.coldVaultIsolated || 0)}
                                            </td>
                                            <td className="py-2.5 px-4 text-right font-mono text-stone-500">
                                              {formatCurrency(mCombined)}
                                            </td>
                                          </tr>
                                        );
                                      })}
                                    </React.Fragment>
                                  );
                                })
                              ))}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : crmViewMode === "leads" ? (
              /* aggregate leads display in cohesive high-craft table view */
              <div className="bg-white border border-[#E9E1D2] rounded-2xl overflow-hidden shadow-sm text-left font-sans">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs text-[#2A4034]">
                    <thead>
                      <tr className="border-b border-[#E9E1D2] bg-stone-50/50 text-[10px] font-mono font-bold text-stone-400 uppercase tracking-widest">
                        <th className="py-4.5 px-4 font-extrabold text-[10.5px]">Prospect Name</th>
                        <th className="py-4.5 px-4 font-extrabold text-[10.5px]">Acquisition Source</th>
                        <th className="py-4.5 px-4 font-extrabold text-[10.5px]">Connection Phone</th>
                        <th className="py-4.5 px-4 font-extrabold text-[10.5px] text-center">Priority Temperature</th>
                        <th className="py-4.5 px-4 text-right font-extrabold text-[10.5px]">Est. Asset Base</th>
                        <th className="py-4.5 px-4 text-right font-extrabold text-[10.5px]">Last Contact</th>
                        <th className="py-4.5 px-4 text-center font-extrabold text-[10.5px]">System Process Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {leads.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-12 text-center text-stone-400 italic font-medium">
                            No active prospect leads initialized.
                          </td>
                        </tr>
                      ) : (
                        leads
                          .filter(l => 
                            l.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            l.email.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            l.source.toLowerCase().includes(searchQuery.toLowerCase())
                          )
                          .map((ld) => {
                            const isHot = ld.temp === "Hot";
                            const isWarm = ld.temp === "Warm";
                            return (
                              <tr key={ld.id} className="hover:bg-stone-50/40 transition-colors">
                                <td className="py-3.5 px-4">
                                  <div className="text-left">
                                    <span className="font-extrabold text-[12.5px] text-stone-850 block">
                                      {ld.name}
                                    </span>
                                    <span className="text-[10px] text-stone-400 block font-normal">{ld.email}</span>
                                  </div>
                                </td>
                                <td className="py-3.5 px-4 text-stone-600 font-serif italic text-[11.5px]">
                                  {ld.source}
                                </td>
                                <td className="py-3.5 px-4 text-stone-500 font-mono text-[11px] font-medium">
                                  {ld.phone || "--"}
                                </td>
                                <td className="py-3.5 px-4 text-center">
                                  <span className={`inline-block px-2.5 py-1 text-[9px] font-mono leading-none font-bold uppercase tracking-wider rounded-full border ${
                                    isHot
                                      ? "bg-amber-50 text-amber-800 border-amber-200"
                                      : isWarm
                                      ? "bg-[#FAF8F5] text-[#A98C5A] border-[#E9E1D2]"
                                      : "bg-stone-50 text-stone-600 border-stone-200"
                                  }`}>
                                    {ld.temp} Prospect
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 text-right font-mono font-bold text-stone-800">
                                  {ld.estAssets >= 1000000 
                                    ? `$${(ld.estAssets / 1000000).toFixed(2)}M`
                                    : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(ld.estAssets)
                                  }
                                </td>
                                <td className="py-3.5 px-4 text-right font-mono text-stone-500">
                                  {ld.lastContact}
                                </td>
                                <td className="py-3.5 px-4 text-center">
                                  <button
                                    onClick={() => {
                                      // Convert lead into a ClientNode
                                      const confirmConvert = confirm(`Convert "${ld.name}" into a registered sovereign client node?`);
                                      if (confirmConvert) {
                                        const newProfile: ClientProfile = {
                                          id: `cli-${Date.now()}`,
                                          name: ld.name,
                                          role: "Onboarded prospect Node",
                                          email: ld.email,
                                          phone: ld.phone,
                                          avatar: ld.name.split(" ").map(n => n[0]).join("").toUpperCase().substring(0, 2),
                                          tier: 3,
                                          liquidManaged: ld.estAssets,
                                          privateTrustLocked: 0,
                                          coldVaultIsolated: 0,
                                          jurisdiction: "Active Transition",
                                          isUnlocked: true,
                                          onboardingStatus: "complete",
                                          pipelineStage: "onboarding",
                                          lastContact: "May 25, 2026",
                                          notes: [{ id: "note-conversion", timestamp: "May 25, 2026", author: "System Onboarder", content: `Lead converted automatically. Originated via: ${ld.source}. ${ld.notes}` }],
                                          vaultFiles: [],
                                          username: ld.name.toLowerCase().replace(/\s/g, ""),
                                          subscriptionStatus: "SUBSCRIBED",
                                          memberStatus: "SITE MEMBER",
                                          address: "Registered Staging",
                                          lastActivity: "May 25, 2026",
                                          labels: ["PWA - Converted Lead"],
                                          segments: [],
                                          purchasesCount: 0,
                                          totalPurchasesAmount: 0.00
                                        };
                                        onUpdateClients([newProfile, ...clients]);
                                        setLeads(leads.filter(l => l.id !== ld.id));
                                        alert(`"${ld.name}" successfully integrated into the Sovereign Client Node collection.`);
                                      }
                                    }}
                                    className="px-2.5 py-1 bg-stone-100 hover:bg-[#FAF8F5] border border-stone-200 text-[#2A4034] font-extrabold text-[10px] rounded-lg transition-colors cursor-pointer"
                                  >
                                    Promote to Member Node
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              /* aggregate general contacts display in cohesive high-craft table view */
              <div className="bg-white border border-[#E9E1D2] rounded-2xl overflow-hidden shadow-sm text-left font-sans">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs text-[#2A4034]">
                    <thead>
                      <tr className="border-b border-[#E9E1D2] bg-stone-50/50 text-[10px] font-mono font-bold text-stone-400 uppercase tracking-widest">
                        <th className="py-4.5 px-4 font-extrabold text-[10.5px]">Partner Name</th>
                        <th className="py-4.5 px-4 font-extrabold text-[10.5px]">Company & Enterprise</th>
                        <th className="py-4.5 px-4 font-extrabold text-[10.5px]">Assigned Role</th>
                        <th className="py-4.5 px-4 font-extrabold text-[10.5px]">Email Address</th>
                        <th className="py-4.5 px-4 font-extrabold text-[10.5px]">Connection Phone</th>
                        <th className="py-4.5 px-4 font-extrabold text-[10.5px]">Category Segment</th>
                        <th className="py-4.5 px-4 font-extrabold text-[10.5px]">Reference Note</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {generalContacts.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-12 text-center text-stone-400 italic font-medium">
                            No general or vendor contacts registered.
                          </td>
                        </tr>
                      ) : (
                        generalContacts
                          .filter(g => 
                            g.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            g.company.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            g.category.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            g.role.toLowerCase().includes(searchQuery.toLowerCase())
                          )
                          .map((gc) => (
                            <tr key={gc.id} className="hover:bg-stone-50/40 transition-colors">
                              <td className="py-3.5 px-4 font-extrabold text-[12.5px] text-stone-850">
                                {gc.name}
                              </td>
                              <td className="py-3.5 px-4 font-serif italic text-[11.5px] text-stone-700">
                                {gc.company}
                              </td>
                              <td className="py-3.5 px-4 text-stone-500 font-medium">
                                {gc.role}
                              </td>
                              <td className="py-3.5 px-4 text-stone-500 font-mono text-[11px]">
                                {gc.email}
                              </td>
                              <td className="py-3.5 px-4 text-stone-500 font-mono text-[11px]">
                                {gc.phone || "--"}
                              </td>
                              <td className="py-3.5 px-4">
                                <span className="inline-block px-2 py-0.5 text-[9px] font-mono leading-none bg-[#FAF8F5] border border-[#E9E1D2] text-[#A98C5A] font-extrabold uppercase rounded">
                                  {gc.category}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-stone-400 font-sans text-[11px] max-w-xs truncate" title={gc.notes}>
                                {gc.notes}
                              </td>
                            </tr>
                          ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          /* =========================================================================
             SCREEN 2: STUNNING CONTACT PROFILE DETAILED VIEW (MATCHES SCREENSHOT 2)
             ========================================================================= */
          <motion.div
            key="crm-detail-view"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.15 }}
            className="space-y-4"
          >
            {/* Top Breadcrumbs */}
            <div className="flex items-center gap-1.5 text-xs font-sans text-stone-500 text-left">
              <button 
                onClick={() => setIsViewingDetail(false)} 
                className="hover:text-[#A98C5A] transition-colors cursor-pointer font-extrabold flex items-center gap-1"
              >
                <ArrowLeft className="h-3 w-3" /> Contacts
              </button>
              <ChevronRight className="h-3 w-3 text-stone-400" />
              <span className="text-stone-800 font-bold">{activeClient.name}</span>
            </div>

            {/* Profile Header Box (Screenshot 2 Top Box) */}
            <div className="bg-white border border-[#E9E1D2] rounded-2xl p-5 text-left shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100/70 pb-4">
                <div className="flex items-center gap-4">
                  {/* Big Circular Avatar without camera icon clutter */}
                  <div className="relative group/avatar">
                    <div className="h-16 w-16 rounded-full bg-[#2A4034] text-white flex items-center justify-center font-extrabold text-[22px] shadow-sm select-none">
                      {activeClient.avatar}
                    </div>
                  </div>

                  {/* Name section */}
                  <div className="space-y-1">
                    <h1 className="text-xl font-sans font-extrabold text-stone-900 leading-none">
                      {activeClient.name}
                    </h1>
                    {activeClient.householdId ? (
                      <button 
                        onClick={() => {
                          setSelectedHouseholdId(activeClient.householdId!);
                          setIsViewingHouseholdDetail(true);
                          setIsViewingDetail(false);
                        }}
                        className="flex items-center gap-1.5 text-xs text-[#A98C5A] hover:underline font-extrabold cursor-pointer transition-colors"
                      >
                        <Home className="h-3 w-3 shrink-0" />
                        <span>Household: {getHouseholdName(activeClient.householdId)}</span>
                      </button>
                    ) : (
                      <div className="text-xs text-stone-400 italic">No assigned household</div>
                    )}
                  </div>
                </div>

                {/* Top Actions panel */}
                <div className="flex items-center gap-2">
                  <button 
                    onClick={openEditModal}
                    className="p-2 border border-stone-200 hover:border-[#A98C5A] hover:bg-stone-50 rounded-xl text-stone-500 hover:text-[#A98C5A] transition-all cursor-pointer"
                    title="Edit Contact profile details"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>

                  {/* More actions dropdown container */}
                  <div className="relative group">
                    <button className="px-4 py-2 border border-stone-200 hover:bg-stone-50 text-xs font-bold font-sans text-stone-700 rounded-xl flex items-center gap-1 cursor-pointer">
                      More Actions
                      <ChevronDown className="h-3.5 w-3.5 text-stone-400" />
                    </button>
                    {/* Dropdown Options */}
                    <div className="absolute right-0 top-full mt-1 hidden group-hover:block bg-white border border-stone-200 rounded-xl shadow-lg py-1.5 w-44 z-10">
                      <button 
                        onClick={onSwitchToClientWorkspace}
                        className="w-full px-4 py-2 text-xs text-stone-700 hover:bg-stone-50 text-left font-medium flex items-center gap-1.5"
                      >
                        <ShieldCheck className="h-3 w-3.5" /> Access Client Portal
                      </button>
                      <button 
                        onClick={() => setActiveTab("Invoices")}
                        className="w-full px-4 py-2 text-xs text-stone-700 hover:bg-stone-50 text-left font-medium flex items-center gap-1.5"
                      >
                        <DollarSign className="h-3 w-3.5" /> Calculate Retainer Bill
                      </button>
                      <button 
                        onClick={() => handleDeleteClient(activeClient.id)}
                        className="w-full px-4 py-2 text-xs text-red-600 hover:bg-red-50 text-left font-bold border-t border-stone-100 flex items-center gap-1.5"
                      >
                        <Trash2 className="h-3 w-3.5" /> Permanently Erase
                      </button>
                    </div>
                  </div>

                  <button 
                    onClick={onSwitchToClientWorkspace}
                    className="px-5 py-2 bg-[#2A4034] hover:bg-[#1E2F26] text-white font-sans font-extrabold text-xs rounded-xl shadow-xs cursor-pointer select-none transition-all"
                  >
                    Send Message
                  </button>
                </div>
              </div>

              {/* Attributes Row details */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-1 text-xs">
                {/* Block 1 */}
                <div className="md:col-span-4 space-y-1">
                  <div className="flex items-center gap-1 text-[11px] font-sans font-medium text-stone-400">
                    <span>Primary email</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-stone-850 truncate">{activeClient.email}</span>
                  </div>
                </div>

                {/* Vertical Divider 1 */}
                <div className="hidden md:block w-[1px] bg-stone-100" />

                {/* Block 2 */}
                <div className="md:col-span-3 space-y-1">
                  <div className="flex items-center gap-1 text-[11px] font-sans font-medium text-stone-400">
                    <span>Primary phone</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-stone-850">
                    <Phone className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                    <span className="font-semibold">{activeClient.phone || "Not provided"}</span>
                  </div>
                </div>

                {/* Vertical Divider 2 */}
                <div className="hidden md:block w-[1px] bg-stone-100" />

                {/* Block 3 */}
                <div className="md:col-span-4 space-y-1 flex justify-between items-start">
                  <div>
                    <span className="text-[11px] font-sans font-medium text-stone-400 block mb-1">Address</span>
                    <span className="font-semibold text-stone-850 leading-tight">
                      {activeClient.address || "No active physical address found"}
                    </span>
                  </div>
                  <button 
                    onClick={() => setActiveTab("Overview")}
                    className="text-[11px] font-semibold text-[#A98C5A] hover:underline shrink-0 pl-2 self-center flex items-center gap-0.5"
                  >
                    View All <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* Horizontal tab rows */}
            <div className="border-b border-stone-200 pb-px text-left">
              <div className="flex gap-6 overflow-x-auto scrollbar-none">
                {[
                  "Overview",
                  "Inbox",
                  "Pipelines",
                  "Notes",
                  "Subscriptions",
                  "Bookings",
                  "Invoices",
                  "Orders"
                ].map((id) => {
                  const active = activeTab === id;
                  return (
                    <button
                      key={id}
                      onClick={() => setActiveTab(id as any)}
                      className={`pb-3.5 text-xs font-sans font-extrabold transition-all border-b-2 cursor-pointer whitespace-nowrap px-1 ${
                        active 
                          ? "border-[#A98C5A] text-[#A98C5A]" 
                          : "border-transparent text-stone-500 hover:text-stone-800"
                      }`}
                    >
                      {id}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Main Tabs Area */}
            <AnimatePresence mode="wait">
              {activeTab === "Overview" && (
                /* Overview Tab Viewport (Matches left and right bento layout in Screenshot 2) */
                <motion.div
                  key="overview-tab"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.12 }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start text-left"
                >
                  {/* LEFT COLUMN (65%) */}
                  <div className="lg:col-span-8 space-y-4">
                    {/* Widget 1: Tasks & Reminders */}
                    <div className="bg-white border border-[#E9E1D2] rounded-2xl p-4.5 shadow-xs">
                      <div className="flex items-center justify-between pb-3.5 mb-3 border-b border-stone-100">
                        <div className="flex items-center gap-1">
                          <h3 className="text-sm font-sans font-extrabold text-stone-800">Tasks & reminders</h3>
                          <div className="flex items-center gap-0.5 text-stone-400 text-xs font-bold cursor-pointer hover:text-stone-700 pl-1.5">
                            <span>To-Do</span>
                            <ChevronDown className="h-3.5 w-3.5" />
                          </div>
                        </div>

                        <button 
                          onClick={() => {
                            const desc = window.prompt("Enter task text:");
                            if (desc && desc.trim()) {
                              alert("Task safely appended!");
                            }
                          }}
                          className="text-xs font-extrabold text-[#A98C5A] hover:underline flex items-center gap-0.5 cursor-pointer"
                        >
                          Add Task
                        </button>
                      </div>

                      {/* Tasks lists or empty block matching screenshots */}
                      {clientTasks.length === 0 ? (
                        <div className="py-5 text-stone-400 text-xs font-sans">
                          {`Add a task to this contact for you and your team, e.g., 'Send price quote to customer.'`}
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {clientTasks.map((t) => (
                            <div 
                              key={t.id} 
                              className="p-3 bg-stone-50/70 border border-[#E9E1D2]/75 rounded-xl flex items-center justify-between hover:bg-white duration-100"
                              onClick={(e) => toggleTaskCompleted && toggleTaskCompleted(t.id, e)}
                            >
                              <div className="flex items-center gap-2.5">
                                <span className={`h-4.5 w-4.5 rounded-full border border-[#E9E1D2] flex items-center justify-center cursor-pointer ${
                                  t.isCompleted ? "bg-[#2A4034] border-[#2A4034]" : "bg-white"
                                }`}>
                                  {t.isCompleted && <Check className="h-3 w-3 text-white" />}
                                </span>
                                <span className={`text-xs font-medium text-stone-850 ${t.isCompleted ? "line-through text-stone-400" : ""}`}>
                                  {t.title}
                                </span>
                              </div>
                              <span className="text-[10px] font-sans font-bold text-[#A98C5A]">{t.dueDate}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Widget 2: Activity Timeline */}
                    <div className="bg-white border border-[#E9E1D2] rounded-2xl p-4.5 shadow-xs">
                      <h3 className="text-sm font-sans font-extrabold text-stone-800 pb-3 mb-4 border-b border-stone-100">
                        Timeline
                      </h3>

                      <span className="text-[9.5px] font-mono text-stone-400 font-bold uppercase tracking-widest block mb-4">
                        PREVIOUS
                      </span>

                      {/* Connected vertical lineage stack */}
                      <div className="relative pl-6 space-y-6">
                        {/* Connecting line */}
                        <div className="absolute left-2.5 top-1.5 bottom-1.5 w-0.5 bg-stone-100" />

                        {getTimelineIssues(activeClient.id).map((tm) => (
                          <div key={tm.id} className="relative flex items-center justify-between">
                            {/* Icon overlay connector bullet */}
                            <div className="absolute -left-6.5 h-6.5 w-6.5 rounded-full border border-stone-100 bg-white flex items-center justify-center shadow-xs">
                              {tm.type === "email" ? (
                                <Mail className="h-3.5 w-3.5 text-stone-400" />
                              ) : tm.type === "order" ? (
                                <ShoppingBag className="h-3.5 w-3.5 text-[#A98C5A]" />
                              ) : (
                                <Calendar className="h-3.5 w-3.5 text-[#A98C5A]" />
                              )}
                            </div>

                            {/* Content */}
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-semibold text-stone-850">
                                {tm.title}
                              </span>
                              {tm.url && (
                                <span className="text-stone-400 hover:text-[#A98C5A] cursor-pointer text-[10px]">
                                  <ExternalLink className="h-3.5 w-3.5 inline inline-block" />
                                </span>
                              )}
                            </div>

                            <span className="text-xs text-stone-400 font-sans">
                              {tm.date}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* RIGHT COLUMN (35%) */}
                  <div className="lg:col-span-4 space-y-4">
                    {/* Block 1: Proprietary AUM Stats */}
                    {(() => {
                      const aum = getClientAumDetails(activeClient);
                      const formatAumValue = (val: number) => {
                        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
                      };
                      return (
                        <div className="bg-white border border-[#E9E1D2] rounded-2xl p-4.5 shadow-xs space-y-3.5 text-left">
                          <div className="flex items-center justify-between pb-2 mb-1 border-b border-stone-100">
                            <div className="flex items-center gap-1.5">
                              <ShieldCheck className="h-4 w-4 text-[#A98C5A]" />
                              <h4 className="text-xs font-sans font-extrabold text-stone-850 uppercase tracking-wider">AUM Stats (Proprietary)</h4>
                            </div>
                            <span className="text-[9.5px] font-mono text-stone-400 font-bold uppercase tracking-wider">AUM</span>
                          </div>

                          <div className="space-y-2.5">
                            {/* Holding Tank */}
                            <div className="p-2.5 bg-[#FAF8F5] border border-stone-150 rounded-xl flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="h-5.5 w-5.5 bg-stone-100 rounded-lg flex items-center justify-center text-stone-650 shrink-0">
                                  <Sparkles className="h-3.5 w-3.5 text-stone-500" />
                                </div>
                                <div className="text-left leading-none">
                                  <span className="text-[10px] font-bold text-stone-405 block">Holding Tank</span>
                                  <span className="text-[9px] text-stone-400 mt-0.5 block">Liquid Assets</span>
                                </div>
                              </div>
                              <span className="font-mono text-xs font-bold text-stone-850">
                                {formatAumValue(aum.holdingTank)}
                              </span>
                            </div>

                            {/* Vineyard */}
                            <div className="p-2.5 bg-[#FAF8F5] border border-stone-150 rounded-xl flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="h-5.5 w-5.5 bg-[#EDF3EF]/60 rounded-lg flex items-center justify-center text-[#2A4034] shrink-0">
                                  <Layers className="h-3.5 w-3.5 text-[#2A4034]" />
                                </div>
                                <div className="text-left leading-none">
                                  <span className="text-[10px] font-bold text-[#2A4034] block">Vineyard</span>
                                  <span className="text-[9px] text-stone-400 mt-0.5 block">Generational Trust</span>
                                </div>
                              </div>
                              <span className="font-mono text-xs font-bold text-[#2A4034]">
                                {formatAumValue(aum.vineyard)}
                              </span>
                            </div>

                            {/* Storehouses */}
                            <div className="p-2.5 bg-stone-50 border border-stone-150 rounded-xl space-y-2">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <div className="h-5.5 w-5.5 bg-[#F9F5EC] rounded-lg flex items-center justify-center text-[#A98C5A] shrink-0">
                                    <Shield className="h-3.5 w-3.5 text-[#A98C5A]" />
                                  </div>
                                  <div className="text-left leading-none">
                                    <span className="text-[10px] font-bold text-[#A98C5A] block">Storehouses</span>
                                    <span className="text-[9px] text-stone-400 mt-0.5 block">Secure Reserves</span>
                                  </div>
                                </div>
                                <span className="font-mono text-xs font-extrabold text-[#A98C5A]">
                                  {formatAumValue(aum.storehouseTotal)}
                                </span>
                              </div>

                              <div className="border-t border-dashed border-stone-200/80 pt-2 space-y-1.5 pl-7">
                                {/* Liquidity Reserve */}
                                <div className="flex items-center justify-between text-[11px]">
                                  <span className="text-stone-450 font-sans">Liquidity Reserve</span>
                                  <span className="font-mono text-stone-600 font-bold">{formatAumValue(aum.liquidityReserve)}</span>
                                </div>
                                {/* Strategic Reserve */}
                                <div className="flex items-center justify-between text-[11px]">
                                  <span className="text-stone-450 font-sans">Strategic Reserve</span>
                                  <span className="font-mono text-stone-600 font-bold">{formatAumValue(aum.strategicReserve)}</span>
                                </div>
                                {/* Philanthropic Trust */}
                                <div className="flex items-center justify-between text-[11px]">
                                  <span className="text-stone-450 font-sans">Philanthropic Trust</span>
                                  <span className="font-mono text-stone-600 font-bold">{formatAumValue(aum.philanthropicTrust)}</span>
                                </div>
                                {/* Legacy Trust */}
                                <div className="flex items-center justify-between text-[11px]">
                                  <span className="text-stone-450 font-sans">Legacy Trust</span>
                                  <span className="font-mono text-stone-600 font-bold">{formatAumValue(aum.legacyTrust)}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </motion.div>
              )}

              {/* ACTIVE TAB: INBOX (E-mail simulator) */}
              {activeTab === "Inbox" && (
                <motion.div
                  key="inbox-tab"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-white border border-[#E9E1D2] rounded-2xl p-5 shadow-xs text-left"
                >
                  <div className="flex items-center justify-between pb-3.5 border-b border-stone-100 mb-4">
                    <h4 className="text-sm font-sans font-extrabold text-[#2A4034]">Client Portal Live Inbox</h4>
                    <span className="text-[10px] font-mono bg-[#E2EAE5] text-[#2A4034] px-2 py-0.5 rounded-full font-bold">Connected</span>
                  </div>
                  <div className="space-y-3">
                    <div className="p-4 bg-[#FAF8F5]/50 border border-stone-200 rounded-2xl hover:bg-white duration-100 cursor-pointer">
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-extrabold text-xs text-stone-850">Countersigned Sovereignty Deed Completed</span>
                        <span className="text-[10px] font-mono text-stone-400">May 19, 2026</span>
                      </div>
                      <p className="text-[11px] text-stone-400 leading-normal">
                        I&apos;ve completed uploading the fully countersigned Geneva Trust Deed document to my private vault ledger. Underwriters confirmed staging has been completed.
                      </p>
                    </div>

                    <div className="p-4 bg-[#FAF8F5]/20 border border-stone-100 rounded-2xl hover:bg-white duration-100 cursor-pointer">
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-bold text-xs text-stone-850">Schedule: Summer Estate Review Session</span>
                        <span className="text-[10px] font-mono text-stone-400">May 10, 2026</span>
                      </div>
                      <p className="text-[11px] text-stone-400 leading-normal">
                        Rolf, let&apos;s coordinate for our monthly summer review meeting. I wants to review our alternate physical lockback records before capital deployment release.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ACTIVE TAB: PIPELINES (Stages simulation) */}
              {activeTab === "Pipelines" && (
                <motion.div
                  key="pipelines-tab"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-white border border-[#E9E1D2] rounded-2xl p-5 shadow-xs text-left"
                >
                  <h4 className="text-sm font-sans font-extrabold text-stone-800 mb-2">Wealth Staging Pipeline Status</h4>
                  <p className="text-xs text-stone-400 mb-5 leading-normal">
                    Drag or update the status below to change this client&apos;s operational stage inside key financial workflows.
                  </p>

                  <div className="grid grid-cols-5 gap-2 pb-6 border-b border-stone-100">
                    {[
                      { id: "lead", label: "Lead Target" },
                      { id: "onboarding", label: "In Onboarding" },
                      { id: "staged", label: "Asset Staged" },
                      { id: "audited", label: "Compliance Audited" },
                      { id: "settled", label: "Fully Settled" }
                    ].map((stage, i) => {
                      const isActive = activeClient.pipelineStage === stage.id;
                      return (
                        <div 
                          key={stage.id}
                          onClick={() => {
                            const updated = clients.map(c => c.id === activeClient.id ? { ...c, pipelineStage: stage.id as any } : c);
                            onUpdateClients(updated);
                          }}
                          className={`p-3.5 border-2 rounded-2xl flex flex-col justify-between h-24 duration-150 transition-all cursor-pointer ${
                            isActive 
                              ? "bg-[#FAF3E5] border-brand-gold text-[#A98C5A] shadow-3xs scale-[1.02]" 
                              : "bg-stone-50 border-stone-200/55 text-stone-400 hover:border-stone-400"
                          }`}
                        >
                          <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-stone-400">Step {i+1}</span>
                          <span className="text-[11px] font-sans font-extrabold leading-tight">{stage.label}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-4 flex justify-between items-center text-xs text-stone-400">
                    <span>Active Security Gateways Status: Green</span>
                    <button 
                      onClick={onSwitchToClientWorkspace}
                      className="px-3.5 py-1.5 bg-[#2A4034] text-white rounded-lg text-xs font-bold font-sans cursor-pointer hover:bg-stone-800"
                    >
                      View Live Portfolio Board
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ACTIVE TAB: NOTES (Interactive) */}
              {activeTab === "Notes" && (
                <motion.div
                  key="notes-tab"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-white border text-left border-[#E9E1D2] rounded-2xl p-5 shadow-xs space-y-6"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                    <h4 className="text-sm font-sans font-extrabold text-[#2A4034]">Secure Notes Ledger</h4>
                    <span className="text-[10px] font-mono text-stone-400 font-bold uppercase">Encrypted</span>
                  </div>

                  {/* Note input form */}
                  <form onSubmit={handleAddNote} className="space-y-3">
                    <textarea 
                      placeholder="Type a secure note content..."
                      rows={3}
                      value={newNoteContent}
                      onChange={(e) => setNewNoteContent(e.target.value)}
                      className="w-full bg-stone-50/70 border border-[#E9E1D2] rounded-2xl p-3.5 text-xs font-sans text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#A98C5A] focus:bg-white transition-all resize-none"
                    />
                    <div className="flex justify-end">
                      <button 
                        type="submit" 
                        disabled={!newNoteContent.trim()}
                        className="px-4 py-1.5 bg-[#2A4034] hover:bg-[#1E2F26] disabled:opacity-40 text-white font-sans font-extrabold text-xs rounded-xl cursor-pointer"
                      >
                        Capture note
                      </button>
                    </div>
                  </form>

                  {/* Notes Feed */}
                  <div className="space-y-4">
                    {(!activeClient.notes || activeClient.notes.length === 0) ? (
                      <p className="text-stone-400 text-xs italic text-center py-6">No client notes recorded.</p>
                    ) : (
                      activeClient.notes.map((note) => (
                        <div key={note.id} className="p-4 bg-stone-50/50 border border-[#EBE6DC] rounded-2xl space-y-2">
                          <div className="flex justify-between items-center bg-white/60 px-2 py-1.5 rounded-xl border border-stone-100/30">
                            <span className="text-xs font-serif font-extrabold text-[#2A4034]">{note.author}</span>
                            <span className="text-[10px] font-mono text-stone-400">{note.timestamp}</span>
                          </div>
                          <p className="text-xs text-stone-700 font-sans leading-normal pl-2 whitespace-pre-wrap">{note.content}</p>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}

              {/* ACTIVE TAB: SUBSCRIPTIONS */}
              {activeTab === "Subscriptions" && (
                <motion.div
                  key="sub-tab"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-white border text-left border-[#E9E1D2] rounded-2xl p-5 shadow-xs text-left"
                >
                  <h4 className="text-sm font-sans font-extrabold text-[#2A4034] mb-2">Portal Newsletter Subscriptions</h4>
                  <p className="text-xs text-stone-400 mb-6 font-sans">
                    Enable or disable automatic delivery of continuous briefing and portfolio analytics summaries.
                  </p>

                  <div className="p-4 border border-[#E9E1D2] rounded-2xl bg-stone-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1 text-left">
                      <div className="flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                          activeClient.subscriptionStatus !== "NEVER SUBSCRIBED" ? "bg-emerald-500 animate-pulse" : "bg-stone-300"
                        }`} />
                        <h5 className="font-bold text-xs text-stone-850">The ProsperWise Sovereign Report</h5>
                      </div>
                      <p className="text-[11.5px] text-stone-400 leading-normal">
                        Covers weekly market analytics and wealth sovereign trust regulatory updates.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-mono font-extrabold px-3 py-1 rounded transition-colors duration-150 ${
                        activeClient.subscriptionStatus !== "NEVER SUBSCRIBED"
                          ? "bg-[#E2EAE5] text-[#2A4034]"
                          : "bg-stone-200/80 text-stone-500"
                      }`}>
                        {activeClient.subscriptionStatus !== "NEVER SUBSCRIBED" ? "Active Subscriber" : "Not Subscribed"}
                      </span>
                      <button 
                        onClick={() => {
                          const updated = clients.map(c => {
                            if (c.id === activeClient.id) {
                              const nextStatus = c.subscriptionStatus === "SUBSCRIBED" ? "NEVER SUBSCRIBED" : "SUBSCRIBED";
                              return { ...c, subscriptionStatus: nextStatus as any };
                            }
                            return c;
                          });
                          onUpdateClients(updated);
                        }}
                        className="px-3 py-1 bg-white hover:bg-stone-100 border border-stone-200 rounded text-xs font-bold text-stone-600 transition-colors cursor-pointer"
                      >
                        Toggle Status
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ACTIVE TAB: BOOKINGS */}
              {activeTab === "Bookings" && (
                <motion.div
                  key="bookings-tab"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-white border text-left border-[#E9E1D2] rounded-2xl p-5 shadow-xs text-left"
                >
                  <div className="flex items-center justify-between pb-3 Border-b border-stone-100 mb-4">
                    <h4 className="text-sm font-sans font-extrabold text-[#2A4034]">Advisory Calendar Bookings</h4>
                    <button 
                      onClick={() => alert("Simulated meeting booking open in Calendar Tab!")}
                      className="text-xs font-extrabold text-[#A98C5A] hover:underline cursor-pointer"
                    >
                      Book Session
                    </button>
                  </div>

                  <div className="space-y-3.5">
                    <div className="p-4 border border-[#EBE6DC] rounded-2xl bg-stone-50/50 flex justify-between items-center text-left">
                      <div>
                        <span className="font-extrabold text-xs text-stone-850 block mb-0.5">Sovereignty Evaluation Council Meeting</span>
                        <p className="text-[11px] text-stone-400">June 18, 2026 at 3:30 PM with Lead Advisor Rolf</p>
                      </div>
                      <span className="text-[10px] font-mono font-bold bg-[#FAF3E5] text-[#A98C5A] px-2.5 py-1 rounded border border-brand-gold/15 shrink-0 uppercase">
                        Scheduled
                      </span>
                    </div>

                    <div className="p-4 border border-dashed border-stone-200 rounded-2xl bg-stone-50/10 flex items-center justify-center text-center py-6 text-stone-400 text-[11px] font-sans">
                      No older calendar briefings recorded.
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ACTIVE TAB: INVOICES */}
              {activeTab === "Invoices" && (
                <motion.div
                  key="invoices-tab"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-white border text-left border-[#E9E1D2] rounded-2xl p-5 shadow-xs text-left"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-stone-100 mb-4">
                    <h4 className="text-sm font-sans font-extrabold text-[#2A4034]">Retainer Invoices</h4>
                    <button 
                      onClick={() => alert("Annual retainer calculated successfully under Stripe service limits!")}
                      className="text-xs font-extrabold text-[#A98C5A] hover:underline cursor-pointer"
                    >
                      Calculate New
                    </button>
                  </div>

                  <div className="p-5 border border-[#E9E1D2]/80 bg-[#FCFAF7]/40 rounded-3xl space-y-4">
                    <div className="space-y-1 text-left leading-normal">
                      <span className="text-[9px] font-mono text-stone-450 uppercase tracking-widest block font-bold">Calculated Rate Summary</span>
                      <h5 className="font-extrabold text-sm text-[#2A4034]">Annual Advisory Retainer Billed</h5>
                      <p className="text-[11.5px] text-stone-400">
                        Based on base asset tier values, calculated at exactly 75Bps fee rate per statutory year.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 text-xs border-t border-dashed border-stone-100 pt-4 text-left">
                      <div className="space-y-1">
                        <span className="text-[9.5px] font-serif text-stone-400 font-bold uppercase tracking-wider block">Assessed Value</span>
                        <span className="text-[12px] font-bold text-stone-850 font-mono">
                          ${((activeClient.liquidManaged + activeClient.privateTrustLocked + activeClient.coldVaultIsolated) / 1000000).toFixed(2)}M
                        </span>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[9.5px] font-serif text-stone-400 font-bold uppercase tracking-wider block">Rate Percentage</span>
                        <span className="text-[12px] font-bold text-[#A98C5A] font-mono">0.75% Bps</span>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[9.5px] font-serif text-stone-400 font-bold uppercase tracking-wider block">Calculated Retainer</span>
                        <span className="text-[12.5px] font-extrabold text-[#2A4034] font-mono font-bold">
                          ${(((activeClient.liquidManaged + activeClient.privateTrustLocked + activeClient.coldVaultIsolated) * 75) / 10000).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ACTIVE TAB: ORDERS */}
              {activeTab === "Orders" && (
                <motion.div
                  key="orders-tab"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-white border text-left border-[#E9E1D2] rounded-2xl p-5 shadow-xs text-left"
                >
                  <div className="flex items-center justify-between pb-3.5 border-b border-stone-100 mb-4">
                    <h4 className="text-sm font-sans font-extrabold text-[#2A4034]">Stripe Purchase Ledger</h4>
                    <span className="text-xs text-stone-400 font-mono">CA${(activeClient.totalPurchasesAmount ?? 60.00).toFixed(2)} Total</span>
                  </div>

                  <div className="space-y-3">
                    <div className="p-4 border border-stone-200 rounded-2xl bg-[#FAF8F5]/30 flex justify-between items-center text-xs">
                      <div>
                        <span className="font-extrabold text-stone-850 block mb-0.5">Order #10282 — Portal Premium Retainer Entry</span>
                        <p className="text-stone-400">Approved via Stripe Inc. · May 4, 2026</p>
                      </div>
                      <span className="font-mono text-xs font-bold text-emerald-600 shrink-0">
                        +CA$60.00
                      </span>
                    </div>

                    <div className="p-4 border border-dashed border-stone-150 rounded-2xl bg-stone-50/10 text-stone-400 text-[11px] text-center italic font-sans py-4">
                      No older Stripe orders found.
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =========================================================================
         MODAL 1: REGISTER NEW CLIENT FAMILY DEED NODE OVERLAY (SCALING CRM)
         ========================================================================= */}
      <AnimatePresence>
        {isAddNodeOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddNodeOpen(false)}
              className="absolute inset-0 bg-stone-900/50 backdrop-blur-xs cursor-pointer"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md bg-white border border-[#E9E1D2] shadow-2xl rounded-2xl overflow-hidden z-10 font-sans"
            >
              <div className="p-5 bg-stone-50 border-b border-stone-100 flex justify-between items-center text-left">
                <div className="flex items-center gap-2">
                  <span className="p-2 bg-stone-100 rounded-xl">
                    <Users className="h-5 w-5 text-[#A98C5A]" />
                  </span>
                  <div>
                    <span className="text-[10px] font-mono text-[#A98C5A] uppercase tracking-wider font-bold block">
                      ProsperWise CRM
                    </span>
                    <h3 className="text-sm font-sans font-extrabold text-stone-850 mt-0.5">
                      Register Client Connection
                    </h3>
                  </div>
                </div>
                <button 
                  onClick={() => setIsAddNodeOpen(false)}
                  className="p-1.5 hover:bg-stone-100 rounded text-stone-400 hover:text-stone-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleAddClient} className="p-5 space-y-4 text-left">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-stone-450 uppercase block">Name</label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. Lisa Issler"
                    value={newClientName}
                    onChange={(e) => setNewClientName(e.target.value)}
                    className="w-full bg-white border border-[#E9E1D2] rounded-xl px-3 py-2 text-xs font-sans placeholder-stone-400 focus:outline-none focus:border-[#A98C5A]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-stone-450 uppercase block">Username / Account tag</label>
                  <input 
                    type="text"
                    placeholder="e.g. ljissler"
                    value={newClientUsername}
                    onChange={(e) => setNewClientUsername(e.target.value)}
                    className="w-full bg-white border border-[#E9E1D2] rounded-xl px-3 py-2 text-xs font-sans placeholder-stone-400 focus:outline-none focus:border-[#A98C5A]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-stone-450 uppercase block">Email</label>
                    <input 
                      type="email"
                      required
                      placeholder="e.g. lisa@gmail.com"
                      value={newClientEmail}
                      onChange={(e) => setNewClientEmail(e.target.value)}
                      className="w-full bg-white border border-[#E9E1D2] rounded-xl px-3 py-2 text-xs font-sans placeholder-stone-400 focus:outline-none focus:border-[#A98C5A]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-stone-450 uppercase block">Phone</label>
                    <input 
                      type="text"
                      placeholder="e.g. 7782152556"
                      value={newClientPhone}
                      onChange={(e) => setNewClientPhone(e.target.value)}
                      className="w-full bg-white border border-[#E9E1D2] rounded-xl px-3 py-2 text-xs font-sans placeholder-stone-400 focus:outline-none focus:border-[#A98C5A]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-stone-450 uppercase block">Address</label>
                  <input 
                    type="text"
                    placeholder="e.g. 1191 Sunset Dr 1004"
                    value={newClientAddress}
                    onChange={(e) => setNewClientAddress(e.target.value)}
                    className="w-full bg-white border border-[#E9E1D2] rounded-xl px-3 py-2 text-xs font-sans placeholder-stone-400 focus:outline-none focus:border-[#A98C5A]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-stone-450 uppercase block">Mail Subscription</label>
                    <select
                      value={newClientSubscription}
                      onChange={(e) => setNewClientSubscription(e.target.value as any)}
                      className="w-full bg-white border border-[#E9E1D2] rounded-xl px-3 py-1.5 text-xs text-[#2A4034] focus:outline-none"
                    >
                      <option value="SUBSCRIBED">SUBSCRIBED</option>
                      <option value="NEVER SUBSCRIBED">NEVER SUBSCRIBED</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-stone-450 uppercase block">Member Status</label>
                    <select
                      value={newClientMemberStatus}
                      onChange={(e) => setNewClientMemberStatus(e.target.value as any)}
                      className="w-full bg-white border border-[#E9E1D2] rounded-xl px-3 py-1.5 text-xs text-[#2A4034] focus:outline-none"
                    >
                      <option value="SITE MEMBER">SITE MEMBER</option>
                      <option value="PENDING">PENDING STATE</option>
                      <option value="NONE">NONE / NONE</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2.5">
                  <button 
                    type="button" 
                    onClick={() => setIsAddNodeOpen(false)}
                    className="px-4.5 py-2 border border-stone-200 rounded-xl text-xs font-semibold text-stone-500 hover:bg-stone-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-5 py-2 bg-[#2A4034] hover:bg-[#1E2F26] text-white font-extrabold text-xs rounded-xl cursor-pointer"
                  >
                    Register Connection
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =========================================================================
         MODAL 2: EDIT PROFILE ATTRIBUTES MODAL
         ========================================================================= */}
      <AnimatePresence>
        {isEditProfileOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditProfileOpen(false)}
              className="absolute inset-0 bg-stone-900/50 backdrop-blur-xs cursor-pointer"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md bg-white border border-[#E9E1D2] shadow-2xl rounded-2xl overflow-hidden z-10 font-sans"
            >
              <div className="p-5 bg-stone-50 border-b border-stone-100 flex justify-between items-center text-left">
                <div className="flex items-center gap-2">
                  <span className="p-2 bg-stone-100 rounded-xl">
                    <Pencil className="h-5 w-5 text-[#A98C5A]" />
                  </span>
                  <div>
                    <span className="text-[10px] font-mono text-[#A98C5A] uppercase tracking-wider font-bold block">
                      Settings Dashboard
                    </span>
                    <h3 className="text-sm font-sans font-extrabold text-stone-850 mt-0.5">
                      Update Contact Profile
                    </h3>
                  </div>
                </div>
                <button 
                  onClick={() => setIsEditProfileOpen(false)}
                  className="p-1.5 hover:bg-stone-100 rounded text-stone-400 hover:text-stone-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleUpdateProfile} className="p-5 space-y-4 text-left">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-stone-450 uppercase block">Full Name</label>
                  <input 
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full bg-white border border-[#E9E1D2] rounded-xl px-3 py-2 text-xs font-sans placeholder-stone-400 focus:outline-none focus:border-[#A98C5A]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-stone-450 uppercase block">Account username</label>
                  <input 
                    type="text"
                    value={editUsername}
                    onChange={(e) => setEditUsername(e.target.value)}
                    className="w-full bg-white border border-[#E9E1D2] rounded-xl px-3 py-2 text-xs font-sans placeholder-stone-400 focus:outline-none focus:border-[#A98C5A]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-stone-450 uppercase block">Primary Email</label>
                    <input 
                      type="email"
                      required
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="w-full bg-white border border-[#E9E1D2] rounded-xl px-3 py-2 text-xs font-sans focus:outline-none focus:border-[#A98C5A]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-stone-450 uppercase block">Primary Phone</label>
                    <input 
                      type="text"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full bg-white border border-[#E9E1D2] rounded-xl px-3 py-2 text-xs font-sans focus:outline-none focus:border-[#A98C5A]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-stone-450 uppercase block">Address</label>
                  <input 
                    type="text"
                    value={editAddress}
                    onChange={(e) => setEditAddress(e.target.value)}
                    className="w-full bg-white border border-[#E9E1D2] rounded-xl px-3 py-2 text-xs font-sans focus:outline-none focus:border-[#A98C5A]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-stone-450 uppercase block">Subscription</label>
                    <select
                      value={editSubscription}
                      onChange={(e) => setEditSubscription(e.target.value as any)}
                      className="w-full bg-white border border-[#E9E1D2] rounded-xl px-3 py-1.5 text-xs text-[#2A4034] focus:outline-none"
                    >
                      <option value="SUBSCRIBED">SUBSCRIBED</option>
                      <option value="NEVER SUBSCRIBED">NEVER SUBSCRIBED</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-stone-450 uppercase block">Site Status</label>
                    <select
                      value={editMemberStatus}
                      onChange={(e) => setEditMemberStatus(e.target.value as any)}
                      className="w-full bg-white border border-[#E9E1D2] rounded-xl px-3 py-1.5 text-xs text-[#2A4034] focus:outline-none"
                    >
                      <option value="SITE MEMBER">SITE MEMBER</option>
                      <option value="PENDING">PENDING STATE</option>
                      <option value="NONE">NONE / NONE</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-stone-450 uppercase block">Trust Tier</label>
                    <select
                      value={editTier}
                      onChange={(e) => setEditTier(Number(e.target.value) as any)}
                      className="w-full bg-white border border-[#E9E1D2] rounded-xl px-3 py-1.5 text-xs text-[#2A4034] focus:outline-none"
                    >
                      <option value={1}>Tier 1 (Family Leader)</option>
                      <option value={2}>Tier 2 (Sovereign Partner)</option>
                      <option value={3}>Tier 3 (Individual Node)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold text-stone-450 uppercase block">Pipeline Stage</label>
                    <select
                      value={editPipelineStage}
                      onChange={(e) => setEditPipelineStage(e.target.value as any)}
                      className="w-full bg-white border border-[#E9E1D2] rounded-xl px-3 py-1.5 text-xs text-[#2A4034] focus:outline-none"
                    >
                      <option value="lead">Lead</option>
                      <option value="onboarding">In Onboarding</option>
                      <option value="staged">Asset Staged</option>
                      <option value="audited">Compliance Audited</option>
                      <option value="settled">Fully Settled</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2.5">
                  <button 
                    type="button" 
                    onClick={() => setIsEditProfileOpen(false)}
                    className="px-4.5 py-2 border border-stone-200 rounded-xl text-xs font-semibold text-stone-500 hover:bg-stone-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-5 py-2 bg-[#2A4034] hover:bg-[#1E2F26] text-white font-extrabold text-xs rounded-xl cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
