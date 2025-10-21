import { IntentPattern } from './types';

// Intent patterns with keywords, synonyms, and regex patterns
export const INTENT_PATTERNS: IntentPattern[] = [
  {
    keywords: ['impact', 'effect', 'consequence', 'result'],
    synonyms: ['what happens', 'how does this affect', 'what is the impact'],
    patterns: [
      /impact/i,
      /what.*happens/i,
      /how.*affect/i,
      /consequence/i,
      /result.*of/i,
    ],
    intent: 'SHOW_IMPACT',
    confidence: 0.9,
  },
  {
    keywords: ['crew', 'legality', 'duty', 'hours', 'limit'],
    synonyms: ['crew legality', 'duty hours', 'crew limits', 'fatigue', 'rest'],
    patterns: [
      /crew.*legality/i,
      /duty.*hours/i,
      /crew.*limit/i,
      /fatigue/i,
      /rest.*requirement/i,
      /legal.*crew/i,
    ],
    intent: 'CHECK_CREW_LEGALITY',
    confidence: 0.9,
  },
  {
    keywords: ['lost', 'missing', 'sick', 'recover', 'replacement'],
    synonyms: ['lost fo', 'lost captain', 'crew sick', 'crew missing', 'find replacement'],
    patterns: [
      /lost.*fo/i,
      /lost.*captain/i,
      /crew.*sick/i,
      /crew.*missing/i,
      /find.*replacement/i,
      /recover.*flight/i,
      /we lost/i,
      /missing.*crew/i,
    ],
    intent: 'RECOVER_FLIGHT',
    confidence: 0.95,
  },
  {
    keywords: ['maintenance', 'hold', 'mro', 'defer', 'tail', 'swap'],
    synonyms: ['maintenance hold', 'mro flag', 'maintenance defer', 'tail swap options', 'show maintenance hold options'],
    patterns: [
      /show.*maintenance.*hold.*option/i,
      /maintenance.*hold.*option/i,
      /mro.*flag/i,
      /maintenance.*defer/i,
      /maintenance.*hold/i,
      /tail.*swap.*option/i,
    ],
    intent: 'MAINTENANCE_HOLD',
    confidence: 0.95,
  },
  {
    keywords: ['tail', 'aircraft', 'swap', 'assign', 'maint'],
    synonyms: ['tail swap', 'aircraft assignment', 'tail assignment', 'maintenance', 'maint'],
    patterns: [
      /tail.*swap/i,
      /aircraft.*assign/i,
      /tail.*assign/i,
      /maint.*due/i,
      /swap.*tail/i,
      /assign.*aircraft/i,
    ],
    intent: 'TAIL_ASSIGNMENT',
    confidence: 0.9,
  },
  {
    keywords: ['compare', 'historical', 'last week', 'yesterday', 'previous'],
    synonyms: ['compare last week', 'compare yesterday', 'historical compare', 'previous day'],
    patterns: [
      /compare.*last.*week/i,
      /compare.*yesterday/i,
      /historical.*compare/i,
      /previous.*day/i,
      /last.*week.*vs/i,
      /compare.*performance/i,
    ],
    intent: 'HISTORICAL_COMPARE',
    confidence: 0.9,
  },
  {
    keywords: ['summary', 'overview', 'status', 'current', 'today'],
    synonyms: ['ops summary', 'current status', 'today summary', 'overview', 'summary'],
    patterns: [
      /ops.*summary/i,
      /current.*status/i,
      /today.*summary/i,
      /overview/i,
      /summary/i,
      /what.*status/i,
    ],
    intent: 'OPS_SUMMARY',
    confidence: 0.8,
  },
  {
    keywords: ['customer', 'api', 'hook', 'proprietary', 'source', 'mapping'],
    synonyms: ['customer api hook', 'proprietary source', 'customer integration', 'api mapping'],
    patterns: [
      /customer.*api.*hook/i,
      /proprietary.*source/i,
      /customer.*integration/i,
      /api.*mapping/i,
      /show.*customer.*api/i,
    ],
    intent: 'CUSTOMER_API_HOOK',
    confidence: 0.95,
  },
  {
    keywords: ['weather', 'lens', 'toggle', 'off', 'limit', 'suggestion'],
    synonyms: ['weather lens off', 'toggle weather lens', 'weather integration', 'weather source'],
    patterns: [
      /weather.*lens.*off/i,
      /toggle.*weather.*lens/i,
      /weather.*integration/i,
      /weather.*source/i,
      /show.*weather.*integration/i,
    ],
    intent: 'WEATHER_LENS_TOGGLE',
    confidence: 0.9,
  },
  {
    keywords: ['test', 'transcript', 'webhook'],
    synonyms: ['test transcript', 'show webhook', 'test integration'],
    patterns: [
      /test.*transcript/i,
      /show.*webhook/i,
      /test.*integration/i,
    ],
    intent: 'TEST_TRANSCRIPT',
    confidence: 0.95,
  },
];

// Entity extraction patterns
export const ENTITY_PATTERNS = {
  flightNumber: [
    /AC\d{3,4}/gi,
    /[A-Z]{2,3}\d{3,4}/gi,
    /flight\s+([A-Z]{2,3}\d{3,4})/gi,
  ],
  crewMember: [
    /captain\s+([A-Z][a-z]+\s+[A-Z][a-z]+)/gi,
    /fo\s+([A-Z][a-z]+\s+[A-Z][a-z]+)/gi,
    /first\s+officer\s+([A-Z][a-z]+\s+[A-Z][a-z]+)/gi,
  ],
  aircraftType: [
    /B\d{3}/gi,
    /A\d{3}/gi,
    /Boeing\s+(\d{3})/gi,
    /Airbus\s+(\d{3})/gi,
  ],
  timeFrame: [
    /last\s+week/gi,
    /yesterday/gi,
    /today/gi,
    /this\s+morning/gi,
    /last\s+night/gi,
  ],
  location: [
    /at\s+([A-Z]{3,4})/gi,
    /from\s+([A-Z]{3,4})/gi,
    /to\s+([A-Z]{3,4})/gi,
  ],
};
