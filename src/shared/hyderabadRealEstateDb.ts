export interface HyderabadProjectRecord {
  id: string;
  name: string;
  developerId: string;
  developerName: string;
  corridor: string;
  microMarket: string;
  propertyType: 'High-Rise Apartment' | 'Gated Villa' | 'Ultra-Luxury Sky Villa' | 'Commercial / IT Park' | 'Plotted / Advisory';
  configuration: string;
  status: 'Ready to Move' | 'Under Construction' | 'New Launch' | 'Operational' | 'Advisory Service';
  highlights: string;
}

export interface HyderabadCompanyRecord {
  id: string;
  name: string;
  shortName: string;
  foundedYear: string;
  headquarters: string;
  category: string;
  corridors: string[];
  overview: string;
  reraTrackRecord: string;
  projects: HyderabadProjectRecord[];
}

export const HYDERABAD_REAL_ESTATE_COMPANIES: HyderabadCompanyRecord[] = [
  {
    id: 'co-aparna',
    name: 'Aparna Constructions & Estates',
    shortName: 'Aparna Constructions',
    foundedYear: '1996',
    headquarters: 'Jubilee Hills, Hyderabad',
    category: 'Integrated Township & High-Rise Developer',
    corridors: ['Financial District', 'Puppalaguda', 'Nallagandla', 'Tellapur', 'Kompally'],
    overview: 'One of South India\'s largest gated community builders with 70+ delivered residential and commercial projects, known for backward-integrated construction materials and timely handovers.',
    reraTrackRecord: 'TG-RERA registered across active phases; strong completion track record.',
    projects: [
      {
        id: 'proj-aparna-zenon',
        name: 'Aparna Zenon',
        developerId: 'co-aparna',
        developerName: 'Aparna Constructions & Estates',
        corridor: 'Financial District',
        microMarket: 'Puppalaguda – Financial District',
        propertyType: 'High-Rise Apartment',
        configuration: '2 & 3 BHK (1,326 – 2,257 sq.ft)',
        status: 'Under Construction',
        highlights: '30.15-acre futuristic gated high-rise community with 14 towers near ORR & Wipro Circle.'
      },
      {
        id: 'proj-aparna-sarovar-zenith',
        name: 'Aparna Sarovar Zenith',
        developerId: 'co-aparna',
        developerName: 'Aparna Constructions & Estates',
        corridor: 'Nallagandla',
        microMarket: 'Nallagandla Lakefront',
        propertyType: 'High-Rise Apartment',
        configuration: '2, 3 & 4 BHK',
        status: 'Ready to Move',
        highlights: '24.5-acre lakeside gated community with large clubhouse and central greens.'
      },
      {
        id: 'proj-aparna-luxor-park',
        name: 'Aparna Luxor Park',
        developerId: 'co-aparna',
        developerName: 'Aparna Constructions & Estates',
        corridor: 'Kondapur',
        microMarket: 'Kondapur Botanical Garden Road',
        propertyType: 'High-Rise Apartment',
        configuration: '3 & 4 BHK',
        status: 'Ready to Move',
        highlights: 'Premium low-density residential enclave close to HITEC City & Botanical Gardens.'
      },
      {
        id: 'proj-aparna-newlands',
        name: 'Aparna Newlands',
        developerId: 'co-aparna',
        developerName: 'Aparna Constructions & Estates',
        corridor: 'Tellapur',
        microMarket: 'Tellapur – Osman Nagar',
        propertyType: 'High-Rise Apartment',
        configuration: '2.5 & 3 BHK',
        status: 'Under Construction',
        highlights: '49-acre integrated master-planned high-rise development in the Tellapur growth belt.'
      }
    ]
  },
  {
    id: 'co-myhome',
    name: 'My Home Group',
    shortName: 'My Home',
    foundedYear: '1981',
    headquarters: 'Madhapur / HITEC City, Hyderabad',
    category: 'Mega Township & Grade-A Commercial Developer',
    corridors: ['HITEC City', 'Tellapur', 'Kokapet', 'Narsingi', 'Financial District'],
    overview: 'Flagship Hyderabad real estate and infrastructure group with 30M+ sq.ft delivered across ultra-luxury high-rises, mega townships, and Grade-A IT parks.',
    reraTrackRecord: 'TG-RERA compliant across all ongoing townships and commercial towers.',
    projects: [
      {
        id: 'proj-myhome-bhooja',
        name: 'My Home Bhooja',
        developerId: 'co-myhome',
        developerName: 'My Home Group',
        corridor: 'HITEC City',
        microMarket: 'Raidurg – Knowledge City',
        propertyType: 'High-Rise Apartment',
        configuration: '3 & 4 BHK (2,595 – 4,070 sq.ft)',
        status: 'Ready to Move',
        highlights: '18-acre landmark ultra-luxury high-rise beside Biodiversity Park & Mindspace.'
      },
      {
        id: 'proj-myhome-sayuk',
        name: 'My Home Sayuk',
        developerId: 'co-myhome',
        developerName: 'My Home Group',
        corridor: 'Tellapur',
        microMarket: 'Tellapur',
        propertyType: 'High-Rise Apartment',
        configuration: '2, 2.5 & 3 BHK',
        status: 'Under Construction',
        highlights: '25.25-acre 12-tower gated township with 1,00,000+ sq.ft clubhouse.'
      },
      {
        id: 'proj-myhome-tarkshya',
        name: 'My Home Tarkshya',
        developerId: 'co-myhome',
        developerName: 'My Home Group',
        corridor: 'Kokapet',
        microMarket: 'Kokapet ORR Exit 1',
        propertyType: 'High-Rise Apartment',
        configuration: '3 BHK (1,957 – 2,235 sq.ft)',
        status: 'Ready to Move',
        highlights: 'Four 32-floor residential towers overlooking Gandipet & Kokapet ORR.'
      },
      {
        id: 'proj-myhome-grava',
        name: 'My Home Grava',
        developerId: 'co-myhome',
        developerName: 'My Home Group',
        corridor: 'Neopolis & Kokapet',
        microMarket: 'Neopolis Kokapet',
        propertyType: 'Ultra-Luxury Sky Villa',
        configuration: '4 BHK Sky Residences',
        status: 'New Launch',
        highlights: 'Ultra-luxury high-rise towers in HMDA Neopolis mixed-use zone.'
      }
    ]
  },
  {
    id: 'co-rajapushpa',
    name: 'Rajapushpa Properties',
    shortName: 'Rajapushpa',
    foundedYear: '2006',
    headquarters: 'Financial District, Hyderabad',
    category: 'Luxury High-Rise & Commercial Builder',
    corridors: ['Narsingi', 'Kokapet', 'Tellapur', 'Financial District', 'Neopolis'],
    overview: 'Leading Hyderabad residential and Grade-A commercial builder specializing in large-format gated communities along the Outer Ring Road.',
    reraTrackRecord: 'TG-RERA registered across Provincia, Imperia, Aurelia, and Skyra.',
    projects: [
      {
        id: 'proj-rajapushpa-provincia',
        name: 'Rajapushpa Provincia',
        developerId: 'co-rajapushpa',
        developerName: 'Rajapushpa Properties',
        corridor: 'Narsingi',
        microMarket: 'Narsingi – ORR Junction',
        propertyType: 'High-Rise Apartment',
        configuration: '2 & 3 BHK (1,370 – 2,660 sq.ft)',
        status: 'Under Construction',
        highlights: '23.75-acre 11-tower gated enclave with 80% open space and twin clubhouses.'
      },
      {
        id: 'proj-rajapushpa-imperia',
        name: 'Rajapushpa Imperia',
        developerId: 'co-rajapushpa',
        developerName: 'Rajapushpa Properties',
        corridor: 'Tellapur',
        microMarket: 'Tellapur – Osman Nagar',
        propertyType: 'High-Rise Apartment',
        configuration: '2 & 3 BHK',
        status: 'Under Construction',
        highlights: '24-acre high-rise development with 40-floor towers in the Tellapur corridor.'
      },
      {
        id: 'proj-rajapushpa-aurelia',
        name: 'Rajapushpa Aurelia',
        developerId: 'co-rajapushpa',
        developerName: 'Rajapushpa Properties',
        corridor: 'Tellapur',
        microMarket: 'Tellapur',
        propertyType: 'High-Rise Apartment',
        configuration: '3 & 4 BHK',
        status: 'New Launch',
        highlights: 'Ultra-spacious 48-floor luxury towers with expansive central podiums.'
      }
    ]
  },
  {
    id: 'co-jayabheri',
    name: 'Jayabheri Group',
    shortName: 'Jayabheri Properties',
    foundedYear: '1987',
    headquarters: 'Gachibowli, Hyderabad',
    category: 'Ultra-Luxury Residential & Township Developer',
    corridors: ['Financial District', 'Gachibowli', 'Puppalaguda', 'Kokapet'],
    overview: 'Renowned Hyderabad developer known for low-density luxury high-rises and gated villa enclaves across West Hyderabad.',
    reraTrackRecord: 'TG-RERA compliant; known for strong resale appreciation.',
    projects: [
      {
        id: 'proj-jayabheri-peak',
        name: 'Jayabheri The Peak',
        developerId: 'co-jayabheri',
        developerName: 'Jayabheri Group',
        corridor: 'Financial District',
        microMarket: 'Nanakramguda – Financial District',
        propertyType: 'Ultra-Luxury Sky Villa',
        configuration: '4 BHK Sky Mansions (5,000+ sq.ft)',
        status: 'Ready to Move',
        highlights: 'Flagship ultra-luxury residential towers with private elevator lobbies in Financial District.'
      },
      {
        id: 'proj-jayabheri-nirvana',
        name: 'Jayabheri The Nirvana',
        developerId: 'co-jayabheri',
        developerName: 'Jayabheri Group',
        corridor: 'Gachibowli',
        microMarket: 'Gachibowli – Financial District',
        propertyType: 'High-Rise Apartment',
        configuration: '2 & 3 BHK',
        status: 'Ready to Move',
        highlights: '7.5-acre green residential community adjacent to Wipro & Microsoft campuses.'
      }
    ]
  },
  {
    id: 'co-prestige',
    name: 'Prestige Group',
    shortName: 'Prestige',
    foundedYear: '1986',
    headquarters: 'Bengaluru (Hyderabad Regional HQ: Somajiguda)',
    category: 'Pan-India Master Developer',
    corridors: ['Kokapet', 'Financial District', 'Rajendra Nagar', 'Banjara Hills'],
    overview: 'Publicly listed South Indian master developer with marquee high-rise, villa, retail mall, and hospitality developments in Hyderabad.',
    reraTrackRecord: 'TG-RERA registered across Hyderabad residential & township phases.',
    projects: [
      {
        id: 'proj-prestige-tranquil',
        name: 'Prestige Tranquil',
        developerId: 'co-prestige',
        developerName: 'Prestige Group',
        corridor: 'Kokapet',
        microMarket: 'Kokapet',
        propertyType: 'High-Rise Apartment',
        configuration: '3 BHK (1,764 – 2,049 sq.ft)',
        status: 'Ready to Move',
        highlights: '7.85-acre 4-tower high-rise development with quick access to Kokapet ORR.'
      },
      {
        id: 'proj-prestige-high-fields',
        name: 'Prestige High Fields',
        developerId: 'co-prestige',
        developerName: 'Prestige Group',
        corridor: 'Financial District',
        microMarket: 'Nanakramguda',
        propertyType: 'High-Rise Apartment',
        configuration: '2, 3 & 4 BHK',
        status: 'Ready to Move',
        highlights: 'Hyderabad\'s first Disney-themed luxury high-rise community across 21.85 acres.'
      },
      {
        id: 'proj-prestige-clairemont',
        name: 'Prestige Clairemont',
        developerId: 'co-prestige',
        developerName: 'Prestige Group',
        corridor: 'Neopolis & Kokapet',
        microMarket: 'Neopolis Kokapet',
        propertyType: 'High-Rise Apartment',
        configuration: '3 & 4 BHK',
        status: 'Under Construction',
        highlights: 'Luxury HMDA Neopolis parcel high-rise overlooking Kokapet lake & ORR.'
      }
    ]
  },
  {
    id: 'co-brigade',
    name: 'Brigade Group',
    shortName: 'Brigade',
    foundedYear: '1986',
    headquarters: 'Bengaluru (Hyderabad Office: Banjara Hills / Neopolis)',
    category: 'Mixed-Use, Commercial & Luxury Residential Developer',
    corridors: ['Neopolis & Kokapet', 'Moti Nagar', 'Gachibowli'],
    overview: 'Institutional South Indian real estate developer delivering integrated residential enclaves, World Trade Centers, and luxury high-rises in Hyderabad.',
    reraTrackRecord: 'TG-RERA registered across Brigade Citadel and Brigade Gateway Neopolis.',
    projects: [
      {
        id: 'proj-brigade-gateway',
        name: 'Brigade Gateway Neopolis',
        developerId: 'co-brigade',
        developerName: 'Brigade Group',
        corridor: 'Neopolis & Kokapet',
        microMarket: 'Neopolis Kokapet',
        propertyType: 'Ultra-Luxury Sky Villa',
        configuration: '3, 4 & 5 BHK + Commercial / Mall',
        status: 'New Launch',
        highlights: '9.7-acre iconic integrated luxury residential, Orion Mall, and World Trade Center hub.'
      },
      {
        id: 'proj-brigade-citadel',
        name: 'Brigade Citadel',
        developerId: 'co-brigade',
        developerName: 'Brigade Group',
        corridor: 'Moti Nagar',
        microMarket: 'Moti Nagar – Erragadda',
        propertyType: 'High-Rise Apartment',
        configuration: '2 & 3 BHK',
        status: 'Under Construction',
        highlights: '11-acre central-west Hyderabad community featuring a heritage banyan courtyard.'
      }
    ]
  },
  {
    id: 'co-sumadhura',
    name: 'Sumadhura Infracon',
    shortName: 'Sumadhura',
    foundedYear: '1995',
    headquarters: 'Bengaluru & Hyderabad',
    category: 'High-Rise Residential & Luxury Developer',
    corridors: ['Financial District', 'Puppalaguda', 'Kondapur', 'Gachibowli'],
    overview: 'Established South Indian developer with 50+ completed projects across Hyderabad and Bengaluru, delivering high-rise towers and ultra-luxury residences.',
    reraTrackRecord: 'TG-RERA registered across Olympus, Palais Royale, and Gardens by the Brook.',
    projects: [
      {
        id: 'proj-sumadhura-olympus',
        name: 'Sumadhura Olympus',
        developerId: 'co-sumadhura',
        developerName: 'Sumadhura Infracon',
        corridor: 'Financial District',
        microMarket: 'Nanakramguda',
        propertyType: 'High-Rise Apartment',
        configuration: '2 & 3 BHK',
        status: 'Under Construction',
        highlights: 'Twin 44-floor skyscrapers with sky-lounge connectivity right off Financial District.'
      },
      {
        id: 'proj-sumadhura-palais',
        name: 'Sumadhura Palais Royale',
        developerId: 'co-sumadhura',
        developerName: 'Sumadhura Infracon',
        corridor: 'Puppalaguda',
        microMarket: 'Puppalaguda – Financial District',
        propertyType: 'Ultra-Luxury Sky Villa',
        configuration: '4 & 5 BHK (3,800 – 6,610 sq.ft)',
        status: 'New Launch',
        highlights: 'Palatial 52-floor ultra-luxury towers overlooking Khajaguda & Financial District.'
      }
    ]
  },
  {
    id: 'co-candeur',
    name: 'Candeur Developers',
    shortName: 'Candeur',
    foundedYear: '2014',
    headquarters: 'Hyderabad & Bengaluru',
    category: 'High-Rise Residential Developer',
    corridors: ['Financial District', 'Serilingampally', 'Miyapur'],
    overview: 'High-rise residential builder known for ultra-tall towers in Hyderabad\'s western IT corridor.',
    reraTrackRecord: 'TG-RERA registered across Skyline, Crescent, and Lakescape.',
    projects: [
      {
        id: 'proj-candeur-skyline',
        name: 'Candeur Skyline',
        developerId: 'co-candeur',
        developerName: 'Candeur Developers',
        corridor: 'Financial District',
        microMarket: 'Puppalaguda – Financial District',
        propertyType: 'Ultra-Luxury Sky Villa',
        configuration: '4 BHK Sky Residences (6,520 – 11,999 sq.ft)',
        status: 'Under Construction',
        highlights: '58-floor iconic towers ranked among Hyderabad\'s tallest residential skyscrapers.'
      },
      {
        id: 'proj-candeur-crescent',
        name: 'Candeur Crescent',
        developerId: 'co-candeur',
        developerName: 'Candeur Developers',
        corridor: 'Serilingampally',
        microMarket: 'Lingampally – Gachibowli',
        propertyType: 'High-Rise Apartment',
        configuration: '2.5 & 3 BHK',
        status: 'Under Construction',
        highlights: '5.5-acre 50-floor high-rise community near Lingampally MMTS & HITEC City.'
      }
    ]
  },
  {
    id: 'co-sas',
    name: 'SAS Infra',
    shortName: 'SAS Infra',
    foundedYear: '2010',
    headquarters: 'Hyderabad',
    category: 'Ultra-Luxury Sky Villa & Commercial Developer',
    corridors: ['Kokapet', 'Financial District', 'HITEC City'],
    overview: 'Hyderabad-based developer behind some of Telangana\'s tallest ultra-luxury residential towers and Grade-A commercial hubs.',
    reraTrackRecord: 'TG-RERA registered across SAS Crown and SAS iTower.',
    projects: [
      {
        id: 'proj-sas-crown',
        name: 'SAS Crown',
        developerId: 'co-sas',
        developerName: 'SAS Infra',
        corridor: 'Kokapet',
        microMarket: 'Kokapet Golden Mile',
        propertyType: 'Ultra-Luxury Sky Villa',
        configuration: '4 & 5 BHK Sky Villas (6,565 – 8,811 sq.ft)',
        status: 'Under Construction',
        highlights: '57-floor 5-tower ultra-luxury sky villa development on Kokapet Golden Mile Road.'
      }
    ]
  },
  {
    id: 'co-vasavi',
    name: 'Vasavi Group',
    shortName: 'Vasavi',
    foundedYear: '1994',
    headquarters: 'Hyderabad',
    category: 'Residential High-Rise & Commercial Developer',
    corridors: ['Narsingi', 'Kondapur', 'Kukatpally', 'Uppal'],
    overview: 'Three-decade-old Hyderabad developer delivering large gated residential communities and commercial complexes across East and West Hyderabad.',
    reraTrackRecord: 'TG-RERA registered across Vasavi Atlantis, Ananda Nilayam, and Skyla.',
    projects: [
      {
        id: 'proj-vasavi-atlantis',
        name: 'Vasavi Atlantis',
        developerId: 'co-vasavi',
        developerName: 'Vasavi Group',
        corridor: 'Narsingi',
        microMarket: 'Narsingi – Financial District',
        propertyType: 'High-Rise Apartment',
        configuration: '2, 3 & 4 BHK',
        status: 'Under Construction',
        highlights: '12-acre 8-tower 45-floor lakefront development along Outer Ring Road.'
      },
      {
        id: 'proj-vasavi-ananda',
        name: 'Vasavi Ananda Nilayam',
        developerId: 'co-vasavi',
        developerName: 'Vasavi Group',
        corridor: 'LB Nagar',
        microMarket: 'LB Nagar – East Hyderabad',
        propertyType: 'High-Rise Apartment',
        configuration: '2, 3 & 4 BHK',
        status: 'Under Construction',
        highlights: '29-acre gated high-rise township with direct metro access in East Hyderabad.'
      }
    ]
  },
  {
    id: 'co-lansum',
    name: 'Lansum Properties',
    shortName: 'Lansum',
    foundedYear: '2012',
    headquarters: 'Hyderabad & Visakhapatnam',
    category: 'Premium Residential High-Rise Developer',
    corridors: ['Kokapet', 'Narsingi', 'Puppalaguda'],
    overview: 'Boutique luxury high-rise developer recognized for architectural design and large-format residences in West Hyderabad.',
    reraTrackRecord: 'TG-RERA registered across Elena, Eldorado, and Etania.',
    projects: [
      {
        id: 'proj-lansum-elena',
        name: 'Lansum Elena',
        developerId: 'co-lansum',
        developerName: 'Lansum Properties',
        corridor: 'Kokapet',
        microMarket: 'Kokapet',
        propertyType: 'Ultra-Luxury Sky Villa',
        configuration: '3 & 4 BHK (2,640 – 3,775 sq.ft)',
        status: 'Under Construction',
        highlights: '55-floor twin luxury towers with dual-aspect ventilation and sky deck amenities.'
      },
      {
        id: 'proj-lansum-eldorado',
        name: 'Lansum Eldorado',
        developerId: 'co-lansum',
        developerName: 'Lansum Properties',
        corridor: 'Narsingi',
        microMarket: 'Narsingi',
        propertyType: 'High-Rise Apartment',
        configuration: '3 BHK',
        status: 'Ready to Move',
        highlights: '4.4-acre twin-tower gated community overlooking Narsingi & Gandipet.'
      }
    ]
  },
  {
    id: 'co-honer',
    name: 'Honer Homes',
    shortName: 'Honer',
    foundedYear: '2016',
    headquarters: 'Gopanpally / Gachibowli, Hyderabad',
    category: 'Gated Community & High-Rise Developer',
    corridors: ['Gopanpally', 'Tellapur', 'Kollur'],
    overview: 'Fast-growing West Hyderabad residential developer focused on modern gated communities with high open-space ratios.',
    reraTrackRecord: 'TG-RERA registered across Honer Vivantis, Aquantis, and Richmont.',
    projects: [
      {
        id: 'proj-honer-aquantis',
        name: 'Honer Aquantis',
        developerId: 'co-honer',
        developerName: 'Honer Homes',
        corridor: 'Gopanpally',
        microMarket: 'Gopanpally – Financial District',
        propertyType: 'High-Rise Apartment',
        configuration: '2 & 3 BHK',
        status: 'Ready to Move',
        highlights: '10.5-acre 6-tower residential community near Wipro Circle & Tellapur.'
      },
      {
        id: 'proj-honer-richmont',
        name: 'Honer Richmont',
        developerId: 'co-honer',
        developerName: 'Honer Homes',
        corridor: 'Gopanpally',
        microMarket: 'Gopanpally – Tellapur',
        propertyType: 'Gated Villa',
        configuration: '4 & 5 BHK Triplex Villas',
        status: 'Under Construction',
        highlights: '29-acre ultra-luxury gated villa community adjacent to Financial District.'
      }
    ]
  },
  {
    id: 'co-hallmark',
    name: 'Hallmark Builders',
    shortName: 'Hallmark',
    foundedYear: '2008',
    headquarters: 'Hyderabad',
    category: 'High-Rise & Villa Developer',
    corridors: ['Kokapet', 'Narsingi', 'Patancheru', 'Kollur'],
    overview: 'Hyderabad residential developer delivering high-rise apartments and gated villa communities across the ORR western corridor.',
    reraTrackRecord: 'TG-RERA registered across Treasor, Vesta, and Pinnacle.',
    projects: [
      {
        id: 'proj-hallmark-treasor',
        name: 'Hallmark Treasor',
        developerId: 'co-hallmark',
        developerName: 'Hallmark Builders',
        corridor: 'Kokapet',
        microMarket: 'Kokapet',
        propertyType: 'High-Rise Apartment',
        configuration: '3 & 4 BHK',
        status: 'Under Construction',
        highlights: '29-floor luxury towers in Kokapet with quick ORR Exit 1 connectivity.'
      }
    ]
  },
  {
    id: 'co-dsr',
    name: 'DSR Builders & Developers',
    shortName: 'DSR',
    foundedYear: '1988',
    headquarters: 'Hyderabad & Bengaluru',
    category: 'Luxury High-Rise & Villa Developer',
    corridors: ['Kokapet', 'HITEC City', 'Puppalaguda', 'Manikonda'],
    overview: 'South Indian luxury developer known for ultra-spacious single-floor and sky-villa residential projects in Hyderabad.',
    reraTrackRecord: 'TG-RERA registered across DSR The Classe, Skymarq, and Valar.',
    projects: [
      {
        id: 'proj-dsr-classe',
        name: 'DSR The Classe',
        developerId: 'co-dsr',
        developerName: 'DSR Builders & Developers',
        corridor: 'Kokapet',
        microMarket: 'Kokapet',
        propertyType: 'Ultra-Luxury Sky Villa',
        configuration: '3 & 4 BHK (2,552 – 3,939 sq.ft)',
        status: 'Under Construction',
        highlights: 'Four 28-floor luxury towers near Gandipet Lake and Kokapet Golden Mile.'
      },
      {
        id: 'proj-dsr-skymarq',
        name: 'DSR Skymarq',
        developerId: 'co-dsr',
        developerName: 'DSR Builders & Developers',
        corridor: 'Puppalaguda',
        microMarket: 'Puppalaguda – Financial District',
        propertyType: 'Ultra-Luxury Sky Villa',
        configuration: '4 BHK (3,999 – 5,454 sq.ft)',
        status: 'Under Construction',
        highlights: '44-floor signature sky residences overlooking Khajaguda & Financial District.'
      }
    ]
  },
  {
    id: 'co-poulomi',
    name: 'Poulomi Estates',
    shortName: 'Poulomi',
    foundedYear: '2006',
    headquarters: 'Hyderabad',
    category: 'Ultra-Luxury High-Rise & Villa Developer',
    corridors: ['Kokapet', 'Sainikpuri', 'Tellapur'],
    overview: 'Hyderabad luxury residential builder delivering low-density bespoke residences and landmark towers in Kokapet and North Hyderabad.',
    reraTrackRecord: 'TG-RERA registered across Poulomi Palazzo and Aristos.',
    projects: [
      {
        id: 'proj-poulomi-palazzo',
        name: 'Poulomi Palazzo',
        developerId: 'co-poulomi',
        developerName: 'Poulomi Estates',
        corridor: 'Kokapet',
        microMarket: 'Kokapet',
        propertyType: 'Ultra-Luxury Sky Villa',
        configuration: '4 BHK (6,225 – 8,100 sq.ft)',
        status: 'Under Construction',
        highlights: '55-floor iconic single-residence-per-wing luxury tower in Kokapet.'
      }
    ]
  },
  {
    id: 'co-ramky',
    name: 'Ramky Estates & Farms',
    shortName: 'Ramky Estates',
    foundedYear: '1994',
    headquarters: 'Gachibowli, Hyderabad',
    category: 'Integrated Township & Residential Developer',
    corridors: ['Kokapet', 'Narsingi', 'Gachibowli', 'Tukkuguda'],
    overview: 'Leading Hyderabad real estate and infrastructure developer behind large-scale integrated townships and residential high-rises.',
    reraTrackRecord: 'TG-RERA registered across Ramky One Odyssey, Astra, and Discovery City.',
    projects: [
      {
        id: 'proj-ramky-odyssey',
        name: 'Ramky One Odyssey',
        developerId: 'co-ramky',
        developerName: 'Ramky Estates & Farms',
        corridor: 'Kokapet',
        microMarket: 'Kokapet – Narsingi',
        propertyType: 'High-Rise Apartment',
        configuration: '3 & 4 BHK',
        status: 'Under Construction',
        highlights: '36-floor three-tower high-rise community near Kokapet ORR junction.'
      },
      {
        id: 'proj-ramky-astra',
        name: 'Ramky One Astra',
        developerId: 'co-ramky',
        developerName: 'Ramky Estates & Farms',
        corridor: 'Kokapet',
        microMarket: 'Kokapet',
        propertyType: 'High-Rise Apartment',
        configuration: '3 & 4 BHK',
        status: 'New Launch',
        highlights: 'High-density luxury residential towers in Kokapet Golden Mile.'
      }
    ]
  },
  {
    id: 'co-auro',
    name: 'Auro Realty',
    shortName: 'Auro Realty',
    foundedYear: '2016',
    headquarters: 'HITEC City, Hyderabad',
    category: 'Luxury High-Rise & Commercial Developer',
    corridors: ['HITEC City', 'Toli Chowki', 'Narsingi'],
    overview: 'Hyderabad-headquartered developer delivering high-density luxury towers and Grade-A office campuses including Galaxy and Orbit.',
    reraTrackRecord: 'TG-RERA registered across Kohinoor, Pearl, and Regent.',
    projects: [
      {
        id: 'proj-auro-kohinoor',
        name: 'Auro Realty The Kohinoor',
        developerId: 'co-auro',
        developerName: 'Auro Realty',
        corridor: 'HITEC City',
        microMarket: 'Kothaguda – HITEC City',
        propertyType: 'High-Rise Apartment',
        configuration: '2, 3 & 4 BHK',
        status: 'Under Construction',
        highlights: '41-floor 7-tower luxury gated community near HITEC City & Botanical Garden.'
      }
    ]
  },
  {
    id: 'co-cybercity',
    name: 'Cybercity Builders & Developers',
    shortName: 'Cybercity',
    foundedYear: '2005',
    headquarters: 'Hyderabad',
    category: 'High-Rise Residential Developer',
    corridors: ['Moosapet', 'Kukatpally', 'Tellapur'],
    overview: 'Pioneering high-rise residential developer in Hyderabad known for Rainbow Vistas and large urban gated communities.',
    reraTrackRecord: 'TG-RERA registered across Oriana, Westbrook, and Marina Skies.',
    projects: [
      {
        id: 'proj-cybercity-oriana',
        name: 'Cybercity Oriana',
        developerId: 'co-cybercity',
        developerName: 'Cybercity Builders & Developers',
        corridor: 'Moosapet',
        microMarket: 'Moosapet – HITEC City Link',
        propertyType: 'High-Rise Apartment',
        configuration: '2, 3 & 4 BHK',
        status: 'Under Construction',
        highlights: 'Lakefront gated high-rise community adjacent to Idle Lake & HITEC City flyover.'
      }
    ]
  },
  {
    id: 'co-phoenix',
    name: 'Phoenix Group',
    shortName: 'Phoenix',
    foundedYear: '1999',
    headquarters: 'Gachibowli, Hyderabad',
    category: 'Grade-A Commercial IT Park & Luxury Residential Developer',
    corridors: ['Gachibowli', 'Financial District', 'Jubilee Hills'],
    overview: 'Premier Hyderabad commercial IT SEZ and ultra-luxury residential developer with 30M+ sq.ft of commercial & residential spaces.',
    reraTrackRecord: 'TG-RERA registered across Halcyon and Golf Edge.',
    projects: [
      {
        id: 'proj-phoenix-halcyon',
        name: 'Phoenix Halcyon',
        developerId: 'co-phoenix',
        developerName: 'Phoenix Group',
        corridor: 'Jubilee Hills',
        microMarket: 'Jubilee Hills',
        propertyType: 'Ultra-Luxury Sky Villa',
        configuration: '4 BHK Luxury Villas & Residences',
        status: 'Ready to Move',
        highlights: 'Ultra-exclusive low-density luxury residential enclave in Jubilee Hills.'
      }
    ]
  },
  {
    id: 'co-sadguna',
    name: 'Sadguna Properties & Property Studio',
    shortName: 'Sadguna Properties',
    foundedYear: '2003',
    headquarters: 'Hyderabad, Telangana',
    category: 'Real Estate Advisory, Layout Due Diligence & Proptech',
    corridors: ['Hyderabad', 'Neopolis & Kokapet', 'Financial District', 'Tellapur', 'Mokila'],
    overview: 'Founded by Swamy Reddy Javidi with 24+ years of Telangana real estate leadership, establishing verified layout documentation, land due diligence, and TG-RERA compliance benchmarks.',
    reraTrackRecord: 'Independent TG-RERA & HMDA legal title verification and buyer advisory.',
    projects: [
      {
        id: 'proj-sadguna-advisory',
        name: 'Sadguna Properties — Verified Layout & Title Due Diligence',
        developerId: 'co-sadguna',
        developerName: 'Sadguna Properties & Property Studio',
        corridor: 'Hyderabad',
        microMarket: 'All Hyderabad Micro-Markets',
        propertyType: 'Plotted / Advisory',
        configuration: 'HMDA / DTCP / TG-RERA Title & FTL Audit',
        status: 'Advisory Service',
        highlights: 'End-to-end land & project compliance verification, UDS audit, and institutional buyer advisory.'
      }
    ]
  }
];

export const HYDERABAD_REAL_ESTATE_PROJECTS: HyderabadProjectRecord[] =
  HYDERABAD_REAL_ESTATE_COMPANIES.flatMap(company => company.projects);
