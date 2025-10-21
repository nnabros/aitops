import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export type DataSource = 'CrewSys' | 'MRO' | 'FlightOps' | 'Weather' | 'AODB';

export interface DataLensesState {
  sources: Record<DataSource, boolean>;
  toggleSource: (source: DataSource) => void;
  resetSources: () => void;
}

const defaultSources: Record<DataSource, boolean> = {
  CrewSys: true,
  MRO: true,
  FlightOps: true,
  Weather: true,
  AODB: true,
};

export const useDataLensesStore = create<DataLensesState>()(
  devtools(
    (set) => ({
      sources: defaultSources,
      toggleSource: (source: DataSource) =>
        set((state) => ({
          sources: {
            ...state.sources,
            [source]: !state.sources[source],
          },
        })),
      resetSources: () =>
        set(() => ({
          sources: defaultSources,
        })),
    }),
    {
      name: 'data-lenses-store',
    }
  )
);

