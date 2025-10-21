'use client';

import { useLayoutStore } from '@/stores/useLayoutStore';
import { useOpsStore } from '@/stores/useOpsStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ClientOnly } from '@/components/ClientOnly';
import { DataLensesToggle } from '@/components/DataLensesToggle';
import { PanelRight } from 'lucide-react';
import { useState, useEffect } from 'react';

export function TopBar() {
  const theme = useLayoutStore((state) => state.theme);
  const toggleTheme = useLayoutStore((state) => state.toggleTheme);
  const drawerVisible = useOpsStore((state) => state.drawerVisible);
  const showDrawer = useOpsStore((state) => state.showDrawer);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  useEffect(() => {
    setCurrentTime(new Date());
    
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, []);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  };


  return (
    <div className="h-12 bg-background border-b border-border flex items-center justify-between px-4">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-primary rounded flex items-center justify-center text-primary-foreground text-xs font-bold">
            S
          </div>
          <span className="font-semibold text-sm">Stratosphere DoO Integration Demo</span>
        </div>
        <Badge variant="outline" className="text-xs">
          Simulation • Dummy Data • No Operational Use
        </Badge>
      </div>

      <div className="flex items-center gap-4">
        <DataLensesToggle />
        {!drawerVisible && (
          <Button
            variant="ghost"
            size="sm"
            onClick={showDrawer}
            className="h-8 w-8 p-0"
            title="Show context drawer"
          >
            <PanelRight className="h-4 w-4" />
          </Button>
        )}
        <ClientOnly fallback={<div className="text-sm text-muted-foreground">Loading...</div>}>
          <div className="text-sm text-muted-foreground">
            {currentTime ? `${formatDate(currentTime)} • ${formatTime(currentTime)}` : 'Loading...'}
          </div>
        </ClientOnly>
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleTheme}
          className="h-8 w-8 p-0"
        >
          {theme === 'light' ? '🌙' : '☀️'}
        </Button>
      </div>
    </div>
  );
}
