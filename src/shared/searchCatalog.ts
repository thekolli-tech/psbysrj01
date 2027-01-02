import { ViewType } from '../types';

export interface ReviewCatalogEntity {
  id: string;
  title: string;
  category: 'SOCIETY_PROJECT' | 'COLONY' | 'LOCALITY' | 'STAKEHOLDERS';
}

export interface FoundationCatalogEntry {
  id: string;
  title: string;
  subtitle: string;
  keywords: string;
  badge: string;
  view: ViewType;
}

export const DEFAULT_REVIEW_ENTITIES: ReviewCatalogEntity[] = [
  // Society / Project
  { id: 'entity_proj_aparna_zenon', title: 'Aparna Zenon (Puppalaguda - Financial District)', category: 'SOCIETY_PROJECT' },
  { id: 'entity_proj_myhome_bhooja', title: 'My Home Bhooja (HITEC City - Knowledge City)', category: 'SOCIETY_PROJECT' },
  { id: 'entity_proj_jayabheri_the_peak', title: 'Jayabheri The Peak (Financial District)', category: 'SOCIETY_PROJECT' },
  { id: 'entity_proj_rajapushpa_provincia', title: 'Rajapushpa Provincia (Narsingi - Outer Ring Road)', category: 'SOCIETY_PROJECT' },
  { id: 'entity_proj_candeur_skyline', title: 'Candeur Skyline (Financial District)', category: 'SOCIETY_PROJECT' },
  { id: 'entity_proj_sas_crown', title: 'SAS Crown (Kokapet Golden Mile)', category: 'SOCIETY_PROJECT' },
  { id: 'entity_proj_prestige_tranquil', title: 'Prestige Tranquil (Kokapet)', category: 'SOCIETY_PROJECT' },

  // Colony
  { id: 'entity_colony_jubilee_officers', title: 'Jubilee Hills Officers Colony (Road No. 36)', category: 'COLONY' },
  { id: 'entity_colony_banjara_rd12', title: 'Banjara Hills Road No. 12 Colony', category: 'COLONY' },
  { id: 'entity_colony_madhapur_silicon', title: 'Madhapur Silicon Valley Colony', category: 'COLONY' },
  { id: 'entity_colony_gachibowli_telecom', title: 'Gachibowli Telecom Nagar Colony', category: 'COLONY' },
  { id: 'entity_colony_kondapur_raghavendra', title: 'Kondapur Raghavendra Colony', category: 'COLONY' },
  { id: 'entity_colony_manikonda_green', title: 'Manikonda Puppalguda Green Valley', category: 'COLONY' },

  // Locality
  { id: 'entity_loc_kokapet_neopolis', title: 'Kokapet & Neopolis High-Rise Corridor', category: 'LOCALITY' },
  { id: 'entity_loc_financial_district', title: 'Financial District & Nanakramguda', category: 'LOCALITY' },
  { id: 'entity_loc_gachibowli_hitec', title: 'Gachibowli & HITEC City Corridor', category: 'LOCALITY' },
  { id: 'entity_loc_tellapur_kollur', title: 'Tellapur & Kollur Growth Corridor', category: 'LOCALITY' },
  { id: 'entity_loc_mokila_shankarpally', title: 'Mokila & Shankarpally Villa Zone', category: 'LOCALITY' },
  { id: 'entity_loc_puppalaguda_narsingi', title: 'Puppalaguda & Narsingi Junction', category: 'LOCALITY' },

  // Stakeholders
  { id: 'entity_stakeholder_swamy_reddy', title: 'Swamy Reddy Javidi (CEO & Property Studio Secretariat)', category: 'STAKEHOLDERS' },
  { id: 'entity_stakeholder_aparna_constructions', title: 'Aparna Constructions & Estates (Master Builder & Developer)', category: 'STAKEHOLDERS' },
  { id: 'entity_stakeholder_my_home_group', title: 'My Home Group (Infrastructure & Township Developer)', category: 'STAKEHOLDERS' },
  { id: 'entity_stakeholder_rajapushpa', title: 'Rajapushpa Properties (Premium High-Rise Developer)', category: 'STAKEHOLDERS' },
  { id: 'entity_stakeholder_jayabheri', title: 'Jayabheri Properties (Integrated Township Developer)', category: 'STAKEHOLDERS' },
  { id: 'entity_stakeholder_prestige', title: 'Prestige Group (Pan-India Master Developer)', category: 'STAKEHOLDERS' },
  { id: 'entity_stakeholder_brigade', title: 'Brigade Group (Commercial & Residential Developer)', category: 'STAKEHOLDERS' },
  { id: 'entity_stakeholder_sumadhura', title: 'Sumadhura Infracon (High-Rise Residential Developer)', category: 'STAKEHOLDERS' }
];

export const BRAND_FOUNDATION_ENTRIES: FoundationCatalogEntry[] = [
  {
    id: 'foundation-sadguna-properties',
    title: 'Sadguna Properties & Property Studio — Founder Swamy Reddy Javidi',
    subtitle: '24+ years of Telangana real estate due diligence, layout audits, and institutional advisory led by Swamy Reddy Javidi.',
    keywords: 'sadguna properties swamy reddy javidi founder property studio hyderabad real estate',
    badge: 'Founder & Advisory',
    view: 'ABOUT'
  },
  {
    id: 'community-aparna-zenon',
    title: 'Aparna Zenon — Resident & Buyer Intelligence Circle',
    subtitle: 'Puppalaguda & Financial District high-rise gated community discussions, reviews, and RERA benchmarks.',
    keywords: 'aparna zenon puppalaguda financial district gated community reviews',
    badge: 'Community Circle',
    view: 'COMMUNITY'
  }
];

export function matchesSearchQuery(query: string, ...fields: Array<string | undefined | null>): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  const haystack = fields
    .filter((f): f is string => typeof f === 'string' && f.trim().length > 0)
    .join(' ')
    .toLowerCase();
  if (!haystack) return false;
  if (haystack.includes(normalized)) return true;
  const tokens = normalized.split(/\s+/).filter(Boolean);
  return tokens.length > 1 && tokens.every(token => haystack.includes(token));
}
