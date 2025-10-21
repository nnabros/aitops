import { IntentMatcher } from './matcher';
import { ParsedIntent, IntentResponse } from './types';
import { useOpsStore, AppliedPlan } from '@/stores/useOpsStore';

export class IntentHandler {
  private matcher: IntentMatcher;

  constructor() {
    this.matcher = new IntentMatcher();
  }

  /**
   * Handle user text input - main entry point
   */
  handleUserText(input: string): void {
    // Add user message to chat
    this.addUserMessage(input);

    // Parse intent
    const parsedIntent = this.matcher.parseIntent(input);
    
    if (parsedIntent && parsedIntent.confidence > 0.6) {
      // Generate response based on intent with context carryover
      const response = this.matcher.generateResponse(parsedIntent, this.getContextCarryover());
      
      // Add bot response to chat
      this.addBotMessage(response);
      
      // Handle any immediate actions
      this.handleActions(response.actions, parsedIntent);
    } else {
      // Fallback for unrecognized input
      this.addBotMessage({
        messageText: "I didn't quite understand that. Could you try rephrasing? I can help with crew issues, flight recovery, tail assignments, or operational summaries.",
        actions: [
          {
            id: 'suggestions',
            label: 'Show Suggestions',
            type: 'secondary',
            action: 'show_suggestions',
          },
        ],
        confidence: 0,
      });
    }
  }

  /**
   * Add user message to chat
   */
  private addUserMessage(text: string): void {
    const store = useOpsStore.getState();
    store.addConversationMessage({
      role: 'user',
      content: text,
    });
  }

  /**
   * Add bot message to chat
   */
  private addBotMessage(response: IntentResponse): void {
    const store = useOpsStore.getState();
    
    store.addConversationMessage({
      role: 'assistant',
      content: response.messageText,
      suggestions: response.actions.map(action => action.label),
      hasDetails: !!response.visuals,
    });
  }

  /**
   * Get context carryover from previous actions
   */
  private getContextCarryover(): string {
    const store = useOpsStore.getState();
    const conversation = store.conversation;
    
    // Look for recent plan applications or actions
    const recentMessages = conversation.slice(-3);
    for (const message of recentMessages) {
      if (message.role === 'user' && message.content.toLowerCase().includes('apply plan')) {
        return 'applied_plan';
      }
      if (message.role === 'assistant' && message.content.includes('Plan A')) {
        return 'plan_a_context';
      }
      if (message.role === 'assistant' && message.content.includes('Plan B')) {
        return 'plan_b_context';
      }
    }
    
    return 'no_context';
  }

  /**
   * Handle action buttons from responses
   */
  private handleActions(actions: IntentResponse['actions'], parsedIntent: ParsedIntent): void {
    const store = useOpsStore.getState();

    // Check if any actions should open the context drawer
    const drawerAction = actions.find(action => action.action === 'open_drawer');
    if (drawerAction && drawerAction.data && typeof drawerAction.data === 'object' && 'type' in drawerAction.data) {
      // Map action data to context drawer content
      const content = this.mapActionToDrawerContent({ data: { type: drawerAction.data.type as string } }, parsedIntent);
      if (content) {
        store.openDrawer(content);
      }
    }
  }

  /**
   * Map action data to context drawer content
   */
  private mapActionToDrawerContent(action: { data: { type: string } }, parsedIntent: ParsedIntent) {
    const { type } = action.data;
    
    switch (type) {
      case 'impact':
        return {
          type: 'impact' as const,
          title: 'Impact Analysis',
          content: `Analyzing impact for ${parsedIntent.entities.flightNumber || 'selected flight'}. This includes passenger connections, crew schedules, and operational dependencies.`,
        };
      
      case 'crew':
        return {
          type: 'crew' as const,
          title: 'Crew Details',
          content: `Crew information and status for ${parsedIntent.entities.crewMember || 'selected crew member'}.`,
        };
      
      case 'details':
        return {
          type: 'details' as const,
          title: 'Detailed Analysis',
          content: 'Detailed operational analysis and recommendations based on current data.',
        };
      
      case 'summary':
        return {
          type: 'details' as const,
          title: 'Operations Summary',
          content: 'Current operational status including all flights, crew assignments, and active issues.',
        };
      
      default:
        return null;
    }
  }

  /**
   * Handle action button clicks
   */
  handleActionClick(actionId: string): void {
    const store = useOpsStore.getState();

    switch (actionId) {
      case 'show_impact':
        this.addBotMessage({
          messageText: 'Analyzing operational impact... This includes passenger connections, crew schedules, gate assignments, and financial implications.',
          actions: [
            {
              id: 'find_replacement',
              label: 'Find Replacement Crew',
              type: 'primary',
              action: 'find_replacement',
            },
            {
              id: 'adjust_schedule',
              label: 'Adjust Schedule',
              type: 'secondary',
              action: 'adjust_schedule',
            },
          ],
          confidence: 1,
        });
        store.openDrawer({
          type: 'impact',
          title: 'Impact Analysis',
          content: '**Flight AC302 Impact Assessment:**\n\n• **Passenger Impact:** 180 passengers affected\n• **Crew Disruption:** FO shortage requires immediate replacement\n• **Schedule Impact:** Potential 45-minute delay\n• **Connections:** 12 passengers at risk of missing connections\n• **Financial Impact:** Estimated $15,000 in delay costs\n\n**Recommended Actions:**\n1. Assign standby FO from YVR base\n2. Notify affected passengers\n3. Coordinate with ground operations\n4. Update departure time in system',
        });
        break;

      case 'find_replacement':
        this.addBotMessage({
          messageText: 'Searching for available replacement crew... Found 3 qualified FO candidates at YVR base.',
          actions: [
            {
              id: 'assign_crew',
              label: 'Assign Standby FO',
              type: 'primary',
              action: 'assign_crew',
            },
            {
              id: 'check_availability',
              label: 'Check All Options',
              type: 'secondary',
              action: 'check_availability',
            },
          ],
          confidence: 1,
        });
        break;

      case 'adjust_schedule':
        this.addBotMessage({
          messageText: 'Analyzing schedule adjustments... Found optimal departure time of 15:15 (45-minute delay) to minimize passenger impact.',
          actions: [
            {
              id: 'find_replacement',
              label: 'Find Replacement Crew',
              type: 'primary',
              action: 'find_replacement',
            },
            {
              id: 'notify_passengers',
              label: 'Notify Passengers',
              type: 'secondary',
              action: 'notify_passengers',
            },
          ],
          confidence: 1,
        });
        break;

      case 'show_available_tails':
        this.addBotMessage({
          messageText: '✈️ **Available Aircraft Analysis** - Found 2 compatible aircraft at YVR:\n\n• **Tail C-GACB** - B737-800 (recommended)\n• **Tail C-GACD** - B737-800 (alternative)',
          actions: [
            {
              id: 'select_aircraft',
              label: 'Select Aircraft',
              type: 'primary',
              action: 'select_aircraft',
            },
            {
              id: 'check_aircraft_details',
              label: 'Check Aircraft Details',
              type: 'secondary',
              action: 'check_aircraft_details',
            },
            {
              id: 'plan_swap',
              label: 'Plan Aircraft Swap',
              type: 'secondary',
              action: 'plan_swap',
            },
          ],
          confidence: 1,
        });
        store.openDrawer({
          type: 'details',
          title: 'Available Aircraft Report',
          content: '**Available Aircraft at YVR:**\n\n**Tail C-GACB (B737-800)**\n• Status: Serviceable\n• Last Maintenance: 2 days ago\n• Flight Hours: 2,847\n• Next Check: 150 hours\n• Compatibility: 100% match for AC302\n• Recommendation: Primary choice\n\n**Tail C-GACD (B737-800)**\n• Status: Serviceable\n• Last Maintenance: 5 days ago\n• Flight Hours: 3,124\n• Next Check: 76 hours\n• Compatibility: 100% match for AC302\n• Recommendation: Backup choice\n\n**Swap Requirements:**\n• Gate assignment: Gate A12\n• Passenger transfer: Not required (same gate)\n• Baggage transfer: Required\n• Catering: Transfer required\n• Fuel: Top-off required\n\n**Estimated Swap Time:**\n• Preparation: 30 minutes\n• Aircraft positioning: 15 minutes\n• Transfer operations: 45 minutes\n• Final checks: 15 minutes\n• Total: 105 minutes',
        });
        break;

      case 'show_comparison':
        this.addBotMessage({
          messageText: '📊 **Historical Performance Comparison** - Detailed analysis of last week vs. current performance:\n\n• **On-time Performance**: 87% (last week) vs. 82% (current)\n• **Average Delay**: 23 minutes (last week) vs. 31 minutes (current)\n• **Cancellations**: 2 (last week) vs. 1 (current)',
          actions: [
            {
              id: 'analyze_trends',
              label: 'Analyze Trends',
              type: 'primary',
              action: 'analyze_trends',
            },
            {
              id: 'export_comparison',
              label: 'Export Comparison',
              type: 'secondary',
              action: 'export_report',
            },
            {
              id: 'view_detailed_metrics',
              label: 'View Detailed Metrics',
              type: 'secondary',
              action: 'view_detailed_metrics',
            },
          ],
          confidence: 1,
        });
        store.openDrawer({
          type: 'details',
          title: 'Historical Performance Comparison',
          content: '**Performance Comparison - Last Week vs. Current:**\n\n**Flight Performance:**\n• Last Week: 87% on-time (13/15 flights)\n• Current Week: 82% on-time (12/15 flights)\n• Trend: -5% decrease\n\n**Delay Analysis:**\n• Last Week Average: 23 minutes\n• Current Week Average: 31 minutes\n• Trend: +8 minutes increase\n\n**Cancellation Rate:**\n• Last Week: 2 cancellations (13%)\n• Current Week: 1 cancellation (7%)\n• Trend: -6% improvement\n\n**Weather Impact:**\n• Last Week: Clear conditions\n• Current Week: Thunderstorms forecast\n• Impact: Weather contributing to delays\n\n**Crew Performance:**\n• Last Week: 96% availability\n• Current Week: 92% availability\n• Trend: -4% decrease\n\n**Recommendations:**\n• Monitor weather conditions closely\n• Increase standby crew availability\n• Review delay mitigation strategies\n• Consider schedule adjustments for weather-prone periods',
        });
        break;

      case 'show_details':
        this.addBotMessage({
          messageText: 'Opening detailed analysis...',
          actions: [],
          confidence: 1,
        });
        store.openDrawer({
          type: 'details',
          title: 'Detailed Analysis',
          content: '**Comprehensive Analysis for AC302:**\n\n• **Current Status:** Delayed due to crew shortage\n• **Required Action:** FO replacement needed\n• **Timeline:** Departure scheduled for 15:15\n• **Impact Level:** Medium\n• **Recovery Options:** Multiple solutions available',
        });
        break;

      case 'assign_crew':
        this.addBotMessage({
          messageText: '✅ **Crew Assignment Confirmed** - Standby FO assigned to AC302. New departure time: 15:15. All crew legalities verified.',
          actions: [
            {
              id: 'notify_passengers',
              label: 'Notify Passengers',
              type: 'primary',
              action: 'notify_passengers',
            },
            {
              id: 'update_schedule',
              label: 'Update Schedule',
              type: 'secondary',
              action: 'update_schedule',
            },
          ],
          confidence: 1,
        });
        store.openDrawer({
          type: 'crew',
          title: 'Crew Assignment Complete',
          content: '**Crew Assignment Details:**\n\n• **Assigned FO:** Jane Doe (ID: FO-1247)\n• **Base:** YVR\n• **Qualifications:** B737\n• **Duty Hours Today:** 3.1 hours\n• **Flight:** AC302 YVR-YYZ\n• **New Departure:** 15:15 (45 min delay)\n• **Status:** Ready for departure\n\n**Next Steps:**\n1. Brief new crew member\n2. Update passenger notifications\n3. Coordinate with ground operations',
        });
        break;

      case 'check_availability':
        this.addBotMessage({
          messageText: 'Checking all available crew options... Found 5 alternative solutions including standby crew, repositioning, and schedule adjustments.',
          actions: [],
          confidence: 1,
        });
        store.openDrawer({
          type: 'details',
          title: 'Crew Availability Options',
          content: '**Available Crew Solutions:**\n\n**Option 1: Standby FO (Recommended)**\n• Jane Doe - YVR base, B737 qualified\n• Ready immediately, minimal delay\n\n**Option 2: Repositioning**\n• John Martinez - YYC base, B737 qualified\n• 2.5 hour delay, higher cost\n\n**Option 3: Schedule Adjustment**\n• Delay to 18:00, use regular crew\n• 3.5 hour delay, passenger impact\n\n**Option 4: Aircraft Swap**\n• Use crew from AC304 (delayed)\n• 1.5 hour delay, operational complexity\n\n**Option 5: Cancel and Rebook**\n• Next available flight tomorrow\n• Maximum passenger disruption',
        });
        break;

      case 'check_alternatives':
        this.addBotMessage({
          messageText: 'Analyzing alternative solutions... Found 3 viable options to minimize operational impact.',
          actions: [],
          confidence: 1,
        });
        store.openDrawer({
          type: 'details',
          title: 'Alternative Solutions',
          content: '**Alternative Impact Mitigation:**\n\n**Option A: Crew Replacement**\n• Impact: Low\n• Delay: 45 minutes\n• Cost: $15,000\n• Passenger satisfaction: High\n\n**Option B: Schedule Adjustment**\n• Impact: Medium\n• Delay: 2 hours\n• Cost: $25,000\n• Passenger satisfaction: Medium\n\n**Option C: Aircraft Swap**\n• Impact: High\n• Delay: 1.5 hours\n• Cost: $35,000\n• Passenger satisfaction: Low\n\n**Recommendation:** Option A (Crew Replacement) provides the best balance of cost, delay, and passenger satisfaction.',
        });
        break;

      case 'show_crew_status':
        this.addBotMessage({
          messageText: 'Retrieving crew legality status... All crew members are within duty hour limits and properly qualified.',
          actions: [],
          confidence: 1,
        });
        store.openDrawer({
          type: 'crew',
          title: 'Crew Legality Status',
          content: '**Crew Legality Report:**\n\n**Flight AC302 Crew:**\n• **Captain:** John Smith - Legal (7.2/14 hrs duty)\n• **FO:** Jane Doe - Legal (3.1/14 hrs duty)\n• **FA Lead:** Lisa Wong - Legal (5.8/14 hrs duty)\n• **FA 1:** David Kim - Legal (4.1/14 hrs duty)\n• **FA 2:** Maria Rodriguez - Legal (6.3/14 hrs duty)\n\n**Compliance Status:** ✅ All crew legal\n**Rest Requirements:** ✅ Met\n**Qualifications:** ✅ Current\n**Medical:** ✅ Valid\n\n**Notes:** All crew members are within duty hour limits and properly qualified for B737 operations.',
        });
        break;

      case 'check_fatigue':
        this.addBotMessage({
          messageText: 'Conducting fatigue risk assessment... All crew members show low fatigue risk indicators.',
          actions: [],
          confidence: 1,
        });
        store.openDrawer({
          type: 'crew',
          title: 'Fatigue Risk Assessment',
          content: '**Fatigue Risk Analysis:**\n\n**Risk Levels:**\n• **Low Risk (Green):** Jane Doe, Lisa Wong, David Kim\n• **Medium Risk (Yellow):** John Smith\n• **High Risk (Red):** None\n\n**Key Indicators:**\n• **Duty Hours:** All within limits\n• **Rest Periods:** Adequate (8+ hours)\n• **Flight Time:** Normal patterns\n• **Circadian Rhythm:** Aligned with local time\n\n**Recommendations:**\n• Monitor Captain Smith for fatigue signs\n• Ensure adequate rest before next duty\n• Consider crew rotation if delays exceed 2 hours\n\n**Overall Assessment:** ✅ Safe to operate',
        });
        break;

      case 'check_maintenance':
        this.addBotMessage({
          messageText: 'Checking aircraft maintenance status... All aircraft are serviceable with no outstanding maintenance items.',
          actions: [],
          confidence: 1,
        });
        store.openDrawer({
          type: 'details',
          title: 'Maintenance Status',
          content: '**Aircraft Maintenance Report:**\n\n**AC302 - B737-800 (C-GACA):**\n• **Status:** Serviceable ✅\n• **Next Check:** A-Check due in 150 FH\n• **Outstanding Items:** None\n• **Last Maintenance:** 2 days ago\n\n**Available Alternatives:**\n• **C-GACB:** Serviceable, 200 FH to next check\n• **C-GACD:** Serviceable, 180 FH to next check\n\n**Maintenance Schedule:**\n• **Today:** Routine inspections only\n• **Tomorrow:** No scheduled maintenance\n• **This Week:** 2 A-Checks scheduled\n\n**Recommendation:** All aircraft are serviceable. No maintenance concerns for current operations.',
        });
        break;

      case 'plan_swap':
        this.addBotMessage({
          messageText: 'Planning aircraft swap... Found optimal swap opportunity with minimal passenger impact.',
          actions: [],
          confidence: 1,
        });
        store.openDrawer({
          type: 'details',
          title: 'Aircraft Swap Plan',
          content: '**Tail Swap Analysis:**\n\n**Current Situation:**\n• **AC302:** B737-800 (C-GACA) - Crew shortage\n• **AC304:** B737-800 (C-GACB) - Weather delay\n\n**Swap Plan:**\n• **AC302** → Use C-GACB (from AC304)\n• **AC304** → Use C-GACA (from AC302)\n• **Delay Impact:** 1.5 hours for AC302\n• **Cost:** $35,000\n\n**Benefits:**\n• Resolves crew shortage\n• Utilizes delayed aircraft\n• Maintains schedule integrity\n\n**Risks:**\n• Operational complexity\n• Passenger confusion\n• Ground coordination required\n\n**Recommendation:** Proceed with swap if crew replacement not available.',
        });
        break;

      case 'export_report':
        this.addBotMessage({
          messageText: 'Generating operational report... Report exported successfully to PDF format.',
          actions: [],
          confidence: 1,
        });
        store.openDrawer({
          type: 'details',
          title: 'Report Export Complete',
          content: '**Export Summary:**\n\n• **File Name:** Operations_Report_2024-10-20.pdf\n• **Format:** PDF\n• **Size:** 2.3 MB\n• **Pages:** 15\n\n**Report Contents:**\n• Flight status summary\n• Crew assignments\n• Maintenance status\n• Performance metrics\n• Recommendations\n\n**Delivery Options:**\n• Email to operations team\n• Save to shared drive\n• Print for briefing\n\n**Next Steps:**\n• Review report with management\n• Share with relevant stakeholders\n• Archive for historical reference',
        });
        break;

      case 'refresh_data':
        this.addBotMessage({
          messageText: 'Refreshing operational data... All systems updated with latest information.',
          actions: [],
          confidence: 1,
        });
        store.openDrawer({
          type: 'details',
          title: 'Data Refresh Complete',
          content: '**Data Refresh Summary:**\n\n• **Flight Status:** Updated (15 flights)\n• **Crew Assignments:** Updated (12 crews)\n• **Aircraft Status:** Updated (8 tails)\n• **Weather:** Updated (3 airports)\n• **Maintenance:** Updated (5 items)\n\n**Last Updated:** 2 minutes ago\n**Next Refresh:** In 5 minutes\n\n**Key Changes:**\n• AC302 status: DELAYED → ON_TIME\n• Crew assignment: Jane Doe assigned\n• Weather: YVR conditions improved\n\n**System Status:** ✅ All systems operational',
        });
        break;

      case 'notify_passengers':
        this.addBotMessage({
          messageText: '📱 **Passenger Notifications Sent** - All 180 passengers on AC302 have been notified of the 45-minute delay and new departure time.',
          actions: [],
          confidence: 1,
        });
        store.openDrawer({
          type: 'details',
          title: 'Passenger Notification Complete',
          content: '**Notification Summary:**\n\n• **Total Passengers:** 180\n• **Notification Method:** SMS + Email\n• **Success Rate:** 100% (180/180)\n• **Delivery Time:** 2 minutes\n\n**Message Sent:**\n"Your flight AC302 YVR-YYZ has been delayed 45 minutes. New departure time: 15:15. Crew has been assigned and we are ready for boarding. Thank you for your patience."\n\n**Passenger Response:**\n• **Acknowledged:** 156 passengers\n• **Re-booking Requests:** 8 passengers\n• **Connecting Flight Concerns:** 12 passengers\n\n**Next Steps:**\n• Monitor for additional requests\n• Assist with re-booking as needed\n• Update connecting flight information',
        });
        break;

      case 'update_schedule':
        this.addBotMessage({
          messageText: '📅 **Schedule Updated** - All systems have been updated with the new departure time of 15:15 for AC302.',
          actions: [],
          confidence: 1,
        });
        store.openDrawer({
          type: 'details',
          title: 'Schedule Update Complete',
          content: '**Schedule Update Summary:**\n\n• **Flight:** AC302 YVR-YYZ\n• **Original Departure:** 14:30\n• **New Departure:** 15:15\n• **Delay:** 45 minutes\n• **Status:** ON_TIME (with delay)\n\n**Systems Updated:**\n• ✅ Flight management system\n• ✅ Passenger check-in system\n• ✅ Gate assignment system\n• ✅ Baggage handling system\n• ✅ Ground operations\n• ✅ Air traffic control\n\n**Impact Assessment:**\n• **Gate:** No change (Gate A12)\n• **Baggage:** Loading completed\n• **Catering:** Confirmed for new time\n• **Fuel:** Adequate for delay\n\n**Next Steps:**\n• Begin boarding at 14:45\n• Final safety briefing\n• Pushback at 15:10',
        });
        break;

      // NEW ACTION HANDLERS FOR WELCOME MESSAGE BUTTONS
      case 'show_at_risk_flights':
        this.addBotMessage({
          messageText: '🔍 **At-Risk Flights Analysis** - Found 3 flights with potential issues:\n\n• **AC302** - Crew shortage (FO unavailable)\n• **AC456** - Weather delay (thunderstorms)\n• **AC789** - Maintenance issue (minor hydraulic leak)',
          actions: [
            {
              id: 'view_flight_details',
              label: 'View Flight Details',
              type: 'primary',
              action: 'view_flight_details',
            },
            {
              id: 'check_crew_status',
              label: 'Check Crew Status',
              type: 'secondary',
              action: 'show_crew_status',
            },
            {
              id: 'find_alternatives',
              label: 'Find Alternatives',
              type: 'secondary',
              action: 'check_alternatives',
            },
          ],
          confidence: 1,
        });
        store.openDrawer({
          type: 'details',
          title: 'At-Risk Flights Summary',
          content: '**Flight Risk Assessment:**\n\n**AC302 (YVR-YYZ)**\n• Status: DELAYED\n• Risk Level: HIGH\n• Issue: First Officer unavailable\n• Impact: 180 passengers, 45-min delay\n• Action Required: Crew replacement\n\n**AC456 (YVR-LAX)**\n• Status: DELAYED\n• Risk Level: MEDIUM\n• Issue: Weather (thunderstorms)\n• Impact: 156 passengers, 2-hour delay\n• Action Required: Weather monitoring\n\n**AC789 (YVR-ORD)**\n• Status: ON_TIME\n• Risk Level: LOW\n• Issue: Minor hydraulic leak\n• Impact: None expected\n• Action Required: Post-flight inspection',
        });
        break;

      case 'review_active_disruptions':
        this.addBotMessage({
          messageText: '⚠️ **Active Disruptions Review** - Currently tracking 2 active disruptions:\n\n• **Weather Alert** - Thunderstorms affecting YVR departures\n• **Crew Issue** - FO unavailable for AC302',
          actions: [
            {
              id: 'view_disruption_details',
              label: 'View Disruption Details',
              type: 'primary',
              action: 'view_disruption_details',
            },
            {
              id: 'check_weather_updates',
              label: 'Check Weather Updates',
              type: 'secondary',
              action: 'check_weather_updates',
            },
            {
              id: 'resolve_crew_issue',
              label: 'Resolve Crew Issue',
              type: 'secondary',
              action: 'find_replacement',
            },
          ],
          confidence: 1,
        });
        store.openDrawer({
          type: 'details',
          title: 'Active Disruptions Dashboard',
          content: '**Current Disruptions:**\n\n**1. Weather Disruption**\n• Type: Thunderstorms\n• Affected Area: YVR airport vicinity\n• Duration: 2-3 hours\n• Impact: 3 departures delayed\n• Status: Monitoring\n\n**2. Crew Disruption**\n• Type: Crew shortage\n• Flight: AC302\n• Issue: First Officer unavailable\n• Impact: 45-minute delay\n• Status: Replacement in progress\n\n**Recommendations:**\n• Continue weather monitoring\n• Assign standby crew for AC302\n• Prepare passenger notifications',
        });
        break;

      case 'check_weather_updates':
        this.addBotMessage({
          messageText: '🌤️ **Weather Updates** - Current conditions and forecast:\n\n• **YVR**: Clear, 15°C, light winds\n• **YYZ**: Partly cloudy, 12°C\n• **Forecast**: Thunderstorms expected 18:00-20:00',
          actions: [
            {
              id: 'view_detailed_weather',
              label: 'View Detailed Weather',
              type: 'primary',
              action: 'view_detailed_weather',
            },
            {
              id: 'check_airport_weather',
              label: 'Check Airport Weather',
              type: 'secondary',
              action: 'check_airport_weather',
            },
            {
              id: 'assess_weather_delays',
              label: 'Assess Weather Delays',
              type: 'secondary',
              action: 'assess_weather_delays',
            },
          ],
          confidence: 1,
        });
        store.openDrawer({
          type: 'weather',
          title: 'Weather Conditions Report',
          content: '**Current Weather Conditions:**\n\n**YVR (Vancouver)**\n• Temperature: 15°C\n• Visibility: 10+ miles\n• Wind: NW 8 knots\n• Conditions: Clear\n• Runway: Dry\n\n**YYZ (Toronto)**\n• Temperature: 12°C\n• Visibility: 8 miles\n• Wind: SW 12 knots\n• Conditions: Partly cloudy\n• Runway: Wet\n\n**Weather Forecast (Next 6 Hours):**\n• 14:00-16:00: Clear, good conditions\n• 16:00-18:00: Increasing clouds\n• 18:00-20:00: Thunderstorms possible\n• 20:00-22:00: Clearing\n\n**Recommendations:**\n• Normal operations until 18:00\n• Monitor for thunderstorm development\n• Prepare for potential delays',
        });
        break;

      // NEW ACTION HANDLERS FOR SUGGESTION CHIPS
      case 'tail_assignment_needed':
        this.addBotMessage({
          messageText: '✈️ **Tail Assignment Analysis** - Checking aircraft availability and compatibility:\n\n• **AC302** needs B737-800 replacement\n• **Available**: 2 compatible aircraft at YVR\n• **Recommended**: Tail C-GACB (closest match)',
          actions: [
            {
              id: 'view_available_tails',
              label: 'View Available Tails',
              type: 'primary',
              action: 'show_available_tails',
            },
            {
              id: 'plan_tail_swap',
              label: 'Plan Tail Swap',
              type: 'secondary',
              action: 'plan_swap',
            },
            {
              id: 'check_maintenance',
              label: 'Check Maintenance',
              type: 'secondary',
              action: 'check_maintenance',
            },
          ],
          confidence: 1,
        });
        break;

      case 'compare_last_week':
        this.addBotMessage({
          messageText: '📊 **Historical Comparison** - Last week vs. current performance:\n\n• **On-time Performance**: 87% (last week) vs. 82% (current)\n• **Average Delay**: 23 minutes (last week) vs. 31 minutes (current)\n• **Cancellations**: 2 (last week) vs. 1 (current)',
          actions: [
            {
              id: 'view_detailed_comparison',
              label: 'View Detailed Comparison',
              type: 'primary',
              action: 'show_comparison',
            },
            {
              id: 'analyze_trends',
              label: 'Analyze Trends',
              type: 'secondary',
              action: 'analyze_trends',
            },
            {
              id: 'export_comparison',
              label: 'Export Comparison',
              type: 'secondary',
              action: 'export_report',
            },
          ],
          confidence: 1,
        });
        break;

      case 'ops_summary_please':
        this.addBotMessage({
          messageText: '📋 **Operations Summary** - Current operational status:\n\n• **Active Flights**: 12 of 15 on time\n• **Crew Status**: 23 of 25 crew available\n• **Aircraft**: 8 of 10 serviceable\n• **Disruptions**: 2 active (weather, crew)',
          actions: [
            {
              id: 'view_full_summary',
              label: 'View Full Summary',
              type: 'primary',
              action: 'show_summary',
            },
            {
              id: 'check_specific_flights',
              label: 'Check Specific Flights',
              type: 'secondary',
              action: 'show_at_risk_flights',
            },
            {
              id: 'review_crew_status',
              label: 'Review Crew Status',
              type: 'secondary',
              action: 'show_crew_status',
            },
          ],
          confidence: 1,
        });
        store.openDrawer({
          type: 'details',
          title: 'Operations Summary Report',
          content: '**Operations Overview - Current Status:**\n\n**Flight Operations:**\n• Total Flights Today: 15\n• On Time: 12 (80%)\n• Delayed: 3 (20%)\n• Cancelled: 0\n• Average Delay: 31 minutes\n\n**Crew Operations:**\n• Total Crew: 25\n• Available: 23 (92%)\n• On Duty: 18\n• Standby: 5\n• Sick/Unavailable: 2\n\n**Aircraft Status:**\n• Total Aircraft: 10\n• Serviceable: 8 (80%)\n• Maintenance: 1\n• Out of Service: 1\n• Available for Assignment: 7\n\n**Active Issues:**\n• Weather: Thunderstorms forecast 18:00-20:00\n• Crew: FO shortage affecting AC302\n• Maintenance: Minor hydraulic issue on AC789\n\n**Recommendations:**\n• Monitor weather conditions\n• Assign standby crew to AC302\n• Schedule post-flight inspection for AC789',
        });
        break;

      // ENHANCED FOLLOW-UP ACTION HANDLERS
      case 'view_flight_details':
        this.addBotMessage({
          messageText: '📄 **Flight Details** - Detailed information for selected flights:\n\n• **AC302**: YVR-YYZ, ETD 14:30, Status: DELAYED\n• **AC456**: YVR-LAX, ETD 15:45, Status: DELAYED\n• **AC789**: YVR-ORD, ETD 16:20, Status: ON_TIME',
          actions: [
            {
              id: 'check_passenger_impact',
              label: 'Check Passenger Impact',
              type: 'primary',
              action: 'check_passenger_impact',
            },
            {
              id: 'view_crew_assignment',
              label: 'View Crew Assignment',
              type: 'secondary',
              action: 'show_crew_status',
            },
          ],
          confidence: 1,
        });
        break;

      case 'view_disruption_details':
        this.addBotMessage({
          messageText: '🔍 **Disruption Details** - In-depth analysis of current disruptions:\n\n• **Weather**: Thunderstorms affecting YVR departures\n• **Crew**: FO unavailable for AC302, replacement in progress',
          actions: [
            {
              id: 'monitor_weather',
              label: 'Monitor Weather',
              type: 'primary',
              action: 'check_weather_updates',
            },
            {
              id: 'resolve_crew',
              label: 'Resolve Crew Issue',
              type: 'secondary',
              action: 'find_replacement',
            },
          ],
          confidence: 1,
        });
        break;

      case 'view_detailed_weather':
        this.addBotMessage({
          messageText: '🌦️ **Detailed Weather Report** - Comprehensive weather analysis:\n\n• **Current**: Clear conditions at YVR\n• **Forecast**: Thunderstorms 18:00-20:00\n• **Impact**: Potential delays for 3 departures',
          actions: [
            {
              id: 'check_airport_weather',
              label: 'Check Airport Weather',
              type: 'primary',
              action: 'check_airport_weather',
            },
            {
              id: 'assess_weather_delays',
              label: 'Assess Weather Delays',
              type: 'secondary',
              action: 'assess_weather_delays',
            },
          ],
          confidence: 1,
        });
        break;

      case 'check_airport_weather':
        this.addBotMessage({
          messageText: '🏢 **Airport Weather Conditions** - Detailed airport-specific weather:\n\n• **YVR**: Clear, 10+ mile visibility\n• **YYZ**: Partly cloudy, 8 mile visibility\n• **LAX**: Clear, 15+ mile visibility',
          actions: [
            {
              id: 'check_departure_weather',
              label: 'Check Departure Weather',
              type: 'primary',
              action: 'check_departure_weather',
            },
            {
              id: 'check_arrival_weather',
              label: 'Check Arrival Weather',
              type: 'secondary',
              action: 'check_arrival_weather',
            },
          ],
          confidence: 1,
        });
        break;

      case 'assess_weather_delays':
        this.addBotMessage({
          messageText: '⏰ **Weather Delay Assessment** - Impact analysis for current weather:\n\n• **Potential Delays**: 3 flights affected\n• **Average Delay**: 45 minutes\n• **Passenger Impact**: 492 passengers',
          actions: [
            {
              id: 'notify_passengers',
              label: 'Notify Passengers',
              type: 'primary',
              action: 'notify_passengers',
            },
            {
              id: 'adjust_schedules',
              label: 'Adjust Schedules',
              type: 'secondary',
              action: 'adjust_schedule',
            },
          ],
          confidence: 1,
        });
        break;

      case 'check_passenger_impact':
        this.addBotMessage({
          messageText: '👥 **Passenger Impact Analysis** - Detailed passenger information:\n\n• **Total Affected**: 492 passengers\n• **Connections at Risk**: 23 passengers\n• **Estimated Delay**: 45 minutes average',
          actions: [
            {
              id: 'notify_passengers',
              label: 'Notify Passengers',
              type: 'primary',
              action: 'notify_passengers',
            },
            {
              id: 'arrange_alternatives',
              label: 'Arrange Alternatives',
              type: 'secondary',
              action: 'arrange_alternatives',
            },
          ],
          confidence: 1,
        });
        break;

      case 'arrange_alternatives':
        this.addBotMessage({
          messageText: '🔄 **Alternative Arrangements** - Options for affected passengers:\n\n• **Rebooking**: Available on later flights\n• **Hotel**: Accommodation for overnight delays\n• **Meal Vouchers**: Provided for delays >2 hours',
          actions: [
            {
              id: 'process_rebooking',
              label: 'Process Rebooking',
              type: 'primary',
              action: 'process_rebooking',
            },
            {
              id: 'arrange_accommodation',
              label: 'Arrange Accommodation',
              type: 'secondary',
              action: 'arrange_accommodation',
            },
          ],
          confidence: 1,
        });
        break;

      case 'process_rebooking':
        this.addBotMessage({
          messageText: '✅ **Rebooking Processed** - Passenger rebooking completed:\n\n• **Rebooked**: 15 passengers on later flights\n• **Confirmed**: All passengers notified\n• **Status**: Complete',
          actions: [
            {
              id: 'confirm_rebooking',
              label: 'Confirm Rebooking',
              type: 'primary',
              action: 'confirm_rebooking',
            },
          ],
          confidence: 1,
        });
        break;

      case 'arrange_accommodation':
        this.addBotMessage({
          messageText: '🏨 **Accommodation Arranged** - Hotel bookings for delayed passengers:\n\n• **Hotel**: Airport Marriott\n• **Rooms**: 8 rooms reserved\n• **Passengers**: 16 passengers accommodated',
          actions: [
            {
              id: 'confirm_accommodation',
              label: 'Confirm Accommodation',
              type: 'primary',
              action: 'confirm_accommodation',
            },
          ],
          confidence: 1,
        });
        break;

      case 'check_departure_weather':
        this.addBotMessage({
          messageText: '🛫 **Departure Weather Check** - Weather conditions for departures:\n\n• **YVR**: Clear, good visibility\n• **Forecast**: Thunderstorms possible 18:00-20:00\n• **Recommendation**: Normal operations until 18:00',
          actions: [
            {
              id: 'monitor_departures',
              label: 'Monitor Departures',
              type: 'primary',
              action: 'monitor_departures',
            },
          ],
          confidence: 1,
        });
        break;

      case 'check_arrival_weather':
        this.addBotMessage({
          messageText: '🛬 **Arrival Weather Check** - Weather conditions for arrivals:\n\n• **YYZ**: Partly cloudy, good conditions\n• **LAX**: Clear, excellent conditions\n• **ORD**: Light rain, good conditions',
          actions: [
            {
              id: 'monitor_arrivals',
              label: 'Monitor Arrivals',
              type: 'primary',
              action: 'monitor_arrivals',
            },
          ],
          confidence: 1,
        });
        break;

      case 'monitor_departures':
        this.addBotMessage({
          messageText: '👁️ **Departure Monitoring Active** - Continuous monitoring of departure weather conditions initiated.',
          actions: [],
          confidence: 1,
        });
        break;

      case 'monitor_arrivals':
        this.addBotMessage({
          messageText: '👁️ **Arrival Monitoring Active** - Continuous monitoring of arrival weather conditions initiated.',
          actions: [],
          confidence: 1,
        });
        break;

      case 'confirm_rebooking':
        this.addBotMessage({
          messageText: '✅ **Rebooking Confirmed** - All passenger rebookings have been confirmed and notifications sent.',
          actions: [],
          confidence: 1,
        });
        break;

      case 'confirm_accommodation':
        this.addBotMessage({
          messageText: '✅ **Accommodation Confirmed** - Hotel arrangements have been confirmed for all affected passengers.',
          actions: [],
          confidence: 1,
        });
        break;

      // NEW ACTION HANDLERS FOR ADDITIONAL BUTTONS
      case 'select_aircraft':
        this.addBotMessage({
          messageText: '✅ **Aircraft Selected** - Tail C-GACB has been selected for AC302. Swap process initiated.',
          actions: [
            {
              id: 'execute_swap',
              label: 'Execute Swap',
              type: 'primary',
              action: 'execute_swap',
            },
            {
              id: 'review_swap_plan',
              label: 'Review Swap Plan',
              type: 'secondary',
              action: 'review_swap_plan',
            },
          ],
          confidence: 1,
        });
        break;

      case 'check_aircraft_details':
        this.addBotMessage({
          messageText: '📋 **Aircraft Details** - Detailed information for selected aircraft:\n\n• **Tail C-GACB**: B737-800, 2,847 flight hours\n• **Last Maintenance**: 2 days ago\n• **Next Check**: 150 hours',
          actions: [
            {
              id: 'view_maintenance_history',
              label: 'View Maintenance History',
              type: 'primary',
              action: 'view_maintenance_history',
            },
            {
              id: 'check_aircraft_availability',
              label: 'Check Availability',
              type: 'secondary',
              action: 'check_aircraft_availability',
            },
          ],
          confidence: 1,
        });
        break;

      case 'execute_swap':
        this.addBotMessage({
          messageText: '🚀 **Aircraft Swap Executed** - AC302 now assigned to Tail C-GACB. New departure time: 16:15.',
          actions: [
            {
              id: 'confirm_swap',
              label: 'Confirm Swap',
              type: 'primary',
              action: 'confirm_swap',
            },
            {
              id: 'update_passengers',
              label: 'Update Passengers',
              type: 'secondary',
              action: 'notify_passengers',
            },
          ],
          confidence: 1,
        });
        break;

      case 'confirm_swap':
        this.addBotMessage({
          messageText: '✅ **Swap Confirmed** - Aircraft swap has been confirmed and all systems updated.',
          actions: [],
          confidence: 1,
        });
        break;

      case 'review_swap_plan':
        this.addBotMessage({
          messageText: '📋 **Swap Plan Review** - Detailed review of the aircraft swap plan for AC302.',
          actions: [
            {
              id: 'execute_swap',
              label: 'Execute Swap',
              type: 'primary',
              action: 'execute_swap',
            },
            {
              id: 'modify_swap_plan',
              label: 'Modify Plan',
              type: 'secondary',
              action: 'modify_swap_plan',
            },
          ],
          confidence: 1,
        });
        break;

      case 'analyze_trends':
        this.addBotMessage({
          messageText: '📈 **Trend Analysis** - Analyzing operational trends and patterns:\n\n• **Performance**: Declining trend over past week\n• **Weather Impact**: Significant correlation with delays\n• **Crew Availability**: Stable but decreasing',
          actions: [
            {
              id: 'view_trend_details',
              label: 'View Trend Details',
              type: 'primary',
              action: 'view_trend_details',
            },
            {
              id: 'generate_forecast',
              label: 'Generate Forecast',
              type: 'secondary',
              action: 'generate_forecast',
            },
          ],
          confidence: 1,
        });
        break;

      case 'view_trend_details':
        this.addBotMessage({
          messageText: `📊 **Detailed Trend Analysis**\n\n**Performance Metrics (7-day trend):**\n• **On-Time Performance**: 89.2% → 87.8% (↓1.4%)\n• **Average Delay**: 12.5min → 15.7min (↑3.2min)\n• **Cancellation Rate**: 0.8% → 1.2% (↑0.4%)\n\n**Weather Correlation Analysis:**\n• **High Impact Days**: 3 days with >20min delays\n• **Weather Factor**: 65% of delays weather-related\n• **Peak Hours**: 14:00-18:00 most affected\n\n**Crew Availability Trends:**\n• **Standby Pool**: 12 → 8 available crew\n• **Fatigue Risk**: 15% → 22% increase\n• **Base Coverage**: YVR stable, YYZ declining\n\n**Operational Insights:**\n• Weather patterns show seasonal correlation\n• Crew scheduling needs optimization\n• Peak hour capacity constraints identified`,
          actions: [
            {
              id: 'export_trend_report',
              label: 'Export Trend Report',
              type: 'primary',
              action: 'export_trend_report',
            },
            {
              id: 'schedule_optimization',
              label: 'Schedule Optimization',
              type: 'secondary',
              action: 'schedule_optimization',
            },
          ],
          confidence: 1,
        });
        break;

      case 'generate_forecast':
        this.addBotMessage({
          messageText: `🔮 **Operational Forecast Generated**\n\n**Next 7 Days Prediction:**\n• **On-Time Performance**: 86.5% (±2.1%)\n• **Average Delay**: 16.8min (±4.2min)\n• **Cancellation Risk**: 1.8% (±0.6%)\n\n**Weather Forecast Impact:**\n• **Day 2-3**: Thunderstorm risk (High delay probability)\n• **Day 5-6**: Clear conditions (Optimal performance)\n• **Day 7**: Fog potential (Moderate delays)\n\n**Crew Availability Forecast:**\n• **Standby Pool**: 6-9 available crew\n• **Fatigue Risk**: 18-25% range\n• **Critical Period**: Day 4-5 (Low availability)\n\n**Recommended Actions:**\n• Pre-position standby crew for Day 2-3\n• Optimize Day 5-6 for catch-up operations\n• Monitor fog conditions Day 7\n• Consider crew rotation adjustments\n\n**Confidence Level**: 78% (Based on historical patterns + weather data)`,
          actions: [
            {
              id: 'apply_forecast_recommendations',
              label: 'Apply Forecast Recommendations',
              type: 'primary',
              action: 'apply_forecast_recommendations',
            },
            {
              id: 'export_forecast_report',
              label: 'Export Forecast Report',
              type: 'secondary',
              action: 'export_forecast_report',
            },
          ],
          confidence: 1,
        });
        break;

      case 'view_detailed_metrics':
        this.addBotMessage({
          messageText: '📊 **Detailed Metrics** - Comprehensive performance metrics and KPIs:\n\n• **On-time Performance**: 82% (target: 85%)\n• **Average Delay**: 31 minutes (target: <30 min)\n• **Customer Satisfaction**: 4.2/5',
          actions: [
            {
              id: 'drill_down_metrics',
              label: 'Drill Down Metrics',
              type: 'primary',
              action: 'drill_down_metrics',
            },
            {
              id: 'compare_periods',
              label: 'Compare Periods',
              type: 'secondary',
              action: 'compare_periods',
            },
          ],
          confidence: 1,
        });
        break;

      case 'view_maintenance_details':
        this.addBotMessage({
          messageText: '🔧 **Maintenance Details** - Detailed maintenance information:\n\n• **Active Issues**: 1 minor hydraulic leak\n• **Scheduled**: 2 A-checks this week\n• **Compliance**: 100% up to date',
          actions: [
            {
              id: 'schedule_maintenance',
              label: 'Schedule Maintenance',
              type: 'primary',
              action: 'schedule_maintenance',
            },
            {
              id: 'view_maintenance_calendar',
              label: 'View Calendar',
              type: 'secondary',
              action: 'view_maintenance_calendar',
            },
          ],
          confidence: 1,
        });
        break;

      case 'schedule_maintenance':
        this.addBotMessage({
          messageText: '📅 **Maintenance Scheduling** - Scheduling maintenance for aircraft:\n\n• **Tail C-GACD**: A-check scheduled for tomorrow\n• **Duration**: 8 hours\n• **Impact**: No flight disruptions',
          actions: [
            {
              id: 'confirm_maintenance',
              label: 'Confirm Schedule',
              type: 'primary',
              action: 'confirm_maintenance',
            },
            {
              id: 'reschedule_maintenance',
              label: 'Reschedule',
              type: 'secondary',
              action: 'reschedule_maintenance',
            },
          ],
          confidence: 1,
        });
        break;

      case 'check_maintenance_history':
        this.addBotMessage({
          messageText: '📚 **Maintenance History** - Historical maintenance records:\n\n• **Last 30 Days**: 12 maintenance events\n• **Average Duration**: 4.5 hours\n• **Compliance Rate**: 98%',
          actions: [
            {
              id: 'view_specific_history',
              label: 'View Specific History',
              type: 'primary',
              action: 'view_specific_history',
            },
            {
              id: 'export_history',
              label: 'Export History',
              type: 'secondary',
              action: 'export_report',
            },
          ],
          confidence: 1,
        });
        break;

      case 'download_report':
        this.addBotMessage({
          messageText: '💾 **Report Downloaded** - Operational report has been downloaded to your device.',
          actions: [],
          confidence: 1,
        });
        break;

      case 'email_report':
        this.addBotMessage({
          messageText: '📧 **Report Emailed** - Operational report has been sent to stakeholders.',
          actions: [],
          confidence: 1,
        });
        break;

      case 'schedule_reports':
        this.addBotMessage({
          messageText: '⏰ **Report Scheduling** - Setting up automated report generation:\n\n• **Frequency**: Daily at 06:00\n• **Recipients**: Operations team\n• **Format**: PDF with executive summary',
          actions: [
            {
              id: 'confirm_schedule',
              label: 'Confirm Schedule',
              type: 'primary',
              action: 'confirm_schedule',
            },
            {
              id: 'modify_schedule',
              label: 'Modify Schedule',
              type: 'secondary',
              action: 'modify_schedule',
            },
          ],
          confidence: 1,
        });
        break;

      case 'view_updated_data':
        this.addBotMessage({
          messageText: '👀 **Updated Data View** - Latest operational data refreshed and available for review.',
          actions: [],
          confidence: 1,
        });
        break;

      case 'schedule_auto_refresh':
        this.addBotMessage({
          messageText: '⏰ **Auto Refresh Scheduled** - Data will refresh automatically every 5 minutes.',
          actions: [],
          confidence: 1,
        });
        break;

      case 'check_data_sources':
        this.addBotMessage({
          messageText: '🔗 **Data Sources Check** - All 8 data sources are connected and functioning properly.',
          actions: [],
          confidence: 1,
        });
        break;

      case 'apply_plan':
        // Create a dummy plan and apply it
        const dummyPlan: AppliedPlan = {
          id: `plan-${Date.now()}`,
          name: 'Plan A: Crew Replacement',
          description: 'Assign standby FO to replace unavailable crew member',
          appliedAt: new Date(),
          status: 'pending',
          affectedFlights: ['AC302'],
          affectedCrews: ['FO-1247'],
          changes: {
            flightStatus: 'BOARDING',
            crewAssignments: {
              'FO-1247': ['AC302']
            }
          }
        };

        // Generate transcript directly
        const transcript = store.simulatePlan(dummyPlan.id, dummyPlan.name);

        // Add the plan to applied plans first
        store.addAppliedPlan(dummyPlan);

        // Add the plan to applied plans
        store.addConversationMessage({
          role: 'assistant',
          content: `🚀 **Applying Plan A: Crew Replacement**\n\nExecuting crew assignment and schedule adjustments...`,
        });

        // Add the success message with transcript
        store.addConversationMessage({
          role: 'assistant',
          content: `✅ **Plan Applied Successfully**\n\n**${dummyPlan.name}** has been executed. The following integration webhooks would be triggered in a real Stratosphere deployment:`,
          transcript: transcript
        });

        // Apply the plan changes
        store.applyPlan(dummyPlan.id);
        break;

      case 'test_transcript':
        // Direct transcript test - no plan needed
        const testTranscript = store.simulatePlan('test-plan', 'Test Plan: Crew Replacement');
        
        store.addConversationMessage({
          role: 'assistant',
          content: `✅ **Test Transcript Generated**\n\nThis shows what webhook calls would be made in a real Stratosphere integration:`,
          transcript: testTranscript
        });
        break;

      case 'maintenance_hold':
        // Maintenance Hold integration story
        const maintenanceTranscript = store.simulatePlan('maintenance-hold', 'Maintenance Hold: MRO + Tail Integration');
        
        store.addConversationMessage({
          role: 'assistant',
          content: `🔧 **Maintenance Hold Options Generated**\n\n**MRO Integration:** Maintenance item flagged due in 6 hours\n**Tail Swap Options:** Available aircraft with sufficient maintenance buffer\n**Integration Sources:** MRO, Tail Management\n\nSimulated webhook calls for maintenance deferral request:`,
          transcript: maintenanceTranscript
        });
        break;

      case 'crew_sick_call':
        // Crew Sick Call integration story
        const crewSickTranscript = store.simulatePlan('crew-sick-call', 'Crew Sick Call: CrewSys + Reserve Pool Integration');
        
        store.addConversationMessage({
          role: 'assistant',
          content: `👨‍✈️ **Crew Sick Call Options Generated**\n\n**CrewSys Integration:** Crew member reports sick\n**Reserve Pool Options:** Available standby crew with proper qualifications\n**Integration Sources:** CrewSys, Reserve Pool\n\nSimulated webhook calls for crew reassignment:`,
          transcript: crewSickTranscript
        });
        break;

      case 'customer_api_hook':
        // Customer API Hook integration story
        const customerApiTranscript = store.simulatePlan('customer-api-hook', 'Customer API Hook: Proprietary Source Mapping');
        
        store.addConversationMessage({
          role: 'assistant',
          content: `🔗 **Customer API Hook Generated**\n\n**Proprietary Integration:** Customer's passenger preference system\n**Source Mapping:** Maps proprietary data to standard crew assignments\n**Integration Sources:** CustomerAPI, PassengerPrefs\n\nSimulated webhook calls for customer preference updates:`,
          transcript: customerApiTranscript
        });
        break;

      case 'weather_lens_toggle':
        // Weather Lens Toggle integration story
        const weatherTranscript = store.simulatePlan('weather-lens-toggle', 'Weather Lens Toggle: Multi-source Integration');
        
        store.addConversationMessage({
          role: 'assistant',
          content: `🌤️ **Weather Lens Toggle Generated**\n\n**Multi-source Integration:** Weather + FlightOps + CrewSys\n**Lens Toggle:** Weather source disabled - suggestions limited\n**Integration Sources:** Weather, FlightOps, CrewSys\n\nSimulated webhook calls for weather alerts:`,
          transcript: weatherTranscript
        });
        break;

      default:
        this.addBotMessage({
          messageText: `Processing ${actionId.replace('_', ' ')}... Please wait while I gather the information.`,
          actions: [],
          confidence: 1,
        });
    }
  }
}

// Create singleton instance
export const intentHandler = new IntentHandler();
