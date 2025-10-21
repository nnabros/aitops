// Intent engine types

export type IntentType = 
  | 'SHOW_IMPACT' 
  | 'CHECK_CREW_LEGALITY' 
  | 'RECOVER_FLIGHT' 
  | 'TAIL_ASSIGNMENT' 
  | 'HISTORICAL_COMPARE' 
  | 'OPS_SUMMARY'
  | 'CITY_WEATHER'
  | 'WEATHER_LENS_TOGGLE';

export interface IntentResponse {
  messageText: string;
  actions: ActionButton[];
  visuals?: VisualSpec;
  confidence: number;
}

export interface ActionButton {
  id: string;
  label: string;
  type: 'primary' | 'secondary' | 'danger';
  action: string;
  data?: Record<string, unknown>;
}

export interface VisualSpec {
  cardType: 'impact' | 'details' | 'crew' | 'weather' | 'plan' | 'summary';
  dataSelector: string;
  title: string;
}

export interface IntentPattern {
  keywords: string[];
  synonyms: string[];
  patterns: RegExp[];
  intent: IntentType;
  confidence: number;
}

export interface ParsedIntent {
  intent: IntentType;
  confidence: number;
  entities: {
    flightNumber?: string;
    crewMember?: string;
    aircraftType?: string;
    timeFrame?: string;
    location?: string;
  };
}

