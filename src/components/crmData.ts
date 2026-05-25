export interface CrmNote {
  id: string;
  author: string;
  timestamp: string;
  content: string;
}

export interface CrmFile {
  id: string;
  name: string;
  size: string;
  uploadedAt: string;
  hash: string;
}

export interface ClientProfile {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  avatar: string;
  tier: 1 | 2 | 3;
  liquidManaged: number;
  privateTrustLocked: number;
  coldVaultIsolated: number;
  jurisdiction: string;
  isUnlocked: boolean;
  onboardingStatus: "complete" | "in_progress" | "pending_sig" | "not_started";
  pipelineStage: "lead" | "onboarding" | "staged" | "audited" | "settled";
  lastContact: string;
  notes: CrmNote[];
  vaultFiles: CrmFile[];
  householdId?: string;
  username?: string;
  subscriptionStatus?: "SUBSCRIBED" | "NEVER SUBSCRIBED";
  memberStatus?: "SITE MEMBER" | "PENDING" | "NONE";
  address?: string;
  lastActivity?: string;
  labels?: string[];
  segments?: string[];
  purchasesCount?: number;
  totalPurchasesAmount?: number;
}

export interface AdvisorTask {
  id: string;
  title: string;
  client: string;
  assignee: string;
  dueDate: string;
  section?: string;
  isCompleted: boolean;
  notes?: string;
  asanaGid?: string;
  asanaPermalink?: string;
  custom_fields?: any[];
}

export interface AdvisorEvent {
  id: string;
  title: string;
  dateStr: string;
  timeStr: string;
  clientName: string;
}

export interface AdvisorMail {
  id: string;
  sender: string;
  subject: string;
  body: string;
  timestamp: string;
  isRead: boolean;
  label?: "New" | "Failed";
}

export interface IntegrationItem {
  id: string;
  name: string;
  provider: string;
  logoColor: string;
  description: string;
  isConnected: boolean;
  lastSync: string;
  category: "crm" | "billing" | "security" | "custody";
}

// Default Client Profiles (Multi-Generational Sovereign Wealth)
export const INITIAL_CLIENT_PROFILES: ClientProfile[] = [
  {
    id: "cli-lisa",
    name: "Lisa Issler",
    role: "Senior Co-Trustee",
    email: "ljissler@gmail.com",
    phone: "7782152556",
    avatar: "LI",
    tier: 1,
    liquidManaged: 1250000,
    privateTrustLocked: 3000000,
    coldVaultIsolated: 0,
    jurisdiction: "Geneva Offshore Jurisdiction",
    isUnlocked: true,
    onboardingStatus: "complete",
    pipelineStage: "audited",
    lastContact: "May 4, 2026",
    notes: [
      {
        id: "n-3",
        author: "Rolf Issler",
        timestamp: "May 4, 2026 · 4:12 PM",
        content: "Sovereignty Charter verification uploaded. Staged for transfer release into Storehouse IV."
      }
    ],
    vaultFiles: [
      { id: "vf-p1", name: "Geneva_Trustee_Minutes.pdf", size: "2.1 MB", uploadedAt: "May 11, 2026", hash: "a3f5...d91c" }
    ],
    householdId: "hh-eastern",
    username: "ljissler",
    subscriptionStatus: "SUBSCRIBED",
    memberStatus: "SITE MEMBER",
    address: "1191 Sunset Dr 1004",
    lastActivity: "May 4, 2026",
    labels: ["PWA - Master List", "Status: Client", "The Alliance"],
    segments: ["PWA: Alliance Briefing Subscribers"],
    purchasesCount: 1,
    totalPurchasesAmount: 60.00
  },
  {
    id: "cli-robyn",
    name: "robynclark321@gmail.com",
    role: "Tech Successor & Lead Founder",
    email: "robynclark321@gmail.com",
    phone: "",
    avatar: "R",
    tier: 1,
    liquidManaged: 500000,
    privateTrustLocked: 8000000,
    coldVaultIsolated: 0,
    jurisdiction: "Nevada LLC & Tech Trust",
    isUnlocked: true,
    onboardingStatus: "complete",
    pipelineStage: "staged",
    lastContact: "May 7, 2026",
    notes: [
      {
        id: "n-4",
        author: "Rolf Issler",
        timestamp: "May 7, 2026 · 9:00 AM",
        content: "Agreed to review NV entity allocation parameters. Robyn is anticipating capital release for early Series B staging."
      }
    ],
    vaultFiles: [
      { id: "vf-l1", name: "Series_B_Term_Sheet.pdf", size: "1.1 MB", uploadedAt: "May 22, 2026", hash: "fc1e...88ab" }
    ],
    householdId: "hh-west",
    username: "robynclark321",
    subscriptionStatus: "NEVER SUBSCRIBED",
    memberStatus: "SITE MEMBER",
    address: "",
    lastActivity: "May 7, 2026",
    labels: ["PWA - Master List", "The Alliance"],
    segments: ["PWA: Partner Group Subscribers"],
    purchasesCount: 0,
    totalPurchasesAmount: 0.00
  },
  {
    id: "cli-claudine",
    name: "Claudine Matlo",
    role: "Principal Spouse & Trust Partner",
    email: "zen_oommm@hotmail.com",
    phone: "+1 604 418 5103",
    avatar: "CM",
    tier: 1,
    liquidManaged: 350000,
    privateTrustLocked: 1500000,
    coldVaultIsolated: 0,
    jurisdiction: "Nevada LLC Enclave",
    isUnlocked: false,
    onboardingStatus: "complete",
    pipelineStage: "staged",
    lastContact: "Apr 3, 2026",
    notes: [
      {
        id: "n-amelia-1",
        author: "Rolf Issler",
        timestamp: "Apr 3, 2026 · 10:00 AM",
        content: "Onboarding documents completed. Linked with West Coast Founder's trust node."
      }
    ],
    vaultFiles: [],
    householdId: "hh-west",
    username: "zen_oommm",
    subscriptionStatus: "SUBSCRIBED",
    memberStatus: "SITE MEMBER",
    address: "",
    lastActivity: "Apr 3, 2026",
    labels: ["Status: Prospect"],
    segments: [],
    purchasesCount: 0,
    totalPurchasesAmount: 0.00
  },
  {
    id: "cli-stacey",
    name: "Stacey Humphreys",
    role: "Family Patriarch & Founder",
    email: "70dragonflys@gmail.com",
    phone: "+1 250 215 4070",
    avatar: "SH",
    tier: 1,
    liquidManaged: 2500000,
    privateTrustLocked: 9600000,
    coldVaultIsolated: 12100000,
    jurisdiction: "Singapore VCC Enclave",
    isUnlocked: false,
    onboardingStatus: "complete",
    pipelineStage: "settled",
    lastContact: "Mar 31, 2026",
    notes: [
      {
        id: "n-1",
        author: "Rolf Issler",
        timestamp: "Mar 31, 2026 · 10:30 AM",
        content: "Met with Stacey in Geneva. Confirmed Singapore VCC structure is fully satisfying all regulatory mandates."
      }
    ],
    vaultFiles: [
      { id: "vf-g1", name: "VCC_Singapore_Master_2026.pdf", size: "3.4 MB", uploadedAt: "May 12, 2026", hash: "9e2a...5f7b" }
    ],
    householdId: "hh-eastern",
    username: "70dragonflys",
    subscriptionStatus: "SUBSCRIBED",
    memberStatus: "SITE MEMBER",
    address: "308 2250 Majoros R...",
    lastActivity: "Mar 31, 2026",
    labels: ["PWA - Master List", "Status: Client"],
    segments: ["PWA: Alliance Briefing Subscribers"],
    purchasesCount: 2,
    totalPurchasesAmount: 180.00
  },
  {
    id: "cli-erica",
    name: "Erica Pilcher",
    role: "Private Client (PAC / Group)",
    email: "erica.lampert13@hotmail.com",
    phone: "+1 250 808 6913",
    avatar: "EP",
    tier: 2,
    liquidManaged: 620000,
    privateTrustLocked: 0,
    coldVaultIsolated: 0,
    jurisdiction: "Canadian Tax Enclave",
    isUnlocked: false,
    onboardingStatus: "in_progress",
    pipelineStage: "onboarding",
    lastContact: "Mar 31, 2026",
    notes: [
      {
        id: "n-6",
        author: "Rolf Issler",
        timestamp: "Mar 31, 2026 · 11:00 AM",
        content: "Requested TFSA PAC discontinuation. Staged in transition files pending signature confirmation."
      }
    ],
    vaultFiles: [
      { id: "vf-e1", name: "TFSA_PAC_Discontinuation_Request.pdf", size: "820 KB", uploadedAt: "May 22, 2026", hash: "7f5b...d1e2" }
    ],
    householdId: "hh-southern",
    username: "erica.lampert13",
    subscriptionStatus: "SUBSCRIBED",
    memberStatus: "SITE MEMBER",
    address: "204-3634 Mission S...",
    lastActivity: "Mar 31, 2026",
    labels: ["PWA - Master List", "Status: Client"],
    segments: ["PWA: Alliance Briefing Subscribers"],
    purchasesCount: 1,
    totalPurchasesAmount: 60.00
  },
  {
    id: "cli-rolf",
    name: "Rolf Issler",
    role: "Finance Chair",
    email: "rolf@prosperwise.ca",
    phone: "+1 778 215 2556",
    avatar: "RI",
    tier: 2,
    liquidManaged: 142500,
    privateTrustLocked: 500000,
    coldVaultIsolated: 0,
    jurisdiction: "Delaware Trust",
    isUnlocked: true,
    onboardingStatus: "complete",
    pipelineStage: "staged",
    lastContact: "Mar 31, 2026",
    notes: [
      {
        id: "n-5",
        author: "Rolf Issler",
        timestamp: "Mar 31, 2026 · 11:20 AM",
        content: "Verified account login integrity parameters. All secure indicators green."
      }
    ],
    vaultFiles: [
      { id: "vf-r1", name: "Delaware_Asset_Ledges_2026.pdf", size: "1.5 MB", uploadedAt: "May 23, 2026", hash: "43ce...29db" }
    ],
    householdId: "hh-eastern",
    username: "Rolf Issler",
    subscriptionStatus: "SUBSCRIBED",
    memberStatus: "SITE MEMBER",
    address: "",
    lastActivity: "Mar 31, 2026",
    labels: ["Status: Staff", "The Alliance"],
    segments: [],
    purchasesCount: 0,
    totalPurchasesAmount: 0.00
  },
  {
    id: "cli-doreen",
    name: "Doreen Lange",
    role: "Trust Partner",
    email: "doreend5@shaw.ca",
    phone: "2508649523",
    avatar: "DL",
    tier: 2,
    liquidManaged: 450000,
    privateTrustLocked: 1000000,
    coldVaultIsolated: 0,
    jurisdiction: "Delaware Trust",
    isUnlocked: true,
    onboardingStatus: "complete",
    pipelineStage: "staged",
    lastContact: "Mar 23, 2026",
    notes: [
      {
        id: "n-dl-1",
        author: "Rolf Issler",
        timestamp: "Mar 23, 2026 · 2:15 PM",
        content: "Completed audit of holdings. Staged asset records consolidated."
      }
    ],
    vaultFiles: [],
    householdId: "hh-indep",
    username: "Doreen Lange",
    subscriptionStatus: "SUBSCRIBED",
    memberStatus: "SITE MEMBER",
    address: "",
    lastActivity: "Mar 23, 2026",
    labels: ["PWA - Master List", "Status: Client"],
    segments: ["PWA: Alliance Briefing Subscribers"],
    purchasesCount: 1,
    totalPurchasesAmount: 120.00
  },
  {
    id: "cli-sage",
    name: "Sage Lively",
    role: "Private Pension Partner",
    email: "sage.kirk17@gmail.com",
    phone: "",
    avatar: "S",
    tier: 2,
    liquidManaged: 1800000,
    privateTrustLocked: 0,
    coldVaultIsolated: 0,
    jurisdiction: "UK & Switzerland Cross-border",
    isUnlocked: false,
    onboardingStatus: "pending_sig",
    pipelineStage: "lead",
    lastContact: "Mar 23, 2026",
    notes: [
      {
        id: "n-7",
        author: "Rolf Issler",
        timestamp: "Mar 23, 2026 · 5:24 PM",
        content: "Dossier opened. Initiated pension tax treaty analysis for Jersey holding path transfer."
      }
    ],
    vaultFiles: [],
    householdId: "hh-indep",
    username: "Sage Lively",
    subscriptionStatus: "NEVER SUBSCRIBED",
    memberStatus: "PENDING",
    address: "",
    lastActivity: "Mar 23, 2026",
    labels: ["Status: Prospect"],
    segments: [],
    purchasesCount: 0,
    totalPurchasesAmount: 0.00
  },
  {
    id: "cli-tammie",
    name: "Tammie O'Brien",
    role: "Private Account",
    email: "tlafer7@gmail.com",
    phone: "6043404321",
    avatar: "TO",
    tier: 3,
    liquidManaged: 250000,
    privateTrustLocked: 0,
    coldVaultIsolated: 0,
    jurisdiction: "Canadian Tax Enclave",
    isUnlocked: false,
    onboardingStatus: "complete",
    pipelineStage: "settled",
    lastContact: "Mar 16, 2026",
    notes: [
      {
        id: "n-t1",
        author: "Rolf Issler",
        timestamp: "Mar 16, 2026 · 11:00 AM",
        content: "Standard operational ledger verified. Assets completely settled."
      }
    ],
    vaultFiles: [],
    householdId: "hh-indep",
    username: "Tammie O'Brien",
    subscriptionStatus: "SUBSCRIBED",
    memberStatus: "NONE",
    address: "",
    lastActivity: "Mar 16, 2026",
    labels: [],
    segments: [],
    purchasesCount: 0,
    totalPurchasesAmount: 0.00
  }
];;

export const INITIAL_TASKS: AdvisorTask[] = [
  {
    id: "task-01",
    title: "TFSA PAC – Discontinue",
    client: "Erica Pilcher",
    assignee: "Rolf",
    dueDate: "May 22",
    section: "Compliance",
    isCompleted: false,
    notes: "Client requested discontinuation of systematic savings plan due to capital redeployment into Strategic Growth private enclaves."
  },
  {
    id: "task-02",
    title: "Pension Transfer – Geneva",
    client: "Geneva Lively-Lambert",
    assignee: "Rolf",
    dueDate: "May 22",
    section: "Staging",
    isCompleted: false,
    notes: "Coordinate with Jersey-based custodian for certified transfer documents. Double check Swiss withholding tax treatment rules."
  },
  {
    id: "task-03",
    title: "Gather Monthly Performance Analytics",
    client: "Internal Operations",
    assignee: "Rolf",
    dueDate: "Jun 01",
    section: "Reporting",
    isCompleted: false,
    notes: "Assemble primary quarterly portfolios and private equity valuations into formatted master ledger. Validate against zero-knowledge hashes."
  },
  {
    id: "task-04",
    title: "Reach out to Jane to schedule meeting this summer",
    client: "Jane Sterling-Henderson",
    assignee: "Rolf",
    dueDate: "Jun 15",
    section: "Administration",
    isCompleted: false,
    notes: "Discuss active Nevada LLC distribution mandates and upcoming child inheritance transition schedules."
  }
];

export const INITIAL_EVENTS: AdvisorEvent[] = [
  {
    id: "evt-01",
    title: "Ed Banfield <> Rolf Issler",
    dateStr: "Thu 28",
    timeStr: "5:00 PM",
    clientName: "Ed Banfield"
  },
  {
    id: "evt-02",
    title: "Quarterly Audit Committee",
    dateStr: "Fri 29",
    timeStr: "9:30 AM",
    clientName: "Sovereignty Board"
  }
];

export const INITIAL_EMAILS: AdvisorMail[] = [
  {
    id: "mail-01",
    sender: "Perplexity AI, Inc",
    subject: "CA$32.05 payment to Perplexity...",
    body: "We weren't able to charge the credit card on file for your premium enterprise account. Please verify billing thresholds or alternate routing cards as soon as possible to keep APIs online.",
    timestamp: "Saturday 11:24 AM",
    isRead: false,
    label: "Failed"
  },
  {
    id: "mail-02",
    sender: "Patricia Sterling",
    subject: "Signed Sovereignty Charter Upload Verified",
    body: "I've uploaded the fully countersigned Montreal Charter PDF via my Client Security Vault. Please check and lock the execution parameters for Storehouse IV transfer.",
    timestamp: "Friday 4:02 PM",
    isRead: true,
    label: "New"
  }
];

export const INITIAL_INTEGRATIONS: IntegrationItem[] = [
  {
    id: "int-google",
    name: "Google Workspace / Drive",
    provider: "Google Cloud",
    logoColor: "bg-[#2A4034]",
    description: "Automated generation and encrypted staging folders for newly provisioned Client Vaults.",
    isConnected: true,
    lastSync: "2 hours ago",
    category: "crm"
  },
  {
    id: "int-stripe",
    name: "Stripe Payment Engine",
    provider: "Stripe, Inc.",
    logoColor: "bg-indigo-600",
    description: "Quarterly advisory calculations, service billing, and custom retainer routing pipelines.",
    isConnected: true,
    lastSync: "1 day ago",
    category: "billing"
  },
  {
    id: "int-perplexity",
    name: "Perplexity AI Integration",
    provider: "Perplexity Inc.",
    logoColor: "bg-teal-700",
    description: "Semantic parsing and intelligence extraction for non-identifiable client tax declarations.",
    isConnected: false,
    lastSync: "Never synced",
    category: "security"
  },
  {
    id: "int-hubspot",
    name: "HubSpot Private CRM Connect",
    provider: "HubSpot, Inc.",
    logoColor: "bg-orange-500",
    description: "Align internal operational pipelines, high-security lead channels, and task compliance.",
    isConnected: false,
    lastSync: "Never synced",
    category: "crm"
  },
  {
    id: "int-wealthsimple",
    name: "Wealthsimple Premium API",
    provider: "Wealthsimple Inc.",
    logoColor: "bg-amber-800",
    description: "Direct real-time retrieval of trade logs and liquid accounts for Tier 3 ledger updates.",
    isConnected: true,
    lastSync: "12 minutes ago",
    category: "custody"
  },
  {
    id: "int-asana",
    name: "Asana Task Management",
    provider: "Asana, Inc.",
    logoColor: "bg-rose-500",
    description: "Bi-directional task synchronization from your active workspace lists directly into ProsperWise Pipeline panels.",
    isConnected: false,
    lastSync: "Never synced",
    category: "crm"
  }
];
