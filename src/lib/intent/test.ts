// Test file for the intent engine

import { IntentMatcher, intentHandler } from './index';

// Test the intent engine with various inputs
export function testIntentEngine() {
  const matcher = new IntentMatcher();
  
  const testInputs = [
    "we lost FO on AC302",
    "check crew legality for flight 123",
    "show impact analysis",
    "find replacement crew",
    "tail assignment needed",
    "compare last week performance",
    "ops summary please",
    "what's the weather like",
    "help me with something random",
  ];

  console.log("🧪 Testing Intent Engine");
  console.log("========================");
  
  testInputs.forEach((input, index) => {
    console.log(`\n${index + 1}. Input: "${input}"`);
    
    const parsedIntent = matcher.parseIntent(input);
    if (parsedIntent) {
      console.log(`   Intent: ${parsedIntent.intent}`);
      console.log(`   Confidence: ${(parsedIntent.confidence * 100).toFixed(1)}%`);
      console.log(`   Entities:`, parsedIntent.entities);
      
      const response = matcher.generateResponse(parsedIntent);
      console.log(`   Response: ${response.messageText}`);
      console.log(`   Actions: ${response.actions.map(a => a.label).join(', ')}`);
    } else {
      console.log(`   ❌ No intent matched`);
    }
  });
}

// Test the full handler
export function testIntentHandler() {
  console.log("\n\n🤖 Testing Intent Handler");
  console.log("==========================");
  
  const testInputs = [
    "we lost FO on AC302",
    "check crew legality",
    "show me today's delays",
  ];

  testInputs.forEach((input, index) => {
    console.log(`\n${index + 1}. Testing: "${input}"`);
    console.log("   Processing with intent handler...");
    
    // This would normally update the chat, but we're just testing the logic
    try {
      intentHandler.handleUserText(input);
      console.log("   ✅ Handler processed successfully");
    } catch (error) {
      console.log("   ❌ Handler failed:", error);
    }
  });
}

// Run tests if this file is executed directly
if (typeof window === 'undefined') {
  testIntentEngine();
  testIntentHandler();
}

