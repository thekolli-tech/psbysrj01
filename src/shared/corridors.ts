import { useState, useEffect } from 'react';

export interface CorridorMetric {
  id: string;
  label: string;
  shortLabel: string;
  avgPrice: string;
  yoyTrend: string;
  occupancy: string;
  reraActiveCount: number;
  advisoryNote: string;
}

export const HYDERABAD_CORRIDORS: CorridorMetric[] = [
  {
    id: 'Hyderabad',
    label: 'Hyderabad',
    shortLabel: 'All Hyderabad',
    avgPrice: '₹10,850/sft',
    yoyTrend: '+12.4% YoY',
    occupancy: '89% Occ.',
    reraActiveCount: 142,
    advisoryNote: 'West Hyderabad luxury corridor leads absorption with HMDA & TG-RERA Phase-II clearances.'
  },
  {
    id: 'Neopolis & Kokapet',
    label: 'Neopolis & Kokapet',
    shortLabel: 'Neopolis',
    avgPrice: '₹12,450/sft',
    yoyTrend: '+14.8% YoY',
    occupancy: '92% Occ.',
    reraActiveCount: 38,
    advisoryNote: 'Neopolis HMDA auction parcels command institutional-grade FSI; verify ORR Trumpet connectivity.'
  },
  {
    id: 'Financial District',
    label: 'Financial District',
    shortLabel: 'Fin. District',
    avgPrice: '₹11,200/sft',
    yoyTrend: '+11.6% YoY',
    occupancy: '94% Occ.',
    reraActiveCount: 31,
    advisoryNote: 'Strong executive rental yield (4.2%–4.8%) anchored by Nanakramguda & Wipro Circle campuses.'
  },
  {
    id: 'Tellapur & Kollur',
    label: 'Tellapur & Kollur',
    shortLabel: 'Tellapur',
    avgPrice: '₹7,850/sft',
    yoyTrend: '+9.7% YoY',
    occupancy: '84% Occ.',
    reraActiveCount: 44,
    advisoryNote: 'High-volume gated villa & high-rise belt; audit radial road completion & water board NOCs.'
  },
  {
    id: 'Gachibowli & Kondapur',
    label: 'Gachibowli & Kondapur',
    shortLabel: 'Gachibowli',
    avgPrice: '₹10,600/sft',
    yoyTrend: '+8.5% YoY',
    occupancy: '95% Occ.',
    reraActiveCount: 29,
    advisoryNote: 'Mature social infrastructure with low vacancy; verify UDS & OC completion before resale.'
  }
];

const STORAGE_KEY = 'ps_selected_corridor';
const EVENT_NAME = 'ps:corridor-change';

export function getStoredCorridor(): string {
  if (typeof window === 'undefined') return 'Hyderabad';
  const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('ps_selected_city') || 'Hyderabad';
  const exists = HYDERABAD_CORRIDORS.some(c => c.id === saved);
  return exists ? saved : 'Hyderabad';
}

export function setStoredCorridor(corridor: string) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, corridor);
    localStorage.setItem('ps_selected_city', corridor);
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: corridor }));
  } catch {}
}

export function useSelectedCorridor(): [string, (corridor: string) => void, CorridorMetric] {
  const [corridor, setCorridorState] = useState<string>(getStoredCorridor);

  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<string>;
      if (custom.detail) setCorridorState(custom.detail);
    };
    window.addEventListener(EVENT_NAME, handler);
    return () => window.removeEventListener(EVENT_NAME, handler);
  }, []);

  const setCorridor = (next: string) => {
    setCorridorState(next);
    setStoredCorridor(next);
  };

  const metric = HYDERABAD_CORRIDORS.find(c => c.id === corridor) || HYDERABAD_CORRIDORS[0];
  return [corridor, setCorridor, metric];
}
