'use client';

import { useLayoutStore } from '@/stores/useLayoutStore';
import { TopBar } from './TopBar';
import { ChatPane } from './ChatPane';
import { OpsBoard } from './OpsBoard';
import { ContextDrawer } from './ContextDrawer';

export function ThreePaneLayout() {
  const theme = useLayoutStore((state) => state.theme);

  return (
    <div className={`h-screen flex flex-col relative z-10 ${theme === 'dark' ? 'dark' : ''}`}>
      <TopBar />
      
      <div className="flex-1 flex overflow-hidden h-[calc(100vh-5rem)] gap-4 p-4">
        {/* Left Pane - Chat (28-34% width) */}
        <div className="w-[32%] min-w-[320px] max-w-[400px] h-full overflow-hidden">
          <div className="glass-panel-strong rounded-2xl h-full">
            <ChatPane />
          </div>
        </div>
        
        {/* Center Pane - Ops Board (flex-fill) */}
        <div className="flex-1 min-w-0 overflow-hidden">
          <div className="glass-panel-strong rounded-2xl h-full">
            <OpsBoard />
          </div>
        </div>
        
        {/* Right Pane - Context Drawer (slides in) */}
        <ContextDrawer />
      </div>
      
      {/* Footer Disclaimer */}
      <div className="glass-panel-subtle border-t border-white/20 flex items-center justify-center px-4 py-2">
        <p className="text-xs text-stratosphere-secondary text-center">
          <strong className="text-stratosphere-primary">DISCLAIMER:</strong> This is a Stratosphere integration demonstration using simulated data. 
          No real operational systems are connected. All data is dummy data for presales purposes only.
        </p>
      </div>
    </div>
  );
}
