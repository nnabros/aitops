'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { useDataLensesStore, DataSource } from '@/stores/useDataLensesStore';

interface SourceBadgeProps {
  source: DataSource;
  variant?: 'default' | 'secondary' | 'outline';
  size?: 'sm' | 'default';
}

const sourceColors: Record<DataSource, string> = {
  CrewSys: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800',
  MRO: 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/20 dark:text-purple-300 dark:border-purple-800',
  FlightOps: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800',
  Weather: 'bg-cyan-100 text-cyan-800 border-cyan-200 dark:bg-cyan-900/20 dark:text-cyan-300 dark:border-cyan-800',
  AODB: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-800',
};

const sourceIcons: Record<DataSource, string> = {
  CrewSys: '👥',
  MRO: '🔧',
  FlightOps: '✈️',
  Weather: '🌤️',
  AODB: '📊',
};

export function SourceBadge({ source, variant = 'default', size = 'default' }: SourceBadgeProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const { sources } = useDataLensesStore();
  const isActive = sources[source];

  const baseClasses = size === 'sm' ? 'text-xs px-1.5 py-0.5' : 'text-xs px-2 py-1';
  const colorClasses = sourceColors[source];
  const opacityClasses = isActive ? 'opacity-100' : 'opacity-50';

  return (
    <div className="relative inline-block">
      <Badge
        variant={variant}
        className={`${baseClasses} ${colorClasses} ${opacityClasses} border transition-all duration-200 hover:scale-105 cursor-help`}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        <span className="mr-1">{sourceIcons[source]}</span>
        {source}
      </Badge>
      
      {/* Lineage Tooltip */}
      {showTooltip && (
        <div className="absolute z-50 bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg whitespace-nowrap">
          <div className="flex items-center gap-2">
            <span className="text-gray-300">{sourceIcons[source]}</span>
            <span className="font-medium">{source}</span>
            <span className="text-gray-400">→</span>
            <span className="text-blue-300">Stratosphere Normalize</span>
            <span className="text-gray-400">→</span>
            <span className="text-green-300">Cockpit Card</span>
          </div>
          {/* Tooltip arrow */}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
        </div>
      )}
    </div>
  );
}
