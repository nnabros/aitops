// Static data to prevent hydration mismatches
import type { OperationsSnapshot } from './types';

// Use deterministic data for SSR consistency
export const getStaticOperationsSnapshot = (): OperationsSnapshot => {
  return {
    crews: [
      {
        id: 'crew_1',
        name: 'Captain John Smith',
        base: 'YVR',
        qualifications: ['B737'],
        seniority: 15,
        dutyHoursToday: 6.5,
        blockHoursMonth: 65.2,
        onDuty: true,
        assignedPairingId: 'pairing_1'
      },
      {
        id: 'crew_2',
        name: 'Captain Sarah Johnson',
        base: 'YVR',
        qualifications: ['B787'],
        seniority: 12,
        dutyHoursToday: 4.2,
        blockHoursMonth: 58.7,
        onDuty: true,
        assignedPairingId: 'pairing_1'
      },
      {
        id: 'crew_3',
        name: 'First Officer Michael Brown',
        base: 'YVR',
        qualifications: ['B737'],
        seniority: 8,
        dutyHoursToday: 5.1,
        blockHoursMonth: 72.3,
        onDuty: true,
        assignedPairingId: null
      }
    ],
    flights: [
      {
        id: 'flight_1',
        number: 'AC123',
        dep: 'YVR',
        arr: 'YYZ',
        route: 'YVR → YYZ',
        etd: '2025-10-20T14:30:00.000Z',
        eta: '2025-10-20T22:15:00.000Z',
        status: 'ON_TIME',
        tail: 'tail_1',
        assignedCrewIds: ['crew_1', 'crew_2'],
        requiredCrew: {
          captains: 1,
          firstOfficers: 1,
          flightAttendants: 4
        },
        requiredQualification: 'B787'
      },
      {
        id: 'flight_2',
        number: 'AC456',
        dep: 'YVR',
        arr: 'SFO',
        route: 'YVR → SFO',
        etd: '2025-10-20T16:45:00.000Z',
        eta: '2025-10-20T19:30:00.000Z',
        status: 'DELAYED',
        tail: 'tail_2',
        assignedCrewIds: ['crew_3'],
        requiredCrew: {
          captains: 1,
          firstOfficers: 1,
          flightAttendants: 3
        },
        requiredQualification: 'B737'
      }
    ],
    tails: [
      {
        id: 'tail_1',
        type: 'B787-9',
        station: 'YVR',
        maintDueInFH: 150,
        available: true
      },
      {
        id: 'tail_2',
        type: 'B737-800',
        station: 'YVR',
        maintDueInFH: 85,
        available: true
      }
    ],
    pairings: [
      {
        id: 'pairing_1',
        crewIds: ['crew_1', 'crew_2'],
        flightIds: ['flight_1'],
        legalityOK: true
      }
    ],
    disruptions: [
      {
        id: 'disruption_1',
        kind: 'WX',
        flightId: 'flight_2',
        note: 'YVR Weather Alert: Thunderstorms approaching departure airport - Multi-source integration (Weather + FlightOps + CrewSys)',
        timestamp: '2025-10-20T14:00:00.000Z',
        integrationSources: ['Weather', 'FlightOps', 'CrewSys'],
        webhookEndpoint: '/webhooks/weather-alert'
      },
      {
        id: 'disruption_2',
        kind: 'CREW_SICK',
        flightId: 'flight_1',
        note: 'Crew Sick Call: Captain reported ill - CrewSys + Reserve Pool integration',
        timestamp: '2025-10-20T13:30:00.000Z',
        integrationSources: ['CrewSys', 'ReservePool'],
        webhookEndpoint: '/webhooks/crew-reassign'
      },
      {
        id: 'disruption_3',
        kind: 'MX',
        flightId: 'flight_1',
        note: 'Maintenance Hold: MRO flags due item in 6 hours - MRO + Tail integration with tail swap options',
        timestamp: '2025-10-20T12:45:00.000Z',
        integrationSources: ['MRO', 'Tail'],
        webhookEndpoint: '/webhooks/maint-defer-request'
      },
      {
        id: 'disruption_4',
        kind: 'CUSTOMER_API',
        flightId: 'flight_2',
        note: 'Customer API Hook: Proprietary passenger preference system triggers crew accommodation request',
        timestamp: '2025-10-20T11:20:00.000Z',
        integrationSources: ['CustomerAPI', 'PassengerPrefs'],
        webhookEndpoint: '/webhooks/customer-preference-update'
      }
    ],
    history: [
      {
        date: '2025-10-14',
        otp: 89.2,
        cancellations: 1,
        avgDelayMin: 12.5
      },
      {
        date: '2025-10-15',
        otp: 92.1,
        cancellations: 0,
        avgDelayMin: 8.3
      },
      {
        date: '2025-10-16',
        otp: 87.8,
        cancellations: 2,
        avgDelayMin: 15.7
      },
      {
        date: '2025-10-17',
        otp: 91.5,
        cancellations: 0,
        avgDelayMin: 9.2
      },
      {
        date: '2025-10-18',
        otp: 88.9,
        cancellations: 1,
        avgDelayMin: 11.8
      },
      {
        date: '2025-10-19',
        otp: 90.3,
        cancellations: 0,
        avgDelayMin: 10.1
      },
      {
        date: '2025-10-20',
        otp: 85.7,
        cancellations: 1,
        avgDelayMin: 14.2
      }
    ]
  };
};
