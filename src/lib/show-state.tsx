import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { SHOW_ID, supabase } from '@/lib/supabase';

// How it works:
// - The board starts from sample numbers (BASELINE), so it never looks empty.
// - Every tap in the report sheet is one Report. The board is worked out from the list of reports.
// - With Supabase keys in .env, reports are saved in the database and arrive live from every phone.
//   Without keys, reports stay on this phone only (the clickable demo).

export type TicketType = 'GA' | 'Seated' | 'VIP';
export type LineId = 'A' | 'B' | 'C' | 'V';
export type ReportKind = 'doors' | 'line' | 'stage' | 'merch';

export type Line = {
  id: LineId;
  name: string;
  serves: string;
  status: string;
  fans: number;
  minsAgo: number;
};

export type Report = {
  id: string;
  kind: ReportKind;
  line_id: LineId | null;
  status: string;
  device_id: string;
  created_at: string;
};

// One sent update, for the Thanks screen: what you said and how many others said the same.
export type SentItem = { what: string; others: number };
export type LastReport = SentItem[];

// What you picked in the report sheet before pressing Send. Several lines can each get a length.
export type Selection = {
  doors: boolean;
  lines: Partial<Record<LineId, string>>;
  stage: string | null;
  merch: string | null;
};

type Board = {
  doorsOpen: boolean;
  doorsFans: number;
  doorsNote: string;
  firstToDoors: boolean;
  lines: Line[];
  stage: string;
  stageNote: string;
  merch: string;
  merchNote: string;
};

type ShowState = Board & {
  live: boolean;
  ticket: TicketType;
  myLine: LineId;
  tonightUpdates: number;
  showsReported: number;
  updatesPosted: number;
  lastReport: LastReport | null;
  upcoming: UpcomingShow[];
};

// A show you added, listed under Coming Up. Date is YYYY-MM-DD; doors and start are HH:MM.
export type UpcomingShow = {
  id: string;
  artist: string;
  venue: string;
  city: string;
  date: string;
  doors?: string;
  start?: string;
  ticket: TicketType;
  gate: LineId;
  seat?: string;
};

type Actions = {
  setTicket: (ticket: TicketType, line: LineId) => void;
  addShow: (show: Omit<UpcomingShow, 'id'>) => void;
  updateShow: (id: string, show: Omit<UpcomingShow, 'id'>) => void;
  removeShow: (id: string) => void;
  // Sends everything picked in the report sheet at once.
  submit: (sel: Selection) => void;
};

export const GATES: { id: LineId; name: string; serves: string }[] = [
  { id: 'A', name: 'Gate A', serves: 'Floor GA' },
  { id: 'B', name: 'Gate B', serves: 'Tiers 1–2' },
  { id: 'C', name: 'Gate C', serves: 'Balcony' },
];

// Sample starting point, as in the Figma. "minsAgo" counts from when the app opened.
const BASELINE = {
  lines: [
    { id: 'B', name: 'Gate B', serves: 'Tiers 1–2', status: 'Long', fans: 5, minsAgo: 4 },
    { id: 'A', name: 'Gate A', serves: 'Floor GA', status: 'Long', fans: 8, minsAgo: 3 },
    { id: 'C', name: 'Gate C', serves: 'Balcony', status: 'Short', fans: 2, minsAgo: 6 },
    { id: 'V', name: 'VIP Entrance', serves: 'Early Entry', status: 'Already inside', fans: 2, minsAgo: 10 },
  ] as Line[],
  stage: 'Nobody yet',
  stageNote: 'Opener planned 20:00 · no delays reported',
  merch: 'Very long',
  merchNote: '1 fan · 20 min ago',
};

// In the clickable demo (no Supabase), pretend these many fans already confirmed doors, as in the Figma.
const DEMO_DOORS_FANS = 3;

const MINUTE = 60_000;
const minsSince = (at: number, now: number) => Math.max(0, Math.floor((now - at) / MINUTE));

// A random id per phone, so we can count fans without accounts. Kept on web between visits.
function getDeviceId() {
  const make = () => `d-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
  try {
    const ls = (globalThis as { localStorage?: Storage }).localStorage;
    if (!ls) return make();
    const saved = ls.getItem('doors-open-device');
    if (saved) return saved;
    const id = make();
    ls.setItem('doors-open-device', id);
    return id;
  } catch {
    return make();
  }
}

function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

const fans = (n: number) => `${n} fan${n === 1 ? '' : 's'}`;

// "you", "you & 2 fans", "3 fans"
function who(devices: Set<string>, me: string, extra = 0) {
  const others = devices.size - (devices.has(me) ? 1 : 0) + extra;
  if (devices.has(me)) return others > 0 ? `you & ${fans(others)}` : 'you';
  return fans(others);
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Works out the whole board from the sample start plus every report so far.
function buildBoard(reports: Report[], me: string, live: boolean, openedAt: number, now: number): Board {
  const sorted = [...reports].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const by = (kind: ReportKind, line?: LineId) =>
    sorted.filter((r) => r.kind === kind && (line === undefined || r.line_id === line));
  const devices = (rs: Report[]) => new Set(rs.map((r) => r.device_id));
  const at = (r: Report) => Date.parse(r.created_at);
  const ago = (r: Report) => minsLabel(minsSince(at(r), now));

  const doors = by('doors');
  const doorsOpen = doors.length > 0;
  const demoExtra = live ? 0 : DEMO_DOORS_FANS;
  const doorsWho = devices(doors);

  const lines = BASELINE.lines.map((base) => {
    const rs = by('line', base.id);
    const last = rs[rs.length - 1];
    if (!last) {
      // Doors opening gets the main queues moving, as on the updated board in the Figma.
      if (doorsOpen && (base.id === 'A' || base.id === 'B')) {
        return { ...base, status: 'Long, moving', fans: base.fans + 1, minsAgo: minsSince(at(doors[0]), now) + 1 };
      }
      return { ...base, minsAgo: base.minsAgo + minsSince(openedAt, now) };
    }
    return { ...base, status: last.status, fans: base.fans + devices(rs).size, minsAgo: minsSince(at(last), now) };
  });

  const stage = by('stage');
  const lastStage = stage[stage.length - 1];
  const merch = by('merch');
  const lastMerch = merch[merch.length - 1];
  const sameAs = (rs: Report[], last: Report) => devices(rs.filter((r) => r.status === last.status));

  return {
    doorsOpen,
    doorsFans: doorsWho.size + demoExtra,
    doorsNote: doorsOpen
      ? `Confirmed by ${who(doorsWho, me, demoExtra)} · ${ago(doors[doors.length - 1])}`
      : 'Planned 19:00 · no fan reports',
    // In the demo, the pretend fans got there first; live, it's whoever's report is oldest.
    firstToDoors: live && doors[0]?.device_id === me,
    lines,
    stage: lastStage ? lastStage.status : BASELINE.stage,
    stageNote: lastStage ? `Reported by ${who(sameAs(stage, lastStage), me)} · ${ago(lastStage)}` : BASELINE.stageNote,
    merch: lastMerch ? lastMerch.status : BASELINE.merch,
    merchNote: lastMerch ? `${cap(who(sameAs(merch, lastMerch), me))} · ${ago(lastMerch)}` : BASELINE.merchNote,
  };
}

// Soonest first; on the same day, the earlier time first.
const byDate = (shows: UpcomingShow[]) =>
  [...shows].sort((a, b) =>
    `${a.date} ${a.doors ?? a.start ?? ''}`.localeCompare(`${b.date} ${b.doors ?? b.start ?? ''}`),
  );

const Ctx = createContext<(ShowState & Actions) | null>(null);

export function ShowProvider({ children }: { children: ReactNode }) {
  const me = useRef(getDeviceId()).current;
  const openedAt = useRef(Date.now()).current;
  const live = !!supabase;
  const [now, setNow] = useState(Date.now());
  const [reports, setReports] = useState<Report[]>([]);
  const [mine, setMine] = useState({ ticket: 'Seated' as TicketType, myLine: 'B' as LineId });
  const [stats, setStats] = useState({ tonightUpdates: 2, showsReported: 4, updatesPosted: 10 });
  const [lastReport, setLastReport] = useState<LastReport | null>(null);
  // Sample Coming Up shows from the Figma. Added shows join this list (on this phone for now).
  const [upcoming, setUpcoming] = useState<UpcomingShow[]>([
    { id: 'u1', artist: 'Artist Name', venue: 'Venue', city: 'Berlin', date: '2027-11-14', ticket: 'GA', gate: 'A' },
    { id: 'u2', artist: 'Artist Name', venue: 'Venue', city: 'Berlin', date: '2027-12-02', ticket: 'Seated', gate: 'B' },
  ]);

  // Keep "3 min ago" labels fresh.
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  // Live mode: load tonight's reports, then listen for new ones from every phone.
  useEffect(() => {
    if (!supabase) return;
    const db = supabase;
    const add = (incoming: Report[]) =>
      setReports((prev) => {
        const seen = new Set(prev.map((r) => r.id));
        const fresh = incoming.filter((r) => !seen.has(r.id));
        return fresh.length ? [...prev, ...fresh] : prev;
      });

    db.from('reports')
      .select('id, kind, line_id, status, device_id, created_at')
      .eq('show_id', SHOW_ID)
      .order('created_at')
      .then(({ data, error }) => {
        if (error) console.warn('Could not load reports:', error.message);
        else add(data as Report[]);
      });

    const channel = db
      .channel(`reports:${SHOW_ID}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'reports', filter: `show_id=eq.${SHOW_ID}` },
        (payload) => add([payload.new as Report]),
      )
      .subscribe();

    return () => {
      db.removeChannel(channel);
    };
  }, []);

  const board = useMemo(() => buildBoard(reports, me, live, openedAt, now), [reports, me, live, openedAt, now]);

  // Shows the report on this phone straight away, then saves it for everyone.
  const send = (items: { kind: ReportKind; status: string; line_id: LineId | null; sent: SentItem }[]) => {
    if (!items.length) return;
    const time = new Date().toISOString();
    const rows: Report[] = items.map(({ kind, status, line_id }) => ({ id: uuid(), kind, line_id, status, device_id: me, created_at: time }));
    setReports((prev) => [...prev, ...rows]);
    setStats((s) => ({ ...s, tonightUpdates: s.tonightUpdates + rows.length, updatesPosted: s.updatesPosted + rows.length }));
    setLastReport(items.map((i) => i.sent));
    setNow(Date.now());
    if (supabase) {
      // The database stamps the real time, so created_at is left out.
      supabase
        .from('reports')
        .insert(rows.map(({ created_at: _localTime, ...row }) => ({ ...row, show_id: SHOW_ID })))
        .then(({ error }) => error && console.warn('Report not saved:', error.message));
    }
  };

  // How many other fans already said the same thing (for the Thanks screen).
  const othersSaying = (kind: ReportKind, status?: string, line?: LineId) =>
    new Set(
      reports
        .filter(
          (r) =>
            r.kind === kind &&
            r.device_id !== me &&
            (status === undefined || r.status === status) &&
            (line === undefined || r.line_id === line),
        )
        .map((r) => r.device_id),
    ).size;

  const actions: Actions = {
    setTicket: (ticket, myLine) => setMine({ ticket, myLine }),
    addShow: (show) => setUpcoming((prev) => byDate([...prev, { ...show, id: uuid() }])),
    updateShow: (id, show) => setUpcoming((prev) => byDate(prev.map((x) => (x.id === id ? { ...show, id } : x)))),
    removeShow: (id) => setUpcoming((prev) => prev.filter((x) => x.id !== id)),
    submit: (sel) => {
      const items: Parameters<typeof send>[0] = [];
      if (sel.doors) {
        const others = othersSaying('doors') + (live ? 0 : DEMO_DOORS_FANS);
        items.push({ kind: 'doors', status: 'Open', line_id: null, sent: { what: 'doors are open', others } });
      }
      for (const line of board.lines) {
        const status = sel.lines[line.id];
        if (!status) continue;
        // Demo: everyone on that line "agrees". Live: count fans who reported the same thing.
        const others = live ? othersSaying('line', status, line.id) : line.fans;
        items.push({ kind: 'line', status, line_id: line.id, sent: { what: `the ${line.name} line is ${status.toLowerCase()}`, others } });
      }
      if (sel.stage) {
        items.push({ kind: 'stage', status: sel.stage, line_id: null, sent: { what: sel.stage.toLowerCase(), others: othersSaying('stage', sel.stage) } });
      }
      if (sel.merch) {
        const what = `the merch line is ${sel.merch.toLowerCase()}`;
        items.push({ kind: 'merch', status: sel.merch, line_id: null, sent: { what, others: othersSaying('merch', sel.merch) } });
      }
      send(items);
    },
  };

  return <Ctx.Provider value={{ ...board, ...mine, ...stats, lastReport, upcoming, live, ...actions }}>{children}</Ctx.Provider>;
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
