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
  CrewSys: 'bg-blue-500/30 text-blue-100 border-blue-400/50',
  MRO: 'bg-purple-500/30 text-purple-100 border-purple-400/50',
  FlightOps: 'bg-green-500/30 text-green-100 border-green-400/50',
  Weather: 'bg-cyan-500/30 text-cyan-100 border-cyan-400/50',
  AODB: 'bg-orange-500/30 text-orange-100 border-orange-400/50',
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
