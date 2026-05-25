export interface SessionInfo {
  userEmail: string;
  secureToken: string;
  nodeLocation: string;
  integrityScore: number;
}

export interface BriefingItem {
  id: string;
  title: string;
  date: string;
  type: string;
  fileSize: string;
}

export interface MonthlyAumData {
  month: string;
  value: number;
  label: string;
}

export interface ClientNode {
  id: string;
  name: string;
  email?: string;
  role: string;
  aumLabel: string;
  isUnlocked: boolean;
  jurisdiction: string;
}

export interface HouseholdNode {
  id: string;
  name: string;
  location: string;
  clients: ClientNode[];
}

export interface FamilyNode {
  id: string;
  name: string;
  households: HouseholdNode[];
}
