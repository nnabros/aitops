// Example usage of the seedSnapshot function
import { seedSnapshot } from './seeders';
import type { OperationsSnapshot } from './types';

// Generate a fresh snapshot of operations data
export const getOperationsData = (): OperationsSnapshot => {
  return seedSnapshot();
};

// Example: Get flights departing from YVR
export const getYVRFlights = (): OperationsSnapshot['flights'] => {
  const snapshot = seedSnapshot();
  return snapshot.flights.filter(flight => flight.dep === 'YVR');
};

// Example: Get crews available for assignment
export const getAvailableCrews = (): OperationsSnapshot['crews'] => {
  const snapshot = seedSnapshot();
  return snapshot.crews.filter(crew => crew.onDuty && !crew.assignedPairingId);
};

// Example: Get flights with disruptions
export const getDisruptedFlights = (): OperationsSnapshot['flights'] => {
  const snapshot = seedSnapshot();
  const disruptedFlightIds = snapshot.disruptions.map(d => d.flightId);
  return snapshot.flights.filter(flight => disruptedFlightIds.includes(flight.id));
};

// Example: Get operational metrics
export const getOperationalMetrics = () => {
  const snapshot = seedSnapshot();
  
  const totalFlights = snapshot.flights.length;
  const onTimeFlights = snapshot.flights.filter(f => f.status === 'ON_TIME').length;
  const delayedFlights = snapshot.flights.filter(f => f.status === 'DELAYED').length;
  const cancelledFlights = snapshot.flights.filter(f => f.status === 'CNL').length;
  
  const otp = (onTimeFlights / totalFlights) * 100;
  
  return {
    totalFlights,
    onTimeFlights,
    delayedFlights,
    cancelledFlights,
    onTimePerformance: Math.round(otp * 100) / 100,
    activeDisruptions: snapshot.disruptions.length,
    availableCrews: snapshot.crews.filter(c => c.onDuty && !c.assignedPairingId).length,
    availableTails: snapshot.tails.filter(t => t.available).length
  };
};

