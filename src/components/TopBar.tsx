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
    <div className="glass-panel-subtle border-b border-white/20 flex items-center justify-between px-6 py-3 relative z-20">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-stratosphere-accent rounded-lg flex items-center justify-center text-white text-sm font-bold shadow-lg">
            S
          </div>
          <span className="font-semibold text-lg text-stratosphere-primary">Stratosphere DoO Integration Demo</span>
        </div>
        <Badge variant="outline" className="text-xs bg-white/20 border-white/30 text-white">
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
            className="h-8 w-8 p-0 btn-stratosphere"
            title="Show context drawer"
          >
            <PanelRight className="h-4 w-4" />
          </Button>
        )}
        <ClientOnly fallback={<div className="text-sm text-stratosphere-secondary">Loading...</div>}>
          <div className="text-sm text-stratosphere-secondary font-mono">
            {currentTime ? `${formatDate(currentTime)} • ${formatTime(currentTime)}` : 'Loading...'}
          </div>
        </ClientOnly>
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleTheme}
          className="h-8 w-8 p-0 btn-stratosphere"
        >
          {theme === 'light' ? '🌙' : '☀️'}
        </Button>
      </div>
    </div>
  );
}
