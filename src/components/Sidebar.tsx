'use client';

import { useAppStore } from '@/stores/useAppStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { clsx } from 'clsx';

const navigationItems = [
  {
    id: 'overview' as const,
    label: 'Overview',
    icon: '📊',
    description: 'System overview and key metrics',
  },
  {
    id: 'alerts' as const,
    label: 'Alerts',
    icon: '🚨',
    description: 'Manage system alerts and notifications',
  },
  {
    id: 'metrics' as const,
    label: 'Metrics',
    icon: '📈',
    description: 'Detailed performance metrics and charts',
  },
  {
    id: 'chat' as const,
    label: 'Assistant',
    icon: '💬',
    description: 'AI-powered operations assistant',
  },
];

export function Sidebar() {
  const { activeView, setActiveView, sidebarOpen, alerts, systemMetrics } = useAppStore();

  const unacknowledgedAlerts = alerts.filter(alert => !alert.acknowledged).length;

  return (
    <div
      className={clsx(
        'bg-card border-r transition-all duration-300 ease-in-out',
        sidebarOpen ? 'w-64' : 'w-16'
      )}
    >
      <div className="p-4">
        {/* Logo/Title */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold">
            DOO
          </div>
          {sidebarOpen && (
            <div>
              <h1 className="font-bold text-lg">Day-of-Ops</h1>
              <p className="text-xs text-muted-foreground">Cockpit</p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="space-y-2">
          {navigationItems.map((item) => {
            const isActive = activeView === item.id;
            const showBadge = item.id === 'alerts' && unacknowledgedAlerts > 0;

            return (
              <Button
                key={item.id}
                variant={isActive ? 'default' : 'ghost'}
                className={clsx(
                  'w-full justify-start gap-3 h-auto p-3',
                  sidebarOpen ? 'px-3' : 'px-2'
                )}
                onClick={() => setActiveView(item.id)}
              >
                <span className="text-lg">{item.icon}</span>
                {sidebarOpen && (
                  <div className="flex-1 text-left">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{item.label}</span>
                      {showBadge && (
                        <Badge variant="destructive" className="text-xs">
                          {unacknowledgedAlerts}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {item.description}
                    </p>
                  </div>
                )}
              </Button>
            );
          })}
        </nav>

        {/* System Status */}
        {sidebarOpen && (
          <div className="mt-8 p-3 bg-muted rounded-lg">
            <h3 className="font-medium text-sm mb-2">System Status</h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span>CPU:</span>
                <span className={clsx(
                  'font-medium',
                  systemMetrics.cpu > 80 ? 'text-red-500' : systemMetrics.cpu > 60 ? 'text-yellow-500' : 'text-green-500'
                )}>
                  {systemMetrics.cpu}%
                </span>
              </div>
              <div className="flex justify-between">
                <span>Memory:</span>
                <span className={clsx(
                  'font-medium',
                  systemMetrics.memory > 80 ? 'text-red-500' : systemMetrics.memory > 60 ? 'text-yellow-500' : 'text-green-500'
                )}>
                  {systemMetrics.memory}%
                </span>
              </div>
              <div className="flex justify-between">
                <span>Alerts:</span>
                <span className={clsx(
                  'font-medium',
                  unacknowledgedAlerts > 0 ? 'text-red-500' : 'text-green-500'
                )}>
                  {unacknowledgedAlerts}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

