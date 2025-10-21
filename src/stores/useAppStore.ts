import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export interface Alert {
  id: string;
  type: 'info' | 'warning' | 'error' | 'success';
  message: string;
  timestamp: Date;
  acknowledged: boolean;
}

export interface SystemMetrics {
  cpu: number;
  memory: number;
  disk: number;
  network: number;
}

export interface AppState {
  // System state
  isConnected: boolean;
  systemMetrics: SystemMetrics;
  alerts: Alert[];
  
  // UI state
  activeView: 'overview' | 'alerts' | 'metrics' | 'chat';
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  
  // Chat state
  chatMessages: Array<{
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
  }>;
  
  // Actions
  setActiveView: (view: AppState['activeView']) => void;
  toggleSidebar: () => void;
  setTheme: (theme: AppState['theme']) => void;
  addAlert: (alert: Omit<Alert, 'id' | 'timestamp'>) => void;
  acknowledgeAlert: (id: string) => void;
  updateSystemMetrics: (metrics: Partial<SystemMetrics>) => void;
  addChatMessage: (message: Omit<AppState['chatMessages'][0], 'id' | 'timestamp'>) => void;
  setConnectionStatus: (connected: boolean) => void;
}

export const useAppStore = create<AppState>()(
  devtools(
    (set) => ({
      // Initial state
      isConnected: true,
      systemMetrics: {
        cpu: 45,
        memory: 67,
        disk: 23,
        network: 89,
      },
      alerts: [
        {
          id: '1',
          type: 'warning',
          message: 'High CPU usage detected on server-03',
          timestamp: new Date(Date.now() - 300000),
          acknowledged: false,
        },
        {
          id: '2',
          type: 'info',
          message: 'Backup completed successfully',
          timestamp: new Date(Date.now() - 600000),
          acknowledged: true,
        },
      ],
      activeView: 'overview',
      sidebarOpen: true,
      theme: 'light',
      chatMessages: [
        {
          id: '1',
          role: 'assistant',
          content: 'Hello! I\'m your day-of-ops assistant. I can help you monitor systems, manage alerts, and provide insights. What would you like to know?',
          timestamp: new Date(Date.now() - 120000),
        },
      ],

      // Actions
      setActiveView: (view) => set({ activeView: view }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setTheme: (theme) => set({ theme }),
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
      acknowledgeAlert: (id) =>
        set((state) => ({
          alerts: state.alerts.map((alert) =>
            alert.id === id ? { ...alert, acknowledged: true } : alert
          ),
        })),
      updateSystemMetrics: (metrics) =>
        set((state) => ({
          systemMetrics: { ...state.systemMetrics, ...metrics },
        })),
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
      setConnectionStatus: (connected) => set({ isConnected: connected }),
    }),
    {
      name: 'doo-cockpit-store',
    }
  )
);
