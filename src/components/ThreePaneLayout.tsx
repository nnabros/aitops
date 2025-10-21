'use client';

import { useLayoutStore } from '@/stores/useLayoutStore';
import { TopBar } from './TopBar';
import { ChatPane } from './ChatPane';
import { OpsBoard } from './OpsBoard';
import { ContextDrawer } from './ContextDrawer';
import { ExplainerCard } from './ExplainerCard';

export function ThreePaneLayout() {
  const theme = useLayoutStore((state) => state.theme);

  return (
    <div className={`h-screen flex flex-col ${theme === 'dark' ? 'dark' : ''}`}>
      <TopBar />
      
      <div className="flex-1 flex overflow-hidden h-[calc(100vh-5rem)]">
        {/* Left Pane - Chat (28-34% width) */}
        <div className="w-[32%] min-w-[320px] max-w-[400px] h-full overflow-hidden">
          <ChatPane />
        </div>
        
        {/* Center Pane - Ops Board (flex-fill) */}
        <div className="flex-1 min-w-0 overflow-hidden">
          <OpsBoard />
        </div>
        
        {/* Right Pane - Context Drawer (slides in) */}
        <ContextDrawer />
      </div>
      
      {/* Footer Disclaimer */}
      <div className="h-8 bg-muted/50 border-t border-border flex items-center justify-center px-4">
        <p className="text-xs text-muted-foreground text-center">
          <strong>DISCLAIMER:</strong> This is a Stratosphere integration demonstration using simulated data. 
          No real operational systems are connected. All data is dummy data for presales purposes only.
        </p>
      </div>
      
      {/* Explainer Card */}
      <ExplainerCard />
    </div>
  );
}
