// Test file to verify the seeder works correctly
import { seedSnapshot } from './seeders';
import type { OperationsSnapshot } from './types';

// Generate and validate the snapshot
const snapshot: OperationsSnapshot = seedSnapshot();

console.log('=== Operations Snapshot Generated ===');
console.log(`Crews: ${snapshot.crews.length}`);
console.log(`Flights: ${snapshot.flights.length}`);
console.log(`Tails: ${snapshot.tails.length}`);
console.log(`Pairings: ${snapshot.pairings.length}`);
console.log(`Disruptions: ${snapshot.disruptions.length}`);
console.log(`History Points: ${snapshot.history.length}`);

// Validate data consistency
console.log('\n=== Data Validation ===');

// Check crew assignments
const assignedCrews = snapshot.crews.filter(c => c.assignedPairingId);
console.log(`Crews assigned to pairings: ${assignedCrews.length}`);

// Check flight assignments
const assignedFlights = snapshot.flights.filter(f => f.assignedCrewIds.length > 0);
console.log(`Flights with crew assigned: ${assignedFlights.length}`);

// Check pairing legality
const legalPairings = snapshot.pairings.filter(p => p.legalityOK);
console.log(`Legal pairings: ${legalPairings.length}/${snapshot.pairings.length}`);

// Check tail availability
const availableTails = snapshot.tails.filter(t => t.available);
console.log(`Available tails: ${availableTails.length}/${snapshot.tails.length}`);

// Check qualification matches
let qualificationMatches = 0;
snapshot.flights.forEach(flight => {
  const tail = snapshot.tails.find(t => t.id === flight.tail);
  if (tail && flight.requiredQualification === tail.type.split('-')[0]) {
    qualificationMatches++;
  }
});
console.log(`Qualification matches: ${qualificationMatches}/${snapshot.flights.length}`);

// Sample data
console.log('\n=== Sample Data ===');
console.log('Sample Crew:', JSON.stringify(snapshot.crews[0], null, 2));
console.log('Sample Flight:', JSON.stringify(snapshot.flights[0], null, 2));
console.log('Sample Tail:', JSON.stringify(snapshot.tails[0], null, 2));

export { snapshot };

