import { BriefingItem, MonthlyAumData, FamilyNode } from "./types";

export const AUM_DATA: MonthlyAumData[] = [
  { month: "Jun 25", value: 128400, label: "$128,400" },
  { month: "Jul 25", value: 130200, label: "$130,200" },
  { month: "Aug 25", value: 129800, label: "$129,800" },
  { month: "Sep 25", value: 132100, label: "$132,100" },
  { month: "Oct 25", value: 135400, label: "$135,400" },
  { month: "Nov 25", value: 134900, label: "$134,900" },
  { month: "Dec 25", value: 137800, label: "$137,800" },
  { month: "Jan 26", value: 139500, label: "$139,500" },
  { month: "Feb 26", value: 138900, label: "$138,900" },
  { month: "Mar 26", value: 141000, label: "$141,000" },
  { month: "Apr 26", value: 142200, label: "$142,200" },
  { month: "May 26", value: 142500, label: "$142,500" },
];

export const BRIEFINGS: BriefingItem[] = [
  {
    id: "br-01",
    title: "October Monthly Briefing",
    date: "Oct 15, 2025",
    type: "PDF Document",
    fileSize: "1.4 MB",
  },
  {
    id: "br-02",
    title: "H1 AI-Generated Portfolio Review",
    date: "May 08, 2026",
    type: "Interactive PDF",
    fileSize: "3.8 MB",
  },
];

export const UPSELL_CAPABILITIES = [
  {
    title: "Total Wealth Ecosystem (AUG)",
    description: "Holistic aggregation mapping your managed AUM side-by-side with startups, private equity, real estate, and capital commitments.",
    tier: "Tiers 1 & 2"
  },
  {
    title: "Sovereignty Charter Hub",
    description: "The live blueprint defining your family's financial jurisdiction, asset safeguards, and progress tracking against specific Sovereignty Thresholds.",
    tier: "Tiers 1 & 2"
  },
  {
    title: "Secure Vault (Full Workspace Sync)",
    description: "Direct bi-directional encryption synced with your private GCP-provisioned Google Drive for secure uploads of tax returns, deeds, and K-1s.",
    tier: "Tiers 1 & 2"
  },
  {
    title: "CFO Direct Line & Georgia Concierge",
    description: "Continuous chat access to 'Georgia', an AI concierge modeled on your private estate documents, paired with true priority human-in-the-loop escalation.",
    tier: "Tier 1 Only"
  }
];

export const FAMILY_HIERARCHY: FamilyNode = {
  id: "fam-01",
  name: "The Sterling Dynasty",
  households: [
    {
      id: "hh-01",
      name: "Eastern Estate Household",
      location: "Geneva & New York",
      clients: [
        {
          id: "cli-01",
          name: "Rolf Sterling-Henderson",
          email: "rolf@prosperwise.ca",
          role: "Sovereign Principal & Head of House",
          aumLabel: "$142,500 (Liquid)",
          isUnlocked: true,
          jurisdiction: "United States (Delaware Trust)"
        },
        {
          id: "cli-02",
          name: "Patricia Sterling",
          role: "Trust Beneficiary",
          aumLabel: "$4,250,000 (Sovereign Escrow)",
          isUnlocked: false,
          jurisdiction: "Switzerland (Geneva Offshore)"
        }
      ]
    },
    {
      id: "hh-02",
      name: "West Coast Founders Trust",
      location: "Silicon Valley",
      clients: [
        {
          id: "cli-03",
          name: "Lucas Sterling-Young",
          role: "GP Capital Account Principal",
          aumLabel: "$8,500,000 (GP Locked)",
          isUnlocked: false,
          jurisdiction: "United States (Nevada LLC)"
        },
        {
          id: "cli-04",
          name: "Amelia Sterling-Young",
          role: "Principal Spouse",
          aumLabel: "$1,850,000 (Custodial Trust)",
          isUnlocked: false,
          jurisdiction: "United States (Nevada LLC)"
        }
      ]
    },
    {
      id: "hh-03",
      name: "Southern Alps Custody Association",
      location: "Queenstown Refugium & Singapore",
      clients: [
        {
          id: "cli-05",
          name: "George Sterling",
          role: "Dynasty Custodian",
          aumLabel: "$12,100,000 (Cold Storage Vault)",
          isUnlocked: false,
          jurisdiction: "Singapore (VCC Sovereign Enclave)"
        }
      ]
    }
  ]
};
