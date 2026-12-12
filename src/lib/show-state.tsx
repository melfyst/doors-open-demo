import { createContext, useContext, useState, type ReactNode } from 'react';

// Demo data only: nothing is saved or shared between phones yet.
// In the live version, these reports come from Supabase.

export type TicketType = 'GA' | 'Seated' | 'VIP';
export type LineId = 'A' | 'B' | 'C' | 'V';

export type Line = {
  id: LineId;
  name: string;
  serves: string;
  status: string;
  fans: number;
  minsAgo: number;
};

export type LastReport = { what: string; others: number };

type ShowState = {
  ticket: TicketType;
  myLine: LineId;
  doorsOpen: boolean;
  doorsFans: number;
  lines: Line[];
  stage: string;
  stageNote: string;
  merch: string;
  merchNote: string;
  tonightUpdates: number;
  showsReported: number;
  updatesPosted: number;
  lastReport: LastReport | null;
};

type Actions = {
  setTicket: (ticket: TicketType, line: LineId) => void;
  reportDoors: () => void;
  reportLine: (id: LineId, status: string) => void;
  reportStage: (label: string) => void;
  reportMerch: (label: string) => void;
};

export const GATES: { id: LineId; name: string; serves: string }[] = [
  { id: 'A', name: 'Gate A', serves: 'Floor GA' },
  { id: 'B', name: 'Gate B', serves: 'Tiers 1–2' },
  { id: 'C', name: 'Gate C', serves: 'Balcony' },
];

const initial: ShowState = {
  ticket: 'Seated',
  myLine: 'B',
  doorsOpen: false,
  doorsFans: 0,
  lines: [
    { id: 'B', name: 'Gate B', serves: 'Tiers 1–2', status: 'Long', fans: 5, minsAgo: 4 },
    { id: 'A', name: 'Gate A', serves: 'Floor GA', status: 'Long', fans: 8, minsAgo: 3 },
    { id: 'C', name: 'Gate C', serves: 'Balcony', status: 'Short', fans: 2, minsAgo: 6 },
    { id: 'V', name: 'VIP Entrance', serves: 'Early Entry', status: 'Already inside', fans: 2, minsAgo: 10 },
  ],
  stage: 'Nobody yet',
  stageNote: 'Opener planned 20:00 · no delays reported',
  merch: 'Very long',
  merchNote: '1 fan · 20 min ago',
  tonightUpdates: 2,
  showsReported: 4,
  updatesPosted: 10,
  lastReport: null,
};

const Ctx = createContext<(ShowState & Actions) | null>(null);

export function ShowProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<ShowState>(initial);

  const posted = (prev: ShowState, next: Partial<ShowState>, what: string, others: number): ShowState => ({
    ...prev,
    ...next,
    tonightUpdates: prev.tonightUpdates + 1,
    updatesPosted: prev.updatesPosted + 1,
    lastReport: { what, others },
  });

  const actions: Actions = {
    setTicket: (ticket, line) => setS((prev) => ({ ...prev, ticket, myLine: line })),
    // Doors opening also gets the queues moving, as on the updated board in the prototype.
    reportDoors: () =>
      setS((prev) =>
        posted(
          prev,
          {
            doorsOpen: true,
            doorsFans: 3,
            lines: prev.lines.map((l) =>
              l.id === 'A' || l.id === 'B'
                ? { ...l, status: 'Long, moving', fans: l.fans + 1, minsAgo: 1 }
                : { ...l, minsAgo: l.minsAgo + 1 },
            ),
          },
          'doors are open',
          3,
        ),
      ),
    reportLine: (id, status) =>
      setS((prev) => {
        const line = prev.lines.find((l) => l.id === id);
        return posted(
          prev,
          { lines: prev.lines.map((l) => (l.id === id ? { ...l, status, fans: l.fans + 1, minsAgo: 0 } : l)) },
          `the ${line?.name ?? 'line'} line is ${status.toLowerCase()}`,
          line?.fans ?? 0,
        );
      }),
    reportStage: (label) =>
      setS((prev) => posted(prev, { stage: label, stageNote: 'Reported by you · just now' }, label.toLowerCase(), 0)),
    reportMerch: (label) =>
      setS((prev) => posted(prev, { merch: label, merchNote: 'You · just now' }, `the merch line is ${label.toLowerCase()}`, 0)),
  };

  return <Ctx.Provider value={{ ...s, ...actions }}>{children}</Ctx.Provider>;
}

export function useShow() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useShow must be used inside ShowProvider');
  return v;
}

export function minsLabel(m: number) {
  return m === 0 ? 'just now' : `${m} min ago`;
}

export function ticketLabel(ticket: TicketType, line: Line | undefined) {
  return ticket === 'Seated' && line ? `Seated · ${line.name}` : ticket;
}
