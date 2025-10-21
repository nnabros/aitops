import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export interface Flight {
  id: string;
  tail: string;
  route: string;
  status: 'on-time' | 'delayed' | 'cancelled' | 'boarding';
  departure: string;
  arrival: string;
  gate: string;
  crewStatus: 'ready' | 'delayed' | 'missing';
}

export interface Alert {
  id: string;
  type: 'crew' | 'weather' | 'technical' | 'passenger';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  flightId?: string;
  timestamp: Date;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  suggestions?: string[];
  hasDetails?: boolean;
}

export interface LayoutState {
  // Layout state
  contextDrawerOpen: boolean;
  contextDrawerContent: {
    title: string;
    content: string;
    type: 'impact' | 'details' | 'crew' | 'weather';
  } | null;
  theme: 'light' | 'dark';
  
  // Chat state
  chatMessages: ChatMessage[];
  currentInput: string;
  
  // Ops board data
  flights: Flight[];
  alerts: Alert[];
  
  // Actions
  toggleContextDrawer: () => void;
  openContextDrawer: (content: LayoutState['contextDrawerContent']) => void;
  closeContextDrawer: () => void;
  toggleTheme: () => void;
  addChatMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  setCurrentInput: (input: string) => void;
  updateFlightStatus: (flightId: string, status: Flight['status']) => void;
  addAlert: (alert: Omit<Alert, 'id' | 'timestamp'>) => void;
  acknowledgeAlert: (alertId: string) => void;
}

// Mock data
const mockFlights: Flight[] = [
  {
    id: '1',
    tail: 'N123AB',
    route: 'LAX → JFK',
    status: 'on-time',
    departure: '14:30',
    arrival: '22:45',
    gate: 'A12',
    crewStatus: 'ready',
  },
  {
    id: '2',
    tail: 'N456CD',
    route: 'SFO → ORD',
    status: 'delayed',
    departure: '15:15',
    arrival: '23:30',
    gate: 'B8',
    crewStatus: 'delayed',
  },
  {
    id: '3',
    tail: 'N789EF',
    route: 'DFW → MIA',
    status: 'boarding',
    departure: '16:00',
    arrival: '20:15',
    gate: 'C15',
    crewStatus: 'ready',
  },
  {
    id: '4',
    tail: 'N321GH',
    route: 'SEA → ATL',
    status: 'on-time',
    departure: '17:45',
    arrival: '01:30',
    gate: 'D22',
    crewStatus: 'ready',
  },
];

const mockAlerts: Alert[] = [
  {
    id: '1',
    type: 'crew',
    severity: 'high',
    message: 'Crew shortage on N456CD - SFO → ORD',
    flightId: '2',
    timestamp: new Date(Date.now() - 300000),
  },
  {
    id: '2',
    type: 'weather',
    severity: 'medium',
    message: 'Weather delay expected at ORD',
    timestamp: new Date(Date.now() - 600000),
  },
  {
    id: '3',
    type: 'technical',
    severity: 'low',
    message: 'Minor maintenance on N789EF',
    flightId: '3',
    timestamp: new Date(Date.now() - 900000),
  },
];

const mockChatMessages: ChatMessage[] = [
  {
    id: '1',
    role: 'assistant',
    content: 'Good afternoon! I can help you monitor flights, manage crew assignments, and handle operational alerts. What would you like to check?',
    timestamp: new Date(Date.now() - 120000),
    suggestions: ['Show all delays', 'Check crew status', 'Weather updates', 'Gate assignments'],
  },
];

export const useLayoutStore = create<LayoutState>()(
  devtools(
    (set) => ({
      // Initial state
      contextDrawerOpen: false,
      contextDrawerContent: null,
      theme: 'light',
      chatMessages: mockChatMessages,
      currentInput: '',
      flights: mockFlights,
      alerts: mockAlerts,

      // Actions
      toggleContextDrawer: () => set((state) => ({ contextDrawerOpen: !state.contextDrawerOpen })),
      openContextDrawer: (content) => set({ contextDrawerOpen: true, contextDrawerContent: content }),
      closeContextDrawer: () => set({ contextDrawerOpen: false, contextDrawerContent: null }),
      toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
      addChatMessage: (message) =>
        set((state) => ({
          chatMessages: [
            ...state.chatMessages,
            {
              ...message,
              id: Date.now().toString(),
              timestamp: new Date(),
            },
          ],
        })),
      setCurrentInput: (input) => set({ currentInput: input }),
      updateFlightStatus: (flightId, status) =>
        set((state) => ({
          flights: state.flights.map((flight) =>
            flight.id === flightId ? { ...flight, status } : flight
          ),
        })),
      addAlert: (alert) =>
        set((state) => ({
          alerts: [
            {
              ...alert,
              id: Date.now().toString(),
              timestamp: new Date(),
            },
            ...state.alerts,
          ],
        })),
      acknowledgeAlert: (alertId) =>
        set((state) => ({
          alerts: state.alerts.filter((alert) => alert.id !== alertId),
        })),
    }),
    {
      name: 'layout-store',
    }
  )
);
