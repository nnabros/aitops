import { Crew, Flight, Tail, Pairing, Disruption, HistoryPoint, OperationsSnapshot } from './types';

// Helper functions
const randomChoice = <T>(array: T[]): T => array[Math.floor(Math.random() * array.length)];
const randomInt = (min: number, max: number): number => Math.floor(Math.random() * (max - min + 1)) + min;
const randomFloat = (min: number, max: number): number => Math.random() * (max - min) + min;

// Airport codes and routes from YVR hub
const AIRPORTS = ['YVR', 'YYZ', 'YUL', 'YYC', 'SEA', 'LAX', 'SFO', 'DFW', 'ORD', 'JFK', 'LHR', 'NRT'];
const AIRCRAFT_TYPES = ['B737-800', 'B737-MAX8', 'B787-9', 'A320', 'A321'];

// Generate realistic flight times (turn times, block times)
const getBlockTime = (dep: string, arr: string): number => {
  // Simplified block times in minutes
  const distances: Record<string, Record<string, number>> = {
    YVR: { YYZ: 300, YUL: 330, YYC: 120, SEA: 60, LAX: 180, SFO: 150, DFW: 240, ORD: 270, JFK: 300, LHR: 540, NRT: 600 },
    YYZ: { YVR: 300, YUL: 90, YYC: 240, SEA: 270, LAX: 300, SFO: 330, DFW: 180, ORD: 90, JFK: 60, LHR: 420, NRT: 720 },
    // Add more realistic mappings...
  };
  return distances[dep]?.[arr] || randomInt(120, 480);
};

// Generate crews
const generateCrews = (): Crew[] => {
  const names = [
    'Captain John Smith', 'Captain Sarah Johnson', 'Captain Michael Brown',
    'Captain Emily Davis', 'Captain David Wilson', 'Captain Lisa Anderson',
    'First Officer Robert Taylor', 'First Officer Jennifer Thomas',
    'First Officer Christopher Jackson', 'First Officer Amanda White',
    'First Officer Matthew Harris', 'First Officer Jessica Martin',
    'Flight Attendant Ashley Thompson', 'Flight Attendant Daniel Garcia',
    'Flight Attendant Stephanie Martinez'
  ];

  const bases = ['YVR', 'YYZ', 'YUL'];
  
  return names.map((name, index) => ({
    id: `crew_${index + 1}`,
    name,
    base: randomChoice(bases),
    qualifications: randomChoice([
      ['B737'],
      ['B787'],
      ['A320'],
      ['B737', 'B787'],
      ['A320', 'A321']
    ]),
    seniority: randomInt(2, 25),
    dutyHoursToday: randomFloat(0, 8),
    blockHoursMonth: randomFloat(40, 80),
    onDuty: Math.random() > 0.3,
    assignedPairingId: null // Will be assigned later
  }));
};

// Generate tails (aircraft)
const generateTails = (): Tail[] => {
  const tailNumbers = [
    'C-FABC', 'C-FDEF', 'C-FGHI', 'C-FJKL', 'C-FMNO', 'C-FPQR', 'C-FSTU', 'C-FVWX'
  ];

  return tailNumbers.map((tailNumber, index) => ({
    id: `tail_${index + 1}`,
    type: randomChoice(AIRCRAFT_TYPES),
    station: randomChoice(AIRPORTS),
    maintDueInFH: randomInt(10, 200),
    available: Math.random() > 0.1
  }));
};

// Generate flights
const generateFlights = (tails: Tail[]): Flight[] => {
  const flightNumbers = [
    'AC123', 'AC456', 'AC789', 'AC101', 'AC202', 'AC303', 'AC404', 'AC505',
    'AC606', 'AC707', 'AC808', 'AC909', 'AC111', 'AC222', 'AC333', 'AC444',
    'AC555', 'AC666', 'AC777', 'AC888', 'AC999', 'AC110', 'AC220', 'AC330',
    'AC440', 'AC550', 'AC660', 'AC770', 'AC880', 'AC990'
  ];

  const now = new Date();
  const flights: Flight[] = [];

  flightNumbers.forEach((number, index) => {
    const dep = index < 10 ? 'YVR' : randomChoice(AIRPORTS); // More YVR departures
    const arr = randomChoice(AIRPORTS.filter(a => a !== dep));
    const blockTime = getBlockTime(dep, arr);
    
    const etd = new Date(now.getTime() + randomInt(-60, 480) * 60000); // Within 8 hours
    const eta = new Date(etd.getTime() + blockTime * 60000);
    
    const tail = randomChoice(tails.filter(t => t.available));
    const requiredQualification = tail.type.split('-')[0]; // Extract aircraft family

    flights.push({
      id: `flight_${index + 1}`,
      number,
      dep,
      arr,
      route: `${dep} → ${arr}`,
      etd: etd.toISOString(),
      eta: eta.toISOString(),
      status: randomChoice(['ON_TIME', 'DELAYED', 'ON_TIME', 'ON_TIME']), // Bias towards on-time
      tail: tail.id,
      assignedCrewIds: [], // Will be assigned later
      requiredCrew: {
        captains: 1,
        firstOfficers: 1,
        flightAttendants: randomInt(3, 6)
      },
      requiredQualification
    });
  });

  return flights;
};

// Generate pairings
const generatePairings = (crews: Crew[], flights: Flight[]): Pairing[] => {
  const pairings: Pairing[] = [];
  
  // Create 2-3 pairings
  for (let i = 0; i < 3; i++) {
    const availableCrews = crews.filter(c => c.onDuty && !c.assignedPairingId);
    const availableFlights = flights.filter(f => f.assignedCrewIds.length === 0);
    
    if (availableCrews.length < 4 || availableFlights.length < 2) break;
    
    const pairingCrews = availableCrews.slice(0, randomInt(4, 8));
    const pairingFlights = availableFlights.slice(0, randomInt(2, 4));
    
    const pairing: Pairing = {
      id: `pairing_${i + 1}`,
      crewIds: pairingCrews.map(c => c.id),
      flightIds: pairingFlights.map(f => f.id),
      legalityOK: Math.random() > 0.1 // 90% chance of being legal
    };
    
    pairings.push(pairing);
    
    // Update crew and flight assignments
    pairingCrews.forEach(crew => {
      crew.assignedPairingId = pairing.id;
    });
    
    pairingFlights.forEach(flight => {
      flight.assignedCrewIds = pairingCrews.slice(0, flight.requiredCrew.captains + flight.requiredCrew.firstOfficers + flight.requiredCrew.flightAttendants).map(c => c.id);
    });
  }
  
  return pairings;
};

// Generate disruptions
const generateDisruptions = (flights: Flight[]): Disruption[] => {
  const disruptions: Disruption[] = [];
  const disruptionKinds: Disruption['kind'][] = ['WX', 'MX', 'CREW_SICK', 'ATC', 'REA'];
  
  // Generate 1-2 disruptions
  const numDisruptions = randomInt(1, 2);
  
  for (let i = 0; i < numDisruptions; i++) {
    const flight = randomChoice(flights);
    const kind = randomChoice(disruptionKinds);
    
    const notes: Record<Disruption['kind'], string[]> = {
      WX: ['Thunderstorms approaching departure airport', 'High winds at arrival airport', 'Fog conditions at departure'],
      MX: ['Minor maintenance issue detected', 'Aircraft inspection required', 'Hydraulic system check needed'],
      CREW_SICK: ['Captain reported ill', 'Flight attendant unavailable', 'Crew member delayed due to illness'],
      ATC: ['Air traffic control delays', 'Runway congestion', 'ATC ground stop'],
      REA: ['Regulatory inspection required', 'Security screening delay', 'Customs processing delay'],
      CUSTOMER_API: ['Customer API integration triggered', 'Proprietary system alert', 'External system notification']
    };
    
    disruptions.push({
      id: `disruption_${i + 1}`,
      kind,
      flightId: flight.id,
      note: randomChoice(notes[kind]),
      timestamp: new Date().toISOString()
    });
  }
  
  return disruptions;
};

// Generate history (7 days)
const generateHistory = (): HistoryPoint[] => {
  const history: HistoryPoint[] = [];
  const today = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    history.push({
      date: date.toISOString().split('T')[0],
      otp: randomFloat(75, 95), // On-time performance between 75-95%
      cancellations: randomInt(0, 3),
      avgDelayMin: randomFloat(5, 25)
    });
  }
  
  return history;
};

// Main seeder function
export const seedSnapshot = (): OperationsSnapshot => {
  const crews = generateCrews();
  const tails = generateTails();
  const flights = generateFlights(tails);
  const pairings = generatePairings(crews, flights);
  const disruptions = generateDisruptions(flights);
  const history = generateHistory();
  
  return {
    crews,
    flights,
    tails,
    pairings,
    disruptions,
    history
  };
};
