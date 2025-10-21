# Intent Engine Documentation

## Overview

The Intent Engine is a lightweight, rule-based system that maps user text input to operational intents in the Day-of-Ops Cockpit. It provides structured responses with actionable buttons and optional visual components.

## Architecture

### Core Components

1. **IntentMatcher** (`matcher.ts`) - Parses user input and extracts intents with entities
2. **IntentHandler** (`handler.ts`) - Processes intents and manages chat interactions
3. **Patterns** (`patterns.ts`) - Defines keyword patterns and entity extraction rules
4. **Types** (`types.ts`) - TypeScript interfaces for all intent-related data structures

### Intent Types

The engine recognizes six main operational intents:

- **SHOW_IMPACT** - Analyze operational impact of disruptions
- **CHECK_CREW_LEGALITY** - Verify crew duty hours and legal status
- **RECOVER_FLIGHT** - Handle crew shortages and flight recovery
- **TAIL_ASSIGNMENT** - Manage aircraft assignments and swaps
- **HISTORICAL_COMPARE** - Compare current operations with historical data
- **OPS_SUMMARY** - Provide operational status overview

## Usage

### Basic Usage

```typescript
import { intentHandler } from '@/lib/intent';

// Handle user input
intentHandler.handleUserText("we lost FO on AC302");
```

### Direct Intent Matching

```typescript
import { IntentMatcher } from '@/lib/intent';

const matcher = new IntentMatcher();
const parsedIntent = matcher.parseIntent("check crew legality");
const response = matcher.generateResponse(parsedIntent);
```

## Intent Patterns

### Keyword Matching

Each intent has associated keywords, synonyms, and regex patterns:

```typescript
{
  keywords: ['lost', 'missing', 'sick', 'recover', 'replacement'],
  synonyms: ['lost fo', 'lost captain', 'crew sick', 'crew missing'],
  patterns: [/lost.*fo/i, /crew.*sick/i, /find.*replacement/i],
  intent: 'RECOVER_FLIGHT',
  confidence: 0.95,
}
```

### Entity Extraction

The engine extracts entities from user input:

- **Flight Numbers**: AC302, UA123, etc.
- **Crew Members**: Captain Smith, FO Johnson
- **Aircraft Types**: B737, A321, etc.
- **Time Frames**: last week, yesterday, today
- **Locations**: YVR, LAX, etc.

## Response Structure

Each intent generates a structured response:

```typescript
interface IntentResponse {
  messageText: string;           // Human-readable response
  actions: ActionButton[];       // Actionable buttons
  visuals?: VisualSpec;          // Optional visual component
  confidence: number;            // Match confidence (0-1)
}
```

### Action Buttons

```typescript
interface ActionButton {
  id: string;
  label: string;
  type: 'primary' | 'secondary' | 'danger';
  action: string;
  data?: Record<string, unknown>;
}
```

### Visual Specifications

```typescript
interface VisualSpec {
  cardType: 'impact' | 'details' | 'crew' | 'weather' | 'plan' | 'summary';
  dataSelector: string;
  title: string;
}
```

## Example Interactions

### Crew Recovery Scenario

**Input**: "we lost FO on AC302"

**Intent**: RECOVER_FLIGHT (95% confidence)

**Entities**:
- flightNumber: "AC302"
- crewMember: "FO"

**Response**:
```
Message: "I understand we've lost crew for AC302. I'll help you find replacement crew and adjust the schedule to minimize disruption."

Actions:
- "Find Replacement Crew" (primary)
- "Adjust Schedule" (secondary)  
- "Show Impact" (secondary)

Visuals: Recovery plan card
```

### Impact Analysis Scenario

**Input**: "show impact analysis"

**Intent**: SHOW_IMPACT (90% confidence)

**Response**:
```
Message: "I'll analyze the operational impact. This could affect crew schedules, passenger connections, and gate assignments."

Actions:
- "Show Impact Analysis" (primary)
- "Check Alternatives" (secondary)

Visuals: Impact analysis card
```

## Integration with Chat System

The intent engine integrates seamlessly with the chat interface:

1. **User Input** → Intent Handler processes the message
2. **Intent Parsing** → Matcher extracts intent and entities
3. **Response Generation** → Structured response with actions
4. **Chat Update** → Message added to conversation
5. **Action Handling** → Buttons trigger additional operations
6. **Context Drawer** → Visual components open in side panel

## Configuration

### Adding New Intents

1. Define the intent type in `types.ts`
2. Add patterns in `patterns.ts`
3. Implement response generation in `matcher.ts`
4. Update entity extraction if needed

### Customizing Responses

Modify the response generation methods in `IntentMatcher`:

```typescript
private generateCustomResponse(entities: ParsedIntent['entities']): IntentResponse {
  return {
    messageText: "Custom response text",
    actions: [
      {
        id: 'custom_action',
        label: 'Custom Action',
        type: 'primary',
        action: 'custom_action',
      }
    ],
    confidence: 0.9,
  };
}
```

## Testing

Run the test suite to verify intent recognition:

```bash
# Test intent matching
npm run test:intent

# Test with sample inputs
node src/lib/intent/test.ts
```

## Performance

- **Intent Matching**: ~1-2ms per input
- **Entity Extraction**: ~0.5ms per input
- **Response Generation**: ~0.1ms per response
- **Memory Usage**: <1MB for all patterns

## Limitations

- **Rule-based**: No machine learning or AI calls
- **English Only**: Patterns optimized for English aviation terminology
- **Static Patterns**: Requires manual updates for new phrases
- **Context Limited**: No conversation memory between messages

## Future Enhancements

- **Conversation Context**: Remember previous messages
- **Multi-language Support**: Patterns for other languages
- **Dynamic Learning**: Update patterns based on usage
- **Fuzzy Matching**: Handle typos and variations
- **Intent Chaining**: Combine multiple intents in one message

