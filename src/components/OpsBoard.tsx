'use client';

import { useOpsStore } from '@/stores/useOpsStore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SourceBadge } from '@/components/SourceBadge';
import { PlaceholderField } from '@/components/PlaceholderField';
import { ClientOnly } from '@/components/ClientOnly';
import { ExplainerCard } from '@/components/ExplainerCard';
import { clsx } from 'clsx';

export function OpsBoard() {
  const flights = useOpsStore((state) => state.flights);
  const disruptions = useOpsStore((state) => state.disruptions);
  const resetToSeed = useOpsStore((state) => state.resetToSeed);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ON_TIME':
        return 'border-green-200 bg-gradient-to-r from-green-50 to-emerald-50 text-green-800 shadow-sm hover:shadow-md transition-all duration-200';
      case 'DELAYED':
        return 'border-amber-200 bg-gradient-to-r from-amber-50 to-yellow-50 text-amber-800 shadow-sm hover:shadow-md transition-all duration-200';
      case 'CNL':
        return 'border-red-200 bg-gradient-to-r from-red-50 to-rose-50 text-red-800 shadow-sm hover:shadow-md transition-all duration-200';
      case 'DIVERTED':
        return 'border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-800 shadow-sm hover:shadow-md transition-all duration-200';
      default:
        return 'border-gray-200 bg-gradient-to-r from-gray-50 to-slate-50 text-gray-800 shadow-sm hover:shadow-md transition-all duration-200';
    }
  };

  const getAlertSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'border-red-200 bg-gradient-to-r from-red-50 to-rose-50 text-red-800 shadow-sm hover:shadow-md transition-all duration-200';
      case 'high':
        return 'border-amber-200 bg-gradient-to-r from-amber-50 to-yellow-50 text-amber-800 shadow-sm hover:shadow-md transition-all duration-200';
      case 'medium':
        return 'border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-800 shadow-sm hover:shadow-md transition-all duration-200';
      case 'low':
        return 'border-gray-200 bg-gradient-to-r from-gray-50 to-slate-50 text-gray-800 shadow-sm hover:shadow-md transition-all duration-200';
      default:
        return 'border-gray-200 bg-gradient-to-r from-gray-50 to-slate-50 text-gray-800 shadow-sm hover:shadow-md transition-all duration-200';
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'crew':
        return '👥';
      case 'weather':
        return '🌤️';
      case 'technical':
        return '🔧';
      case 'passenger':
        return '👤';
      default:
        return '⚠️';
    }
  };

  return (
    <div className="h-full bg-gradient-to-br from-gray-50/50 to-white dark:from-gray-900/50 dark:to-gray-950 p-6 overflow-y-auto">
      <div className="space-y-8">
        {/* Modern Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Unified Operations Dashboard
              </h1>
              <ExplainerCard position="inline" />
            </div>
            <p className="text-sm text-muted-foreground mt-2 flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              Integrated view via Stratosphere data layer • Simulation • Dummy Data
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Last Updated</div>
              <ClientOnly fallback="Loading...">
                <div className="text-xs text-muted-foreground font-mono">
                  {new Date().toLocaleTimeString()}
                </div>
              </ClientOnly>
            </div>
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-bold">OP</span>
            </div>
          </div>
        </div>

        {/* Active Disruptions */}
        {disruptions.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">Active Disruptions</h2>
              <Badge variant="outline" className="bg-red-50 border-red-200 text-red-700">
                {disruptions.length} Active
              </Badge>
            </div>
            <div className="grid gap-4">
              {disruptions.map((disruption) => (
                <div
                  key={disruption.id}
                  className={clsx(
                    'p-4 rounded-xl border-2 flex items-center justify-between backdrop-blur-sm',
                    getAlertSeverityColor(disruption.kind === 'WX' ? 'medium' : disruption.kind === 'CREW_SICK' ? 'high' : 'low')
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/80 rounded-full flex items-center justify-center text-xl shadow-sm">
                      {getAlertIcon(disruption.kind)}
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-semibold text-sm">{disruption.note}</span>
                        <Badge 
                          variant="outline" 
                          className="text-xs rounded-full border-current"
                        >
                          {disruption.kind}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground font-mono">
                        Flight: {disruption.flightId}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex flex-wrap gap-1 justify-end">
                      {disruption.integrationSources ? (
                        disruption.integrationSources.map((source) => (
                          <SourceBadge key={source} source={source} size="sm" />
                        ))
                      ) : (
                        <>
                          <SourceBadge source="FlightOps" size="sm" />
                          {disruption.kind === 'WX' && <SourceBadge source="Weather" size="sm" />}
                          {disruption.kind === 'CREW_SICK' && <SourceBadge source="CrewSys" size="sm" />}
                          {(disruption.kind === 'MX' || disruption.kind === 'REA') && <SourceBadge source="MRO" size="sm" />}
                          {disruption.kind === 'CUSTOMER_API' && <SourceBadge source="CustomerAPI" size="sm" />}
                        </>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-xs h-8 px-3 rounded-full hover:bg-white/80 transition-all duration-200"
                    >
                      ✓ Resolve
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Flight Grid */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">Flight Status</h2>
            <Badge variant="outline" className="bg-blue-50 border-blue-200 text-blue-700">
              {flights.length} Flights
            </Badge>
          </div>
          <div className="grid gap-4">
            {flights.map((flight) => (
              <div
                key={flight.id}
                className={clsx(
                  'p-5 rounded-xl border-2 grid grid-cols-6 gap-6 items-center backdrop-blur-sm',
                  getStatusColor(flight.status)
                )}
              >
                <div className="col-span-1">
                  <div className="font-mono text-lg font-bold">
                    <PlaceholderField source="AODB">
                      {flight.tail}
                    </PlaceholderField>
                  </div>
                  <div className="text-xs text-muted-foreground font-medium">Aircraft</div>
                </div>
                
                <div className="col-span-2">
                  <div className="font-semibold text-base">
                    <PlaceholderField source="FlightOps">
                      {flight.route}
                    </PlaceholderField>
                  </div>
                  <div className="text-xs text-muted-foreground font-medium">Route</div>
                </div>
                
                <div className="col-span-1">
                  <div className="font-mono text-base font-semibold">
                    <PlaceholderField source="FlightOps">
                      {new Date(flight.etd).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </PlaceholderField>
                  </div>
                  <div className="text-xs text-muted-foreground font-medium">ETD</div>
                </div>
                
                <div className="col-span-1">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-white/80 rounded-full flex items-center justify-center">
                      <span className="text-xs font-bold">👥</span>
                    </div>
                    <div>
                      <div className="text-sm font-semibold">
                        <PlaceholderField source="CrewSys">
                          {flight.assignedCrewIds.length}
                        </PlaceholderField>
                      </div>
                      <div className="text-xs text-muted-foreground">Crew</div>
                    </div>
                  </div>
                </div>
                
                <div className="col-span-1 flex flex-col items-end gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-current"></div>
                    <Badge 
                      variant="outline" 
                      className="text-xs rounded-full border-current font-medium"
                    >
                      {flight.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-1 justify-end">
                    <SourceBadge source="FlightOps" size="sm" />
                    <SourceBadge source="AODB" size="sm" />
                    <SourceBadge source="CrewSys" size="sm" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Modern Quick Actions */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <Button 
              variant="outline" 
              size="sm" 
              className="text-xs h-10 rounded-full border-blue-200 hover:border-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-all duration-200" 
              onClick={resetToSeed}
            >
              🔄 Reset Data
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="text-xs h-10 rounded-full border-green-200 hover:border-green-300 hover:bg-green-50 dark:hover:bg-green-950/20 transition-all duration-200"
            >
              👥 Crew Assignments
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="text-xs h-10 rounded-full border-cyan-200 hover:border-cyan-300 hover:bg-cyan-50 dark:hover:bg-cyan-950/20 transition-all duration-200"
            >
              🌤️ Weather Radar
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="text-xs h-10 rounded-full border-orange-200 hover:border-orange-300 hover:bg-orange-50 dark:hover:bg-orange-950/20 transition-all duration-200"
            >
              ⚠️ At-Risk Flights
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="text-xs h-10 rounded-full border-purple-200 hover:border-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/20 transition-all duration-200"
            >
              📋 Crew Legality
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}