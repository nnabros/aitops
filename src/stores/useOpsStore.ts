import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { getStaticOperationsSnapshot } from '@/lib/seed/staticData';
import type { 
  Crew, 
  Flight, 
  Tail, 
  Pairing, 
  Disruption, 
  HistoryPoint 
} from '@/lib/seed';

// Extended types for the store
export interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  suggestions?: string[];
  hasDetails?: boolean;
  planId?: string; // Reference to applied plan
}

export interface AppliedPlan {
  id: string;
  name: string;
  description: string;
  appliedAt: Date;
  status: 'pending' | 'applied' | 'failed';
  affectedFlights: string[];
  affectedCrews: string[];
  changes: {
    flightStatus?: string;
    crewAssignments?: Record<string, string[]>;
    disruptions?: Disruption[];
  };
}

export interface DrawerPayload {
  type: 'impact' | 'details' | 'crew' | 'weather' | 'plan';
  title: string;
  content: string;
  data?: Record<string, unknown>;
}

export interface OpsState {
  // Core operations data
  flights: Flight[];
  crews: Crew[];
  tails: Tail[];
  pairings: Pairing[];
  disruptions: Disruption[];
  history: HistoryPoint[];
  
  // Extended state
  conversation: ConversationMessage[];
  appliedPlans: AppliedPlan[];
  drawerOpen: boolean;
  drawerVisible: boolean;
  drawerWidth: number;
  drawerPayload: DrawerPayload | null;
  
  // Actions
  resetToSeed: () => void;
  applyPlan: (planId: string) => void;
  openDrawer: (payload: DrawerPayload) => void;
  closeDrawer: () => void;
  hideDrawer: () => void;
  showDrawer: () => void;
  setDrawerWidth: (width: number) => void;
  addConversationMessage: (message: Omit<ConversationMessage, 'id' | 'timestamp'>) => void;
  addDisruption: (disruption: Omit<Disruption, 'id'>) => void;
  updateFlightStatus: (flightId: string, status: Flight['status']) => void;
  updateCrewAssignment: (crewId: string, pairingId: string | null) => void;
  
  // Selectors
  getAtRiskConnections: () => Flight[];
  getCrewsNearLegality: () => Crew[];
  getActiveDisruptions: () => Disruption[];
  getFlightById: (flightId: string) => Flight | undefined;
  getCrewById: (crewId: string) => Crew | undefined;
  getTailById: (tailId: string) => Tail | undefined;
}

// Helper functions for selectors
const getAtRiskConnections = (flights: Flight[]): Flight[] => {
  const now = new Date();
  const oneHour = 60 * 60 * 1000;
  
  return flights.filter(flight => {
    const etd = new Date(flight.etd);
    const timeDiff = Math.abs(etd.getTime() - now.getTime());
    
    // Flights departing within 1 hour or already delayed
    return timeDiff < oneHour || flight.status === 'DELAYED';
  });
};

const getCrewsNearLegality = (crews: Crew[]): Crew[] => {
  return crews.filter(crew => {
    // Crews approaching duty time limits (8+ hours today)
    return crew.dutyHoursToday >= 7.5 || crew.blockHoursMonth >= 75;
  });
};

const getActiveDisruptions = (disruptions: Disruption[]): Disruption[] => {
  // For now, return all disruptions (could add time-based filtering)
  return disruptions;
};

// Initialize with seed data
const initialSnapshot = getStaticOperationsSnapshot();

export const useOpsStore = create<OpsState>()(
  devtools(
    (set, get) => ({
      // Initial state from seed data
      ...initialSnapshot,
      conversation: [
        {
          id: '1',
          role: 'assistant',
          content: 'Welcome to the Stratosphere DoO Integration Demo! This simulation showcases how your existing systems can be unified through our data layer for streamlined operations management. I can help you explore integrated flight monitoring, crew management, and disruption handling. What would you like to see?',
          timestamp: new Date(),
          suggestions: ['Show at-risk flights', 'Check crew legality', 'Review active disruptions', 'Weather updates'],
        }
      ],
      appliedPlans: [],
      drawerOpen: false,
      drawerVisible: true,
      drawerWidth: 400,
      drawerPayload: null,

      // Actions
      resetToSeed: () => {
        const newSnapshot = getStaticOperationsSnapshot();
        set(() => ({
          ...newSnapshot,
          conversation: [
            {
              id: '1',
              role: 'assistant',
              content: 'Stratosphere integration demo data has been reset to simulation values. This demonstrates how your systems would appear when integrated through our data layer. What would you like to explore?',
              timestamp: new Date(),
              suggestions: ['Show at-risk flights', 'Check crew legality', 'Review active disruptions'],
            }
          ],
          appliedPlans: [],
          drawerOpen: false,
          drawerPayload: null,
        }));
      },

      applyPlan: (planId: string) => {
        const state = get();
        const plan = state.appliedPlans.find(p => p.id === planId);
        
        if (!plan) return;

        // Apply the plan changes
        set((state) => {
          const newState = { ...state };
          
          // Update flight statuses
          if (plan.changes.flightStatus) {
            plan.affectedFlights.forEach(flightId => {
              const flight = newState.flights.find(f => f.id === flightId);
              if (flight) {
                flight.status = plan.changes.flightStatus as Flight['status'];
              }
            });
          }
          
          // Update crew assignments
          if (plan.changes.crewAssignments) {
            Object.entries(plan.changes.crewAssignments).forEach(([crewId, flightIds]) => {
              const crew = newState.crews.find(c => c.id === crewId);
              if (crew) {
                // Update crew assignment logic here
                crew.assignedPairingId = flightIds[0] || null;
              }
            });
          }
          
          // Add new disruptions
          if (plan.changes.disruptions) {
            newState.disruptions.push(...plan.changes.disruptions);
          }
          
          // Update plan status
          const updatedPlans = newState.appliedPlans.map(p => 
            p.id === planId ? { ...p, status: 'applied' as const } : p
          );
          
          return {
            ...newState,
            appliedPlans: updatedPlans,
          };
        });
      },

      openDrawer: (payload: DrawerPayload) => {
        set({ drawerOpen: true, drawerPayload: payload });
      },

      closeDrawer: () => {
        set({ drawerOpen: false, drawerPayload: null });
      },

      hideDrawer: () => {
        set({ drawerVisible: false });
      },

      showDrawer: () => {
        set({ drawerVisible: true });
      },

      setDrawerWidth: (width: number) => {
        set({ drawerWidth: Math.max(300, Math.min(800, width)) }); // Clamp between 300-800px
      },

      addConversationMessage: (message) => {
        set((state) => ({
          conversation: [
            ...state.conversation,
            {
              ...message,
              id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              timestamp: new Date(),
            },
          ],
        }));
      },

      addDisruption: (disruption) => {
        set((state) => ({
          disruptions: [
            {
              ...disruption,
              id: Date.now().toString(),
            },
            ...state.disruptions,
          ],
        }));
      },

      updateFlightStatus: (flightId: string, status: Flight['status']) => {
        set((state) => ({
          flights: state.flights.map((flight) =>
            flight.id === flightId ? { ...flight, status } : flight
          ),
        }));
      },

      updateCrewAssignment: (crewId: string, pairingId: string | null) => {
        set((state) => ({
          crews: state.crews.map((crew) =>
            crew.id === crewId ? { ...crew, assignedPairingId: pairingId } : crew
          ),
        }));
      },

      // Selectors
      getAtRiskConnections: () => {
        const state = get();
        return getAtRiskConnections(state.flights);
      },

      getCrewsNearLegality: () => {
        const state = get();
        return getCrewsNearLegality(state.crews);
      },

      getActiveDisruptions: () => {
        const state = get();
        return getActiveDisruptions(state.disruptions);
      },

      getFlightById: (flightId: string) => {
        const state = get();
        return state.flights.find(flight => flight.id === flightId);
      },

      getCrewById: (crewId: string) => {
        const state = get();
        return state.crews.find(crew => crew.id === crewId);
      },

      getTailById: (tailId: string) => {
        const state = get();
        return state.tails.find(tail => tail.id === tailId);
      },
    }),
    {
      name: 'ops-store',
    }
  )
);
