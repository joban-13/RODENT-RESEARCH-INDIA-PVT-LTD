
export enum Species {
  MICE = 'Mice',
  RAT = 'Rat',
  GUINEA_PIG = 'Guinea Pig',
  RABBIT = 'Rabbit'
}

export type Strain = 
  | 'Swiss Albino' | 'C57BL/6' | 'CD1' | 'Hamster' | 'BALB/c' // Mice
  | 'Wistar' | 'S.D' // Rat
  | 'Pigmented' | 'Albino' // Guinea Pig
  | 'New Zealand White' | 'New Zealand Black' | 'Dutch' | 'Gray-Giant' | 'Chinchilla'; // Rabbit

export type Role = 'admin' | 'staff';

export interface User {
  id: string;
  username: string;
  password?: string;
  role: Role;
  assignedSpecies: Species | 'All';
}

export interface AnimalInventory {
  id: string;
  species: Species;
  strain: Strain;
  maleCount: number;
  femaleCount: number;
  lastUpdated: string;
}

export interface FeedInventory {
  species: Species;
  stockKg: number;
  lastUpdated: string;
}

export type LogType = 'Production' | 'Mortality' | 'Feed Purchase' | 'Feed Usage' | 'Feed Sale' | 'Purchase' | 'Sale';

export interface LogEntry {
  id: string;
  date: string;
  type: LogType;
  species?: Species;
  strain?: Strain;
  maleValue: number; // Used as Quantity/Kg for Feed logs
  femaleValue: number;
  notes?: string;
}

export interface SyncSettings {
  githubToken?: string;
  gistId?: string;
  lastSynced?: string;
}

export interface GlobalState {
  users: User[];
  logs: LogEntry[];
  inventory: AnimalInventory[];
  feedInventory: FeedInventory[];
  syncSettings?: SyncSettings;
}
