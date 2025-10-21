// Domain models for airline operations

export interface Crew {
  id: string;
  name: string;
  base: string;
  qualifications: string[]; // e.g., ['B737', 'B787']
  seniority: number; // years
  dutyHoursToday: number;
  blockHoursMonth: number;
  onDuty: boolean;
  assignedPairingId: string | null;
}

export interface Flight {
  id: string;
  number: string; // e.g., "AC123"
  dep: string; // departure airport code
  arr: string; // arrival airport code
  route: string; // e.g., "YVR → SFO"
  etd: string; // estimated departure time (ISO string)
  eta: string; // estimated arrival time (ISO string)
  status: 'ON_TIME' | 'DELAYED' | 'CNL' | 'DIVERTED';
  tail: string; // tail number
  assignedCrewIds: string[];
  requiredCrew: {
    captains: number;
    firstOfficers: number;
    flightAttendants: number;
  };
  requiredQualification: string; // aircraft type
}

export interface Tail {
  id: string;
  type: string; // aircraft type, e.g., "B737-800"
  station: string; // current airport
  maintDueInFH: number; // maintenance due in flight hours
  available: boolean;
}

export interface Pairing {
  id: string;
  crewIds: string[];
  flightIds: string[];
  legalityOK: boolean;
}

export interface Disruption {
  id: string;
  kind: 'WX' | 'MX' | 'CREW_SICK' | 'ATC' | 'REA' | 'CUSTOMER_API'; // Weather, Maintenance, Crew Sick, ATC, Regulatory, Customer API
  flightId: string;
  note: string;
  timestamp: string; // ISO string
  integrationSources?: string[];
  webhookEndpoint?: string;
}

export interface HistoryPoint {
  date: string; // ISO date string
  otp: number; // on-time performance percentage
  cancellations: number;
  avgDelayMin: number;
}

// Main snapshot type
export interface OperationsSnapshot {
  crews: Crew[];
  flights: Flight[];
  tails: Tail[];
  pairings: Pairing[];
  disruptions: Disruption[];
  history: HistoryPoint[];
}
