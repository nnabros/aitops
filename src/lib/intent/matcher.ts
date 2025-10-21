import { IntentResponse, ParsedIntent } from './types';
import { INTENT_PATTERNS, ENTITY_PATTERNS } from './patterns';

export class IntentMatcher {
  private patterns = INTENT_PATTERNS;
  private entityPatterns = ENTITY_PATTERNS;

  /**
   * Parse user input and extract intent with entities
   */
  parseIntent(input: string): ParsedIntent | null {
    const normalizedInput = input.toLowerCase().trim();
    
    let bestMatch: ParsedIntent | null = null;
    let highestConfidence = 0;

    // Check each intent pattern
    for (const pattern of this.patterns) {
      let confidence = 0;
      let matches = 0;

      // Check keyword matches
      for (const keyword of pattern.keywords) {
        if (normalizedInput.includes(keyword.toLowerCase())) {
          confidence += 0.3;
          matches++;
        }
      }

      // Check synonym matches
      for (const synonym of pattern.synonyms) {
        if (normalizedInput.includes(synonym.toLowerCase())) {
          confidence += 0.4;
          matches++;
        }
      }

      // Check regex pattern matches
      for (const regex of pattern.patterns) {
        if (regex.test(input)) {
          confidence += 0.5;
          matches++;
        }
      }

      // Apply base confidence if we have matches
      if (matches > 0) {
        confidence = Math.min(confidence + pattern.confidence, 1.0);
        
        if (confidence > highestConfidence) {
          highestConfidence = confidence;
          bestMatch = {
            intent: pattern.intent,
            confidence,
            entities: this.extractEntities(input),
          };
        }
      }
    }

    return bestMatch;
  }

  /**
   * Extract entities from input text
   */
  private extractEntities(input: string): ParsedIntent['entities'] {
    const entities: ParsedIntent['entities'] = {};

    // Extract flight number
    for (const pattern of this.entityPatterns.flightNumber) {
      const match = input.match(pattern);
      if (match) {
        entities.flightNumber = match[0].toUpperCase();
        break;
      }
    }

    // Extract crew member
    for (const pattern of this.entityPatterns.crewMember) {
      const match = input.match(pattern);
      if (match) {
        entities.crewMember = match[1];
        break;
      }
    }

    // Extract aircraft type
    for (const pattern of this.entityPatterns.aircraftType) {
      const match = input.match(pattern);
      if (match) {
        entities.aircraftType = match[0].toUpperCase();
        break;
      }
    }

    // Extract time frame
    for (const pattern of this.entityPatterns.timeFrame) {
      const match = input.match(pattern);
      if (match) {
        entities.timeFrame = match[0].toLowerCase();
        break;
      }
    }

    // Extract location
    for (const pattern of this.entityPatterns.location) {
      const match = input.match(pattern);
      if (match) {
        entities.location = match[1].toUpperCase();
        break;
      }
    }

    return entities;
  }

  /**
   * Generate response based on parsed intent
   */
  generateResponse(parsedIntent: ParsedIntent, contextCarryover?: string): IntentResponse {
    const { intent, entities, confidence } = parsedIntent;

    switch (intent) {
      case 'SHOW_IMPACT':
        return this.generateShowImpactResponse(entities, contextCarryover);
      
      case 'CHECK_CREW_LEGALITY':
        return this.generateCrewLegalityResponse(entities, contextCarryover);
      
      case 'RECOVER_FLIGHT':
        return this.generateRecoverFlightResponse(entities, contextCarryover);
      
      case 'TAIL_ASSIGNMENT':
        return this.generateTailAssignmentResponse(entities, contextCarryover);
      
      case 'HISTORICAL_COMPARE':
        return this.generateHistoricalCompareResponse(entities, contextCarryover);
      
      case 'OPS_SUMMARY':
        return this.generateOpsSummaryResponse(entities, contextCarryover);
      
      case 'TEST_TRANSCRIPT':
        return this.generateTestTranscriptResponse();
      
      case 'MAINTENANCE_HOLD':
        return this.generateMaintenanceHoldResponse();
      
      case 'CREW_SICK_CALL':
        return this.generateCrewSickCallResponse();
      
      case 'CUSTOMER_API_HOOK':
        return this.generateCustomerApiHookResponse();
      
      case 'WEATHER_LENS_TOGGLE':
        return this.generateWeatherLensToggleResponse();
      
      case 'CITY_WEATHER':
        return this.generateCityWeatherResponse(entities);
      
      default:
        return {
          messageText: "I didn't understand that request. Could you rephrase?",
          actions: [
            {
              id: 'help',
              label: 'Show Help',
              type: 'secondary',
              action: 'show_help',
            },
          ],
          confidence: 0,
        };
    }
  }

  private generateShowImpactResponse(_entities: ParsedIntent['entities'], contextCarryover?: string): IntentResponse {
    const flightRef = _entities.flightNumber ? ` for ${_entities.flightNumber}` : '';
    
    let contextPrefix = '';
    if (contextCarryover === 'applied_plan') {
      contextPrefix = 'Since you applied the previous plan, here\'s the updated impact analysis:\n\n';
    } else if (contextCarryover === 'plan_a_context') {
      contextPrefix = 'Following up on Plan A from our previous discussion:\n\n';
    }
    
    return {
      messageText: `${contextPrefix}**Impact Analysis${flightRef}**\n\n• **Plan A:** Crew replacement (45min delay, low risk)\n• **Plan B:** Schedule adjustment (2hr delay, medium risk)\n• **Plan C:** Aircraft swap (1.5hr delay, high complexity)\n\n*Because we need to minimize passenger disruption while ensuring crew legality.*`,
      actions: [
        {
          id: 'show_impact',
          label: 'Show Impact Details',
          type: 'primary',
          action: 'open_drawer',
          data: { type: 'impact' },
        },
        {
          id: 'apply_plan_a',
          label: 'Apply Plan A',
          type: 'secondary',
          action: 'apply_plan',
        },
      ],
      visuals: {
        cardType: 'impact',
        dataSelector: 'flight_impact',
        title: 'Impact Analysis',
      },
      confidence: 0.9,
    };
  }

  private generateCrewLegalityResponse(_entities: ParsedIntent['entities'], contextCarryover?: string): IntentResponse {
    return {
      messageText: `**Crew Legality Check**\n\n• **Plan A:** Current crew legal (7.2/14hrs duty) ✅\n• **Plan B:** Standby crew available (3.1/14hrs duty) ✅\n• **Plan C:** Reposition crew (2.5hr delay, 8.8/14hrs duty) ⚠️\n\n*So that we maintain safety compliance while minimizing operational disruption.*`,
      actions: [
        {
          id: 'show_crew_status',
          label: 'Show Crew Details',
          type: 'primary',
          action: 'open_drawer',
          data: { type: 'crew' },
        },
        {
          id: 'apply_plan_a',
          label: 'Apply Plan A',
          type: 'secondary',
          action: 'apply_plan',
        },
      ],
      visuals: {
        cardType: 'crew',
        dataSelector: 'crew_legality',
        title: 'Crew Legality Status',
      },
      confidence: 0.9,
    };
  }

  private generateRecoverFlightResponse(entities: ParsedIntent['entities']): IntentResponse {
    const flightRef = entities.flightNumber ? ` ${entities.flightNumber}` : '';
    const crewRef = entities.crewMember ? ` (${entities.crewMember})` : '';
    
    return {
      messageText: `I understand we've lost crew${crewRef} for${flightRef}. I'll help you find replacement crew and adjust the schedule to minimize disruption.`,
      actions: [
        {
          id: 'find_replacement',
          label: 'Find Replacement Crew',
          type: 'primary',
          action: 'find_replacement',
          data: { flightNumber: entities.flightNumber },
        },
        {
          id: 'adjust_schedule',
          label: 'Adjust Schedule',
          type: 'secondary',
          action: 'adjust_schedule',
        },
        {
          id: 'show_impact',
          label: 'Show Impact',
          type: 'secondary',
          action: 'open_drawer',
          data: { type: 'impact' },
        },
      ],
      visuals: {
        cardType: 'plan',
        dataSelector: 'recovery_plan',
        title: 'Flight Recovery Plan',
      },
      confidence: 0.95,
    };
  }

  private generateTailAssignmentResponse(_entities: ParsedIntent['entities']): IntentResponse {
    return {
      messageText: 'I\'ll help you with aircraft assignment and tail swaps. This includes checking maintenance schedules, availability, and route compatibility.',
      actions: [
        {
          id: 'show_available_tails',
          label: 'Show Available Tails',
          type: 'primary',
          action: 'show_available_tails',
        },
        {
          id: 'check_maintenance',
          label: 'Check Maintenance',
          type: 'secondary',
          action: 'check_maintenance',
        },
        {
          id: 'plan_swap',
          label: 'Plan Tail Swap',
          type: 'secondary',
          action: 'plan_swap',
        },
      ],
      visuals: {
        cardType: 'details',
        dataSelector: 'tail_assignments',
        title: 'Aircraft Assignment',
      },
      confidence: 0.9,
    };
  }

  private generateHistoricalCompareResponse(entities: ParsedIntent['entities']): IntentResponse {
    const timeRef = entities.timeFrame ? ` ${entities.timeFrame}` : ' historical data';
    
    return {
      messageText: `I'll compare current operations with${timeRef}. This will help identify trends and performance patterns.`,
      actions: [
        {
          id: 'show_comparison',
          label: 'Show Comparison',
          type: 'primary',
          action: 'open_drawer',
          data: { type: 'details' },
        },
        {
          id: 'export_report',
          label: 'Export Report',
          type: 'secondary',
          action: 'export_report',
        },
      ],
      visuals: {
        cardType: 'details',
        dataSelector: 'historical_comparison',
        title: 'Historical Comparison',
      },
      confidence: 0.9,
    };
  }

  private generateOpsSummaryResponse(_entities: ParsedIntent['entities']): IntentResponse {
    return {
      messageText: 'Here\'s your current operations summary including flight status, crew assignments, and active disruptions.',
      actions: [
        {
          id: 'show_summary',
          label: 'Show Full Summary',
          type: 'primary',
          action: 'open_drawer',
          data: { type: 'summary' },
        },
        {
          id: 'refresh_data',
          label: 'Refresh Data',
          type: 'secondary',
          action: 'refresh_data',
        },
      ],
      visuals: {
        cardType: 'summary',
        dataSelector: 'ops_summary',
        title: 'Operations Summary',
      },
      confidence: 0.8,
    };
  }

  private generateTestTranscriptResponse(): IntentResponse {
    return {
      messageText: `🧪 **Integration Transcript Test**\n\nThis is a test of the webhook transcript feature. Click "Test Transcript" to see simulated integration webhooks.`,
      actions: [
        {
          id: 'test_transcript',
          label: 'Test Transcript',
          type: 'primary',
          action: 'test_transcript',
        },
      ],
      confidence: 0.95,
    };
  }

  private generateCrewSickCallResponse(): IntentResponse {
    return {
      messageText: `👨‍✈️ **Crew Sick Call Integration Story**\n\n**CrewSys + Reserve Pool Integration Scenario:**\n• Crew member reports sick\n• Stratosphere offers swap vs. reserve options\n• Shows simulated POST /webhooks/crew-reassign\n\n**Integration Sources:** CrewSys, Reserve Pool\n**Webhook:** /webhooks/crew-reassign`,
      actions: [
        {
          id: 'offer_crew_swap',
          label: 'Offer Crew Swap',
          type: 'primary',
          action: 'crew_sick_call',
        },
        {
          id: 'assign_reserve_crew',
          label: 'Assign Reserve Crew',
          type: 'secondary',
          action: 'assign_reserve',
        },
      ],
      confidence: 0.95,
    };
  }

  private generateMaintenanceHoldResponse(): IntentResponse {
    return {
      messageText: `🔧 **Maintenance Hold Integration Story**\n\n**MRO + Tail Integration Scenario:**\n• MRO system flags maintenance item due in 6 hours\n• Stratosphere suggests tail swap options\n• Shows simulated POST /webhooks/maint-defer-request\n\n**Integration Sources:** MRO, Tail Management\n**Webhook:** /webhooks/maint-defer-request`,
      actions: [
        {
          id: 'show_maintenance_options',
          label: 'Show Maintenance Hold Options',
          type: 'primary',
          action: 'maintenance_hold',
        },
        {
          id: 'view_tail_swap',
          label: 'View Tail Swap Options',
          type: 'secondary',
          action: 'tail_assignment',
        },
      ],
      confidence: 0.95,
    };
  }

  private generateCustomerApiHookResponse(): IntentResponse {
    return {
      messageText: `🔗 **Customer API Hook Integration Story**\n\n**Proprietary Source Mapping Scenario:**\n• Customer's passenger preference system triggers crew accommodation request\n• Stratosphere maps proprietary data to standard crew assignments\n• Shows simulated POST /webhooks/customer-preference-update\n\n**Integration Sources:** CustomerAPI, PassengerPrefs\n**Webhook:** /webhooks/customer-preference-update`,
      actions: [
        {
          id: 'show_customer_api',
          label: 'Show Customer API Hook',
          type: 'primary',
          action: 'customer_api_hook',
        },
        {
          id: 'view_mapping',
          label: 'View Source Mapping',
          type: 'secondary',
          action: 'view_source_mapping',
        },
      ],
      confidence: 0.95,
    };
  }

  private generateCityWeatherResponse(entities: ParsedIntent['entities']): IntentResponse {
    // Extract city/airport code from the input
    const input = entities.rawInput || '';
    let cityCode = '';
    let cityName = '';
    
    if (input.toLowerCase().includes('yvr')) {
      cityCode = 'YVR';
      cityName = 'Vancouver';
    } else if (input.toLowerCase().includes('yyz')) {
      cityCode = 'YYZ';
      cityName = 'Toronto';
    } else if (input.toLowerCase().includes('sfo')) {
      cityCode = 'SFO';
      cityName = 'San Francisco';
    } else if (input.toLowerCase().includes('lax')) {
      cityCode = 'LAX';
      cityName = 'Los Angeles';
    } else if (input.toLowerCase().includes('jfk')) {
      cityCode = 'JFK';
      cityName = 'New York';
    } else {
      cityCode = 'YVR';
      cityName = 'Vancouver';
    }

    return {
      messageText: `🌤️ **${cityName} (${cityCode}) Weather Conditions**\n\n**Current Conditions:**\n• **Temperature**: 18°C (64°F)\n• **Conditions**: Partly Cloudy\n• **Visibility**: 10 miles\n• **Wind**: 12 mph NW\n• **Humidity**: 65%\n• **Pressure**: 29.92 inHg\n\n**Forecast (Next 6 Hours):**\n• **14:00**: 19°C, Partly Cloudy\n• **16:00**: 20°C, Mostly Sunny\n• **18:00**: 18°C, Cloudy\n• **20:00**: 16°C, Light Rain\n• **22:00**: 14°C, Rain\n• **00:00**: 12°C, Heavy Rain\n\n**Operational Impact:**\n• **Departure Delays**: Low risk (0-15 min)\n• **Arrival Delays**: Moderate risk (15-30 min)\n• **Runway Conditions**: Good\n• **De-icing**: Not required\n\n**Weather Alert**: Thunderstorm warning issued for 18:00-22:00. Expect moderate delays during peak hours.`,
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
        {
          id: 'assess_weather_delays',
          label: 'Assess Weather Delays',
          type: 'secondary',
          action: 'assess_weather_delays',
        },
      ],
      confidence: 0.95,
    };
  }

  private generateWeatherLensToggleResponse(): IntentResponse {
    return {
      messageText: `🌤️ **Weather Lens Toggle Integration Story**\n\n**Multi-source Weather Integration:**\n• Weather + FlightOps + CrewSys integration\n• Toggling Weather lens off limits suggestions\n• Shows how source filtering affects recommendations\n\n**Integration Sources:** Weather, FlightOps, CrewSys\n**Webhook:** /webhooks/weather-alert`,
      actions: [
        {
          id: 'toggle_weather_lens',
          label: 'Toggle Weather Lens Off',
          type: 'primary',
          action: 'weather_lens_toggle',
        },
        {
          id: 'show_weather_integration',
          label: 'Show Weather Integration',
          type: 'secondary',
          action: 'weather_integration',
        },
      ],
      confidence: 0.9,
    };
  }
}
