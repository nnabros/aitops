'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useDataLensesStore, DataSource } from '@/stores/useDataLensesStore';
import { Settings, Eye, EyeOff } from 'lucide-react';

export function DataLensesToggle() {
  const [isOpen, setIsOpen] = useState(false);
  const { sources, toggleSource, resetSources } = useDataLensesStore();

  const sourceLabels: Record<DataSource, string> = {
    CrewSys: 'Crew Systems',
    MRO: 'Maintenance',
    FlightOps: 'Flight Ops',
    Weather: 'Weather',
    AODB: 'Airport Ops',
  };

  const activeCount = Object.values(sources).filter(Boolean).length;
  const totalCount = Object.keys(sources).length;

  return (
    <div className="relative">
      {/* Toggle Button */}
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="h-8 px-3 bg-white/80 hover:bg-white border-gray-200 shadow-sm"
      >
        <Settings className="h-4 w-4 mr-2" />
        <span className="text-xs font-medium">Data Lenses</span>
        <Badge variant="secondary" className="ml-2 h-5 px-1.5 text-xs">
          {activeCount}/{totalCount}
        </Badge>
      </Button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-64 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50">
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                Data Sources
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={resetSources}
                className="h-6 px-2 text-xs"
              >
                Reset All
              </Button>
            </div>
            
            <div className="space-y-2">
              {Object.entries(sources).map(([source, isActive]) => (
                <div
                  key={source}
                  className="flex items-center justify-between p-2 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                  onClick={() => toggleSource(source as DataSource)}
                >
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 flex items-center justify-center">
                      {isActive ? (
                        <Eye className="h-3 w-3 text-green-600" />
                      ) : (
                        <EyeOff className="h-3 w-3 text-gray-400" />
                      )}
                    </div>
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      {sourceLabels[source as DataSource]}
                    </span>
                  </div>
                  <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-green-500' : 'bg-gray-300'}`} />
                </div>
              ))}
            </div>
            
            <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Toggle sources to see how data fusion works. Turned-off sources show placeholder data.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}

