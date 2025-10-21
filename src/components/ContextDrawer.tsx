'use client';

import { useState, useRef, useEffect } from 'react';
import { useOpsStore } from '@/stores/useOpsStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SourceBadge } from '@/components/SourceBadge';
import { X, GripVertical } from 'lucide-react';
import { clsx } from 'clsx';

export function ContextDrawer() {
  const drawerOpen = useOpsStore((state) => state.drawerOpen);
  const drawerVisible = useOpsStore((state) => state.drawerVisible);
  const drawerWidth = useOpsStore((state) => state.drawerWidth);
  const drawerPayload = useOpsStore((state) => state.drawerPayload);
  const closeDrawer = useOpsStore((state) => state.closeDrawer);
  const hideDrawer = useOpsStore((state) => state.hideDrawer);
  const setDrawerWidth = useOpsStore((state) => state.setDrawerWidth);
  
  const [isResizing, setIsResizing] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const newWidth = window.innerWidth - e.clientX;
      setDrawerWidth(newWidth);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing, setDrawerWidth]);

  // Early return after all hooks
  if (!drawerPayload || !drawerVisible) return null;

  // TypeScript assertion: we know drawerPayload is not null after the check above
  const payload = drawerPayload;

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'impact':
        return '📊';
      case 'details':
        return '📋';
      case 'crew':
        return '👥';
      case 'weather':
        return '🌤️';
      case 'plan':
        return '📝';
      default:
        return 'ℹ️';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'impact':
        return 'border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50';
      case 'details':
        return 'border-gray-200 bg-gradient-to-br from-gray-50 to-slate-50';
      case 'crew':
        return 'border-green-200 bg-gradient-to-br from-green-50 to-emerald-50';
      case 'weather':
        return 'border-amber-200 bg-gradient-to-br from-amber-50 to-yellow-50';
      case 'plan':
        return 'border-purple-200 bg-gradient-to-br from-purple-50 to-violet-50';
      default:
        return 'border-gray-200 bg-gradient-to-br from-gray-50 to-slate-50';
    }
  };

  const getTypeAccent = (type: string) => {
    switch (type) {
      case 'impact':
        return 'from-blue-500 to-indigo-600';
      case 'details':
        return 'from-gray-500 to-slate-600';
      case 'crew':
        return 'from-green-500 to-emerald-600';
      case 'weather':
        return 'from-amber-500 to-yellow-600';
      case 'plan':
        return 'from-purple-500 to-violet-600';
      default:
        return 'from-gray-500 to-slate-600';
    }
  };

  return (
    <div
        ref={drawerRef}
        className={clsx(
          'fixed top-12 right-0 h-[calc(100vh-3rem)] bg-gradient-to-br from-white to-gray-50/50 dark:from-gray-900 dark:to-gray-950/50 border-l border-gray-200 dark:border-gray-700 shadow-2xl backdrop-blur-xl transition-all duration-300 ease-in-out z-50',
          drawerOpen ? 'translate-x-0' : 'translate-x-full'
        )}
        style={{ width: drawerWidth }}
    >
      {/* Resize Handle */}
      <div
        className="absolute left-0 top-0 w-1 h-full bg-transparent hover:bg-blue-400 cursor-col-resize transition-colors duration-200"
        onMouseDown={(e) => {
          e.preventDefault();
          setIsResizing(true);
        }}
      >
        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-3 h-8 bg-blue-400 rounded-r opacity-0 hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
          <GripVertical className="h-4 w-4 text-white" />
        </div>
      </div>
      <div className="h-full flex flex-col">
        {/* Modern Header */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-white/80 to-gray-50/80 dark:from-gray-900/80 dark:to-gray-950/80 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className={clsx(
                'w-10 h-10 bg-gradient-to-br rounded-full flex items-center justify-center text-lg shadow-sm',
                getTypeAccent(payload.type)
              )}>
                <span className="text-white">{getTypeIcon(payload.type)}</span>
              </div>
              <div>
                <h3 className="font-bold text-base text-gray-800 dark:text-gray-200">{payload.title}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <Badge 
                    variant="outline" 
                    className="text-xs rounded-full border-current"
                  >
                    {payload.type.toUpperCase()}
                  </Badge>
                  <div className="flex gap-1">
                    <SourceBadge source="FlightOps" size="sm" />
                    <SourceBadge source="AODB" size="sm" />
                    <SourceBadge source="CrewSys" size="sm" />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={hideDrawer}
                className="h-8 w-8 p-0 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200"
                title="Hide drawer"
              >
                <X className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={closeDrawer}
                className="h-8 w-8 p-0 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200"
                title="Close content"
              >
                ×
              </Button>
            </div>
          </div>
        </div>

        {/* Modern Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className={clsx('p-5 rounded-xl border shadow-sm', getTypeColor(payload.type))}>
            <div className="prose prose-sm max-w-none">
              <div className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700 dark:text-gray-300 font-medium">
                {payload.content}
              </div>
            </div>
          </div>

          {/* Enhanced Plan Comparison */}
          {payload.type === 'impact' && (
            <div className="mt-6 space-y-4">
              <h4 className="font-bold text-sm text-gray-800 dark:text-gray-200 flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                Plan Comparison
              </h4>
              <div className="space-y-3">
                <div className="p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-sm text-green-800 dark:text-green-200">Plan A: Crew Replacement</span>
                    <Badge variant="outline" className="text-green-600 border-green-300 rounded-full">Recommended</Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="text-center">
                      <div className="font-medium">Legality</div>
                      <div className="text-green-600">✅</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium">Delay</div>
                      <div className="text-amber-600">+45m</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium">Ripple</div>
                      <div className="text-blue-600">2 flights</div>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-sm text-amber-800 dark:text-amber-200">Plan B: Schedule Adjustment</span>
                    <Badge variant="outline" className="text-amber-600 border-amber-300 rounded-full">Alternative</Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="text-center">
                      <div className="font-medium">Legality</div>
                      <div className="text-green-600">✅</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium">Delay</div>
                      <div className="text-red-600">+2h</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium">Ripple</div>
                      <div className="text-red-600">5 flights</div>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-sm text-red-800 dark:text-red-200">Plan C: Aircraft Swap</span>
                    <Badge variant="outline" className="text-red-600 border-red-300 rounded-full">Complex</Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="text-center">
                      <div className="font-medium">Legality</div>
                      <div className="text-green-600">✅</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium">Delay</div>
                      <div className="text-red-600">+1.5h</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium">Maint Risk</div>
                      <div className="text-red-600">⚠️</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {payload.type === 'crew' && (
            <div className="mt-6 space-y-4">
              <h4 className="font-bold text-sm text-gray-800 dark:text-gray-200 flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                Crew Assignment Details
              </h4>
              <div className="space-y-4">
                {/* Captain */}
                <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-950/30 dark:to-blue-900/30 border border-blue-200 dark:border-blue-700 rounded-lg shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                        JS
                      </div>
                      <div>
                        <button className="text-blue-800 dark:text-blue-200 font-semibold text-sm hover:text-blue-900 dark:hover:text-blue-100 transition-colors">
                          Captain John Smith
                        </button>
                        <div className="text-xs text-blue-600 dark:text-blue-400">Senior Captain • 15 years</div>
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 border-green-300">Ready</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="font-medium text-gray-600 dark:text-gray-400">Sat Hours:</span>
                      <span className="ml-1 text-gray-800 dark:text-gray-200">7.2/14hrs</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600 dark:text-gray-400">Block Hours:</span>
                      <span className="ml-1 text-gray-800 dark:text-gray-200">45.2hrs</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600 dark:text-gray-400">Qualification:</span>
                      <span className="ml-1 text-gray-800 dark:text-gray-200">B737, B787</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600 dark:text-gray-400">Base:</span>
                      <span className="ml-1 text-gray-800 dark:text-gray-200">YVR</span>
                    </div>
                  </div>
                </div>

                {/* First Officer */}
                <div className="p-4 bg-gradient-to-r from-amber-50 to-amber-100 dark:from-amber-950/30 dark:to-amber-900/30 border border-amber-200 dark:border-amber-700 rounded-lg shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-amber-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                        JD
                      </div>
                      <div>
                        <button className="text-amber-800 dark:text-amber-200 font-semibold text-sm hover:text-amber-900 dark:hover:text-amber-100 transition-colors">
                          First Officer Jane Doe
                        </button>
                        <div className="text-xs text-amber-600 dark:text-amber-400">FO • 3 years</div>
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300 border-amber-300">Delayed</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="font-medium text-gray-600 dark:text-gray-400">Sat Hours:</span>
                      <span className="ml-1 text-gray-800 dark:text-gray-200">3.1/14hrs</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600 dark:text-gray-400">Block Hours:</span>
                      <span className="ml-1 text-gray-800 dark:text-gray-200">28.5hrs</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600 dark:text-gray-400">Qualification:</span>
                      <span className="ml-1 text-gray-800 dark:text-gray-200">B737</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600 dark:text-gray-400">Base:</span>
                      <span className="ml-1 text-gray-800 dark:text-gray-200">YVR</span>
                    </div>
                  </div>
                </div>

                {/* Flight Attendant Lead */}
                <div className="p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-950/30 dark:to-gray-900/30 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                        LW
                      </div>
                      <div>
                        <button className="text-gray-800 dark:text-gray-200 font-semibold text-sm hover:text-gray-900 dark:hover:text-gray-100 transition-colors">
                          FA Lead Lisa Wong
                        </button>
                        <div className="text-xs text-gray-600 dark:text-gray-400">Senior FA • 8 years</div>
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 border-green-300">Ready</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="font-medium text-gray-600 dark:text-gray-400">Sat Hours:</span>
                      <span className="ml-1 text-gray-800 dark:text-gray-200">5.8/14hrs</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600 dark:text-gray-400">Block Hours:</span>
                      <span className="ml-1 text-gray-800 dark:text-gray-200">32.1hrs</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600 dark:text-gray-400">Languages:</span>
                      <span className="ml-1 text-gray-800 dark:text-gray-200">EN, CN</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600 dark:text-gray-400">Base:</span>
                      <span className="ml-1 text-gray-800 dark:text-gray-200">YVR</span>
                    </div>
                  </div>
                </div>

                {/* Additional Crew Members */}
                <div className="space-y-2">
                  <h5 className="font-semibold text-xs text-gray-600 dark:text-gray-400 uppercase tracking-wide">Additional Crew</h5>
                  <div className="grid grid-cols-2 gap-2">
                    <button className="p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                      <div className="font-medium text-gray-800 dark:text-gray-200">FA: David Kim</div>
                      <div className="text-gray-500">
                        <span className="text-green-600">✓</span> Available
                      </div>
                    </button>
                    <button className="p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                      <div className="font-medium text-gray-800 dark:text-gray-200">FA: Maria Rodriguez</div>
                      <div className="text-gray-500">
                        <span className="text-green-600">✓</span> Available
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {payload.type === 'weather' && (
            <div className="mt-6 space-y-4">
              <h4 className="font-bold text-sm text-gray-800 dark:text-gray-200 flex items-center gap-2">
                <span className="w-2 h-2 bg-amber-500 rounded-full"></span>
                Weather Conditions
              </h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg shadow-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">☀️</span>
                    <span className="text-sm font-medium">Current: Clear</span>
                  </div>
                  <Badge variant="outline" className="text-blue-600 border-blue-300 rounded-full">Good</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg shadow-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">⛈️</span>
                    <span className="text-sm font-medium">Forecast: Thunderstorms</span>
                  </div>
                  <Badge variant="outline" className="text-amber-600 border-amber-300 rounded-full">Watch</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-white/60 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">👁️</span>
                    <span className="text-sm font-medium">Visibility: 10+ miles</span>
                  </div>
                  <Badge variant="outline" className="rounded-full">Normal</Badge>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modern Footer Actions */}
        <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-gradient-to-r from-white/80 to-gray-50/80 dark:from-gray-900/80 dark:to-gray-950/80 backdrop-blur-sm">
          <div className="flex gap-3">
            <Button 
              size="sm" 
              className="flex-1 text-xs h-9 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 hover:scale-105"
            >
              🚀 Take Action
            </Button>
            <Button 
              size="sm" 
              variant="outline" 
              className="flex-1 text-xs h-9 rounded-full border-gray-200 hover:border-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-200"
            >
              📄 Export Report
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}