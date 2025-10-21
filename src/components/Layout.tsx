'use client';

import { useAppStore } from '@/stores/useAppStore';
import { Sidebar } from './Sidebar';
import { ConversationInterface } from './ConversationInterface';
import { MetricsDashboard } from './MetricsDashboard';
import { AlertsPanel } from './AlertsPanel';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function Layout() {
  const { activeView, toggleSidebar, isConnected } = useAppStore();

  const renderMainContent = () => {
    switch (activeView) {
      case 'overview':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold">System Overview</h1>
                <p className="text-muted-foreground">
                  Real-time monitoring and system health dashboard
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={isConnected ? 'default' : 'destructive'}>
                  {isConnected ? 'Connected' : 'Disconnected'}
                </Badge>
                <Button variant="outline" size="sm">
                  Refresh
                </Button>
              </div>
            </div>
            <MetricsDashboard />
          </div>
        );
      case 'alerts':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold">Alert Management</h1>
              <p className="text-muted-foreground">
                Monitor and manage system alerts and notifications
              </p>
            </div>
            <AlertsPanel />
          </div>
        );
      case 'metrics':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold">Performance Metrics</h1>
              <p className="text-muted-foreground">
                Detailed system performance analysis and trending
              </p>
            </div>
            <MetricsDashboard />
          </div>
        );
      case 'chat':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold">Operations Assistant</h1>
              <p className="text-muted-foreground">
                AI-powered assistant for day-of-operations tasks
              </p>
            </div>
            <ConversationInterface />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="border-b bg-card px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleSidebar}
                className="md:hidden"
              >
                ☰
              </Button>
              <div className="hidden md:block">
                <h2 className="text-lg font-semibold capitalize">
                  {activeView === 'overview' ? 'System Overview' : activeView}
                </h2>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-muted-foreground">
                Last updated: {new Date().toLocaleTimeString()}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-7xl mx-auto">
            {renderMainContent()}
          </div>
        </main>
      </div>
    </div>
  );
}
