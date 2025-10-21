'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useOpsStore } from '@/stores/useOpsStore';
import { intentHandler } from '@/lib/intent';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { IntegrationTranscriptPanel } from '@/components/IntegrationTranscript';
import { clsx } from 'clsx';
import { debounce } from '@/lib/utils';

export function ChatPane() {
  const conversation = useOpsStore((state) => state.conversation);
  const [currentInput, setCurrentInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const debouncedIntentHandler = useCallback(
    debounce((input: string) => {
      intentHandler.handleUserText(input);
    }, 300),
    []
  );

  useEffect(() => {
    scrollToBottom();
  }, [conversation]);

  // Cleanup debounced function on unmount
  useEffect(() => {
    return () => {
      // Cleanup any pending debounced calls
      // The debounce function handles its own cleanup
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentInput.trim()) return;

    // Use debounced intent handler to process the message
    debouncedIntentHandler(currentInput);
    setCurrentInput('');
  };

  const handleSuggestionClick = useCallback((suggestion: string) => {
    setCurrentInput(suggestion);
  }, []);

  const handleActionClick = useCallback((actionLabel: string) => {
    // Map action labels to action IDs for the intent handler
    const actionMap: Record<string, string> = {
      // Core workflow buttons
      'Find Replacement Crew': 'find_replacement',
      'Adjust Schedule': 'adjust_schedule', 
      'Show Impact Analysis': 'show_impact',
      'Show Impact': 'show_impact',
      'Check Alternatives': 'check_alternatives',
      'Show Crew Status': 'show_crew_status',
      'Check Fatigue Risk': 'check_fatigue',
      'Show Available Tails': 'show_available_tails',
      'Check Maintenance': 'check_maintenance',
      'Plan Tail Swap': 'plan_swap',
      'Show Comparison': 'show_comparison',
      'Export Report': 'export_report',
      'Show Full Summary': 'show_summary',
      'Refresh Data': 'refresh_data',
      'Assign Standby FO': 'assign_crew',
      'Check All Options': 'check_availability',
      'Notify Passengers': 'notify_passengers',
      'Update Schedule': 'update_schedule',
      
      // Welcome message buttons
      'Show at-risk flights': 'show_at_risk_flights',
      'Review active disruptions': 'review_active_disruptions',
      'Weather updates': 'check_weather_updates',
      
      // Suggestion chip buttons
      'tail assignment needed': 'tail_assignment_needed',
      'compare last week': 'compare_last_week',
      'ops summary please': 'ops_summary_please',
      
      // New follow-up action buttons
      'View Flight Details': 'view_flight_details',
      'View Disruption Details': 'view_disruption_details',
      'View Detailed Weather': 'view_detailed_weather',
      'Check Airport Weather': 'check_airport_weather',
      'Assess Weather Delays': 'assess_weather_delays',
      'Check Passenger Impact': 'check_passenger_impact',
      'Arrange Alternatives': 'arrange_alternatives',
      'Process Rebooking': 'process_rebooking',
      'Arrange Accommodation': 'arrange_accommodation',
      'Check Departure Weather': 'check_departure_weather',
      'Check Arrival Weather': 'check_arrival_weather',
      'Monitor Departures': 'monitor_departures',
      'Monitor Arrivals': 'monitor_arrivals',
      'Confirm Rebooking': 'confirm_rebooking',
      'Confirm Accommodation': 'confirm_accommodation',
      
      // Additional action buttons
      'Select Aircraft': 'select_aircraft',
      'Check Aircraft Details': 'check_aircraft_details',
      'Execute Swap': 'execute_swap',
      'Confirm Swap': 'confirm_swap',
      'Review Swap Plan': 'review_swap_plan',
      'Analyze Trends': 'analyze_trends',
      'View Detailed Metrics': 'view_detailed_metrics',
      'View Maintenance Details': 'view_maintenance_details',
      'Schedule Maintenance': 'schedule_maintenance',
      'Check Maintenance History': 'check_maintenance_history',
      'Download Report': 'download_report',
      'Email Report': 'email_report',
      'Schedule Reports': 'schedule_reports',
      'View Updated Data': 'view_updated_data',
      'Schedule Auto Refresh': 'schedule_auto_refresh',
      'Check Data Sources': 'check_data_sources',
      'View Trend Details': 'view_trend_details',
      'Generate Forecast': 'generate_forecast',
      'Drill Down Metrics': 'drill_down_metrics',
      'Compare Periods': 'compare_periods',
      'View Maintenance Calendar': 'view_maintenance_calendar',
      'Confirm Schedule': 'confirm_schedule',
      'Modify Schedule': 'modify_schedule',
      'View Specific History': 'view_specific_history',
      'Export History': 'export_report',
      'View Maintenance History': 'view_maintenance_history',
      'Check Aircraft Availability': 'check_aircraft_availability',
      'Modify Swap Plan': 'modify_swap_plan',
      'Update Passengers': 'notify_passengers',
    };

    const actionId = actionMap[actionLabel] || 'show_details';
    intentHandler.handleActionClick(actionId);
  }, []);

  const handleShowDetails = (_message: string) => {
    intentHandler.handleActionClick('show_details');
  };

  return (
    <div className="flex flex-col h-full bg-background border-r border-border">
      {/* Modern Header with Gradient */}
      <div className="p-4 border-b border-border bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 flex-shrink-0">
        <h2 className="font-semibold text-sm text-blue-900 dark:text-blue-100">Stratosphere Integration Assistant</h2>
        <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
          Explore unified operations through integrated systems
        </p>
      </div>

      {/* Modern Suggestion Chips */}
      <div className="p-3 border-b border-border bg-gray-50/50 dark:bg-gray-900/20 flex-shrink-0">
        <div className="flex flex-wrap gap-2">
          {[
            "we lost FO on AC302",
            "check crew legality", 
            "show impact analysis",
            "find replacement crew",
            "tail assignment needed",
            "compare last week",
            "ops summary please"
          ].map((suggestion, index) => (
            <Button
              key={index}
              variant="outline"
              size="sm"
              onClick={() => setCurrentInput(suggestion)}
              className="text-xs rounded-full border-blue-200 hover:border-blue-300 hover:bg-blue-50 dark:border-blue-800 dark:hover:border-blue-700 dark:hover:bg-blue-950/20 transition-all duration-200"
            >
              {suggestion}
            </Button>
          ))}
          {/* Direct Test Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const store = useOpsStore.getState();
              const testTranscript = store.simulatePlan('direct-test', 'Direct Test: Crew Replacement');
              store.addConversationMessage({
                role: 'assistant',
                content: `🧪 **DIRECT TEST - Integration Transcript**\n\nThis is a direct test bypassing all intent handling. Here are the webhook calls:`,
                transcript: testTranscript
              });
            }}
            className="text-xs rounded-full border-green-200 hover:border-green-300 hover:bg-green-50 dark:border-green-800 dark:hover:border-green-700 dark:hover:bg-green-950/20 transition-all duration-200"
          >
            🧪 DIRECT TEST TRANSCRIPT
          </Button>
        </div>
      </div>

      {/* Modern Chat Messages with Auto-scroll */}
      <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-gray-50/30 to-white dark:from-gray-900/30 dark:to-gray-950">
        {conversation.map((message) => (
          <div key={message.id} className="space-y-3">
            <div
              className={clsx(
                'flex gap-3',
                message.role === 'user' ? 'justify-end' : 'justify-start'
              )}
            >
              {message.role === 'assistant' && (
                <Avatar className="h-8 w-8 ring-2 ring-blue-100 dark:ring-blue-900">
                  <AvatarFallback className="text-xs bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-semibold">AI</AvatarFallback>
                </Avatar>
              )}
              <div
                className={clsx(
                  'max-w-[80%] rounded-2xl px-4 py-3 text-sm shadow-sm transition-all duration-200',
                  message.role === 'user'
                    ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-br-md'
                    : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-bl-md hover:shadow-md'
                )}
              >
                <div className={clsx(
                  'whitespace-pre-wrap',
                  message.role === 'user' ? 'text-white' : 'text-gray-800 dark:text-gray-200'
                )}>
                  {message.content}
                </div>
                {/* Cognitive Meter Chip for bot messages */}
                {message.role === 'assistant' && message.content.includes('Cognitive Load Reduced:') && (
                  <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                        🧠 Cognitive Load Reduced
                      </span>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-xs text-gray-600 dark:text-gray-400">
                          Streamlined decision flow
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Integration Transcript Panel */}
                {message.role === 'assistant' && message.transcript && (
                  <IntegrationTranscriptPanel transcript={message.transcript} />
                )}

                {/* Action Buttons - Inside message container for better visibility */}
                {message.role === 'assistant' && message.suggestions && message.suggestions.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex flex-wrap gap-2">
                      {message.suggestions.map((suggestion, index) => (
                        <Button
                          key={index}
                          variant="outline"
                          size="sm"
                          className="text-xs h-8 px-3 rounded-full border-blue-200 hover:border-blue-300 hover:bg-blue-50 dark:border-blue-800 dark:hover:border-blue-700 dark:hover:bg-blue-950/20 transition-all duration-200 hover:scale-105"
                          onClick={() => handleActionClick(suggestion)}
                        >
                          {suggestion}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Show Details Button - Inside message container */}
                {message.role === 'assistant' && message.hasDetails && (
                  <div className="mt-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs h-7 px-3 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:text-blue-300 dark:hover:bg-blue-950/20 rounded-full transition-all duration-200"
                      onClick={() => handleShowDetails(message.content)}
                    >
                      Show impact / Details →
                    </Button>
                  </div>
                )}
              </div>
              {message.role === 'user' && (
                <Avatar className="h-8 w-8 ring-2 ring-blue-100 dark:ring-blue-900">
                  <AvatarFallback className="text-xs bg-gradient-to-br from-green-500 to-emerald-600 text-white font-semibold">U</AvatarFallback>
                </Avatar>
              )}
            </div>

          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Modern Input Area */}
      <div className="p-4 border-t border-border bg-gradient-to-r from-gray-50/50 to-white dark:from-gray-900/20 dark:to-gray-950 flex-shrink-0">
        <form onSubmit={handleSubmit} className="flex gap-3">
          <Input
            value={currentInput}
            onChange={(e) => setCurrentInput(e.target.value)}
            placeholder="Ask about flights, crew, weather..."
            className="flex-1 text-sm rounded-full border-gray-200 focus:border-blue-300 focus:ring-blue-200 dark:border-gray-700 dark:focus:border-blue-600 dark:focus:ring-blue-800 transition-all duration-200"
          />
          <Button 
            type="submit" 
            size="sm" 
            disabled={!currentInput.trim()}
            className="rounded-full px-6 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:scale-105"
          >
            Send
          </Button>
        </form>
      </div>
    </div>
  );
}