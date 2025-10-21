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
export interface WebhookEntry {
  id: string;
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  endpoint: string;
  payload: Record<string, any>;
  timestamp: Date;
  status: 'pending' | 'sent' | 'acknowledged';
}

export interface IntegrationTranscript {
  id: string;
  planId: string;
  planName: string;
  webhooks: WebhookEntry[];
  isCollapsed: boolean;
  hasAcknowledged: boolean;
}

export interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  suggestions?: string[];
  hasDetails?: boolean;
  planId?: string; // Reference to applied plan
  transcript?: IntegrationTranscript;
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
  addAppliedPlan: (plan: AppliedPlan) => void;
  updateFlightStatus: (flightId: string, status: Flight['status']) => void;
  updateCrewAssignment: (crewId: string, pairingId: string | null) => void;
  simulatePlan: (planId: string, planName: string) => IntegrationTranscript;
  toggleTranscriptCollapse: (transcriptId: string) => void;
  simulateDownstreamAck: (transcriptId: string) => void;
  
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

        // Generate transcript for the plan
        const transcript = get().simulatePlan(planId, plan.name);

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

          // Add confirmation message with transcript
          const confirmationMessage: ConversationMessage = {
            id: `msg-${Date.now()}`,
            role: 'assistant',
            content: `✅ **Plan Applied Successfully**\n\n**${plan.name}** has been executed. The following integration webhooks would be triggered in a real Stratosphere deployment:`,
            timestamp: new Date(),
            transcript: transcript
          };
          
          return {
            ...newState,
            appliedPlans: updatedPlans,
            conversation: [...newState.conversation, confirmationMessage],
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

      addAppliedPlan: (plan) => {
        set((state) => ({
          appliedPlans: [...state.appliedPlans, plan],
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

      simulatePlan: (planId: string, planName: string) => {
        const state = get();
        const now = new Date();
        
        // Generate webhook entries based on plan type
        const webhooks: WebhookEntry[] = [];
        
        if (planName.toLowerCase().includes('crew')) {
          webhooks.push(
            {
              id: `webhook-${Date.now()}-1`,
              method: 'POST',
              endpoint: '/webhooks/crew-rostered',
              payload: {
                crewId: 'FO-1247',
                flightId: 'AC302',
                assignment: 'First Officer',
                timestamp: now.toISOString(),
                changes: {
                  previousCrew: null,
                  newCrew: {
                    id: 'FO-1247',
                    name: 'Jane Doe',
                    qualifications: ['B737'],
                    base: 'YVR'
                  }
                }
              },
              timestamp: new Date(now.getTime() + 1000),
              status: 'pending'
            },
            {
              id: `webhook-${Date.now()}-2`,
              method: 'PATCH',
              endpoint: '/webhooks/flight-updated',
              payload: {
                flightId: 'AC302',
                changes: {
                  departureTime: '15:15',
                  delay: 45,
                  status: 'BOARDING',
                  crewAssigned: true
                },
                timestamp: now.toISOString()
              },
              timestamp: new Date(now.getTime() + 2000),
              status: 'pending'
            }
          );
        } else if (planName.toLowerCase().includes('schedule')) {
          webhooks.push(
            {
              id: `webhook-${Date.now()}-1`,
              method: 'PUT',
              endpoint: '/webhooks/schedule-updated',
              payload: {
                flightId: 'AC302',
                changes: {
                  departureTime: '17:00',
                  delay: 120,
                  status: 'DELAYED',
                  reason: 'Schedule adjustment'
                },
                timestamp: now.toISOString()
              },
              timestamp: new Date(now.getTime() + 1000),
              status: 'pending'
            },
            {
              id: `webhook-${Date.now()}-2`,
              method: 'POST',
              endpoint: '/webhooks/passenger-notification',
              payload: {
                flightId: 'AC302',
                passengers: 180,
                notificationType: 'delay',
                newDepartureTime: '17:00',
                timestamp: now.toISOString()
              },
              timestamp: new Date(now.getTime() + 2000),
              status: 'pending'
            }
          );
        } else if (planName.toLowerCase().includes('aircraft') || planName.toLowerCase().includes('swap')) {
          webhooks.push(
            {
              id: `webhook-${Date.now()}-1`,
              method: 'POST',
              endpoint: '/webhooks/aircraft-swapped',
              payload: {
                flightId: 'AC302',
                changes: {
                  previousTail: 'C-GACA',
                  newTail: 'C-GACB',
                  swapReason: 'Crew availability',
                  estimatedDelay: 90
                },
                timestamp: now.toISOString()
              },
              timestamp: new Date(now.getTime() + 1000),
              status: 'pending'
            },
            {
              id: `webhook-${Date.now()}-2`,
              method: 'PATCH',
              endpoint: '/webhooks/flight-updated',
              payload: {
                flightId: 'AC302',
                changes: {
                  tailId: 'C-GACB',
                  departureTime: '16:30',
                  delay: 90,
                  status: 'AIRCRAFT_CHANGE'
                },
                timestamp: now.toISOString()
              },
              timestamp: new Date(now.getTime() + 2000),
              status: 'pending'
            }
          );
        } else if (planName.toLowerCase().includes('maintenance') || planName.toLowerCase().includes('mro')) {
          webhooks.push(
            {
              id: `webhook-${Date.now()}-1`,
              method: 'POST',
              endpoint: '/webhooks/maint-defer-request',
              payload: {
                tailId: 'C-GACA',
                maintenanceItem: 'Hydraulic system check',
                dueInHours: 6,
                deferralRequest: {
                  reason: 'Operational necessity',
                  requestedDelay: 24,
                  alternativeTail: 'C-GACB'
                },
                timestamp: now.toISOString()
              },
              timestamp: new Date(now.getTime() + 1000),
              status: 'pending'
            },
            {
              id: `webhook-${Date.now()}-2`,
              method: 'POST',
              endpoint: '/webhooks/tail-swap-request',
              payload: {
                flightId: 'AC302',
                currentTail: 'C-GACA',
                proposedTail: 'C-GACB',
                swapReason: 'Maintenance deferral',
                timestamp: now.toISOString()
              },
              timestamp: new Date(now.getTime() + 2000),
              status: 'pending'
            }
          );
        } else if (planName.toLowerCase().includes('customer') || planName.toLowerCase().includes('api')) {
          webhooks.push(
            {
              id: `webhook-${Date.now()}-1`,
              method: 'POST',
              endpoint: '/webhooks/customer-preference-update',
              payload: {
                customerId: 'CUST-12345',
                preferences: {
                  crewAccommodation: 'Specific language requirements',
                  dietaryRestrictions: 'Vegetarian meals',
                  accessibility: 'Wheelchair assistance'
                },
                source: 'CustomerAPI',
                timestamp: now.toISOString()
              },
              timestamp: new Date(now.getTime() + 1000),
              status: 'pending'
            },
            {
              id: `webhook-${Date.now()}-2`,
              method: 'PATCH',
              endpoint: '/webhooks/crew-assignment-update',
              payload: {
                flightId: 'AC302',
                crewRequirements: {
                  languageSkills: ['French', 'English'],
                  dietaryTraining: 'Vegetarian meal service',
                  accessibilityTraining: 'Wheelchair assistance'
                },
                timestamp: now.toISOString()
              },
              timestamp: new Date(now.getTime() + 2000),
              status: 'pending'
            }
          );
        } else if (planName.toLowerCase().includes('weather') || planName.toLowerCase().includes('lens')) {
          webhooks.push(
            {
              id: `webhook-${Date.now()}-1`,
              method: 'POST',
              endpoint: '/webhooks/weather-alert',
              payload: {
                alertType: 'Thunderstorm warning',
                affectedAirports: ['YVR'],
                severity: 'High',
                duration: '2-3 hours',
                sources: ['Weather', 'FlightOps', 'CrewSys'],
                lensStatus: 'disabled',
                timestamp: now.toISOString()
              },
              timestamp: new Date(now.getTime() + 1000),
              status: 'pending'
            },
            {
              id: `webhook-${Date.now()}-2`,
              method: 'PATCH',
              endpoint: '/webhooks/suggestion-limits',
              payload: {
                lensToggle: 'weather_off',
                limitedSuggestions: ['crew_swap', 'schedule_adjustment'],
                excludedSuggestions: ['weather_delay', 'weather_reroute'],
                timestamp: now.toISOString()
              },
              timestamp: new Date(now.getTime() + 2000),
              status: 'pending'
            }
          );
        }

        const transcript: IntegrationTranscript = {
          id: `transcript-${Date.now()}`,
          planId,
          planName,
          webhooks,
          isCollapsed: false,
          hasAcknowledged: false
        };

        return transcript;
      },

      toggleTranscriptCollapse: (transcriptId: string) => {
        set((state) => ({
          conversation: state.conversation.map((message) => {
            if (message.transcript?.id === transcriptId) {
              return {
                ...message,
                transcript: {
                  ...message.transcript,
                  isCollapsed: !message.transcript.isCollapsed
                }
              };
            }
            return message;
          })
        }));
      },

      simulateDownstreamAck: (transcriptId: string) => {
        set((state) => ({
          conversation: state.conversation.map((message) => {
            if (message.transcript?.id === transcriptId) {
              return {
                ...message,
                transcript: {
                  ...message.transcript,
                  hasAcknowledged: true,
                  webhooks: message.transcript.webhooks.map(webhook => ({
                    ...webhook,
                    status: 'acknowledged' as const
                  }))
                }
              };
            }
            return message;
          })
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
