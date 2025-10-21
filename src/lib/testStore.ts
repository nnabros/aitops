// Test file to verify the ops store functionality
import { useOpsStore } from '@/stores/useOpsStore';

// Test the store functionality
export const testOpsStore = () => {
  const store = useOpsStore.getState();
  
  console.log('=== Ops Store Test ===');
  console.log(`Flights: ${store.flights.length}`);
  console.log(`Crews: ${store.crews.length}`);
  console.log(`Tails: ${store.tails.length}`);
  console.log(`Disruptions: ${store.disruptions.length}`);
  console.log(`Conversation messages: ${store.conversation.length}`);
  
  // Test selectors
  const atRiskConnections = store.getAtRiskConnections();
  const crewsNearLegality = store.getCrewsNearLegality();
  const activeDisruptions = store.getActiveDisruptions();
  
  console.log(`At-risk connections: ${atRiskConnections.length}`);
  console.log(`Crews near legality: ${crewsNearLegality.length}`);
  console.log(`Active disruptions: ${activeDisruptions.length}`);
  
  // Test drawer functionality
  store.openDrawer({
    type: 'impact',
    title: 'Test Impact Analysis',
    content: 'This is a test of the drawer functionality.',
  });
  
  console.log('Drawer opened:', store.drawerOpen);
  console.log('Drawer payload:', store.drawerPayload);
  
  store.closeDrawer();
  console.log('Drawer closed:', !store.drawerOpen);
  
  return {
    flights: store.flights.length,
    crews: store.crews.length,
    tails: store.tails.length,
    disruptions: store.disruptions.length,
    atRiskConnections: atRiskConnections.length,
    crewsNearLegality: crewsNearLegality.length,
    activeDisruptions: activeDisruptions.length,
  };
};

