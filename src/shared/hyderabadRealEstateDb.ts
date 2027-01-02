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
    corridors: ['Financial District', 'Puppalaguda', 'Nallagandla', 'Tellapur', 'Kompally', 'Gopanpally'],
    overview: 'One of South India\'s largest gated community builders with 70+ delivered residential and commercial projects, known for backward-integrated construction materials and timely handovers.',
    reraTrackRecord: 'TG-RERA registered across active phases; strong completion track record.',
    projects: [
      { id: 'proj-aparna-zenon', name: 'Aparna Zenon', developerId: 'co-aparna', developerName: 'Aparna Constructions & Estates', corridor: 'Financial District', microMarket: 'Puppalaguda – Financial District', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK (1,326 – 2,257 sq.ft)', status: 'Under Construction', highlights: '30.15-acre futuristic gated high-rise community with 14 towers near ORR & Wipro Circle.' },
      { id: 'proj-aparna-newlands', name: 'Aparna Newlands', developerId: 'co-aparna', developerName: 'Aparna Constructions & Estates', corridor: 'Tellapur', microMarket: 'Tellapur – Osman Nagar', propertyType: 'High-Rise Apartment', configuration: '2.5 & 3 BHK', status: 'Under Construction', highlights: '49-acre integrated master-planned high-rise development in the Tellapur growth belt.' },
      { id: 'proj-aparna-moonstone', name: 'Aparna Moonstone', developerId: 'co-aparna', developerName: 'Aparna Constructions & Estates', corridor: 'Gopanpally', microMarket: 'Gopanpally – Gachibowli', propertyType: 'High-Rise Apartment', configuration: '3 & 4 BHK', status: 'New Launch', highlights: 'Ultra-spacious luxury high-rise towers in the Gopanpally–Financial District belt.' },
      { id: 'proj-aparna-sarovar-zenith', name: 'Aparna Sarovar Zenith', developerId: 'co-aparna', developerName: 'Aparna Constructions & Estates', corridor: 'Nallagandla', microMarket: 'Nallagandla Lakefront', propertyType: 'High-Rise Apartment', configuration: '2, 3 & 4 BHK', status: 'Ready to Move', highlights: '24.5-acre lakeside gated community with large clubhouse and central greens.' },
      { id: 'proj-aparna-luxor-park', name: 'Aparna Luxor Park', developerId: 'co-aparna', developerName: 'Aparna Constructions & Estates', corridor: 'Kondapur', microMarket: 'Kondapur Botanical Garden Road', propertyType: 'High-Rise Apartment', configuration: '3 & 4 BHK', status: 'Ready to Move', highlights: 'Premium low-density residential enclave close to HITEC City & Botanical Gardens.' },
      { id: 'proj-aparna-cyberzon', name: 'Aparna CyberZon', developerId: 'co-aparna', developerName: 'Aparna Constructions & Estates', corridor: 'Nallagandla', microMarket: 'Nallagandla', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Ready to Move', highlights: 'Established 21-tower gated residential community in Nallagandla.' },
      { id: 'proj-aparna-kanopy-yellowbells', name: 'Aparna Kanopy YellowBells', developerId: 'co-aparna', developerName: 'Aparna Constructions & Estates', corridor: 'Kompally', microMarket: 'Gundlapochampally – Kompally', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Under Construction', highlights: 'North Hyderabad gated high-rise development near ORR Exit 5.' }
    ]
  },
  {
    id: 'co-myhome',
    name: 'My Home Group',
    shortName: 'My Home',
    foundedYear: '1981',
    headquarters: 'Madhapur / HITEC City, Hyderabad',
    category: 'Mega Township & Grade-A Commercial Developer',
    corridors: ['HITEC City', 'Tellapur', 'Kokapet', 'Narsingi', 'Financial District', 'Neopolis'],
    overview: 'Flagship Hyderabad real estate and infrastructure group with 30M+ sq.ft delivered across ultra-luxury high-rises, mega townships, and Grade-A IT parks.',
    reraTrackRecord: 'TG-RERA compliant across all ongoing townships and commercial towers.',
    projects: [
      { id: 'proj-myhome-bhooja', name: 'My Home Bhooja', developerId: 'co-myhome', developerName: 'My Home Group', corridor: 'HITEC City', microMarket: 'Raidurg – Knowledge City', propertyType: 'High-Rise Apartment', configuration: '3 & 4 BHK (2,595 – 4,070 sq.ft)', status: 'Ready to Move', highlights: '18-acre landmark ultra-luxury high-rise beside Biodiversity Park & Mindspace.' },
      { id: 'proj-myhome-sayuk', name: 'My Home Sayuk', developerId: 'co-myhome', developerName: 'My Home Group', corridor: 'Tellapur', microMarket: 'Tellapur', propertyType: 'High-Rise Apartment', configuration: '2, 2.5 & 3 BHK', status: 'Under Construction', highlights: '25.25-acre 12-tower gated township with 1,00,000+ sq.ft clubhouse.' },
      { id: 'proj-myhome-vipina', name: 'My Home Vipina', developerId: 'co-myhome', developerName: 'My Home Group', corridor: 'Tellapur', microMarket: 'Tellapur', propertyType: 'High-Rise Apartment', configuration: '2.5 & 3 BHK', status: 'Under Construction', highlights: '20-acre high-rise residential community adjacent to My Home Sayuk.' },
      { id: 'proj-myhome-tarkshya', name: 'My Home Tarkshya', developerId: 'co-myhome', developerName: 'My Home Group', corridor: 'Kokapet', microMarket: 'Kokapet ORR Exit 1', propertyType: 'High-Rise Apartment', configuration: '3 BHK (1,957 – 2,235 sq.ft)', status: 'Ready to Move', highlights: 'Four 32-floor residential towers overlooking Gandipet & Kokapet ORR.' },
      { id: 'proj-myhome-grava', name: 'My Home Grava', developerId: 'co-myhome', developerName: 'My Home Group', corridor: 'Neopolis & Kokapet', microMarket: 'Neopolis Kokapet', propertyType: 'Ultra-Luxury Sky Villa', configuration: '4 BHK Sky Residences', status: 'New Launch', highlights: 'Ultra-luxury high-rise towers in HMDA Neopolis mixed-use zone.' },
      { id: 'proj-myhome-apas', name: 'My Home Apas', developerId: 'co-myhome', developerName: 'My Home Group', corridor: 'Kokapet', microMarket: 'Kokapet Lakefront', propertyType: 'Ultra-Luxury Sky Villa', configuration: '3 & 4 BHK', status: 'Under Construction', highlights: '13.5-acre lakeside luxury high-rise development overlooking Kokapet & Osman Sagar.' },
      { id: 'proj-myhome-nishada', name: 'My Home Nishada', developerId: 'co-myhome', developerName: 'My Home Group', corridor: 'Kokapet', microMarket: 'Kokapet – Neopolis', propertyType: 'Ultra-Luxury Sky Villa', configuration: '3 & 4 BHK (3,450 – 4,617 sq.ft)', status: 'Under Construction', highlights: '44-floor signature luxury towers with expansive 4-BHK floor plates.' },
      { id: 'proj-myhome-avatar', name: 'My Home Avatar', developerId: 'co-myhome', developerName: 'My Home Group', corridor: 'Narsingi', microMarket: 'Puppalaguda – Narsingi', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Ready to Move', highlights: '22-acre 10-tower gated community right along Outer Ring Road.' }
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
    reraTrackRecord: 'TG-RERA registered across Provincia, Imperia, Aurelia, Skyra, and Sierra.',
    projects: [
      { id: 'proj-rajapushpa-provincia', name: 'Rajapushpa Provincia', developerId: 'co-rajapushpa', developerName: 'Rajapushpa Properties', corridor: 'Narsingi', microMarket: 'Narsingi – ORR Junction', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK (1,370 – 2,660 sq.ft)', status: 'Under Construction', highlights: '23.75-acre 11-tower gated enclave with 80% open space and twin clubhouses.' },
      { id: 'proj-rajapushpa-imperia', name: 'Rajapushpa Imperia', developerId: 'co-rajapushpa', developerName: 'Rajapushpa Properties', corridor: 'Tellapur', microMarket: 'Tellapur – Osman Nagar', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Under Construction', highlights: '24-acre high-rise development with 40-floor towers in the Tellapur corridor.' },
      { id: 'proj-rajapushpa-aurelia', name: 'Rajapushpa Aurelia', developerId: 'co-rajapushpa', developerName: 'Rajapushpa Properties', corridor: 'Tellapur', microMarket: 'Tellapur', propertyType: 'High-Rise Apartment', configuration: '3 & 4 BHK', status: 'New Launch', highlights: 'Ultra-spacious 48-floor luxury towers with expansive central podiums.' },
      { id: 'proj-rajapushpa-skyra', name: 'Rajapushpa Skyra', developerId: 'co-rajapushpa', developerName: 'Rajapushpa Properties', corridor: 'Neopolis & Kokapet', microMarket: 'Neopolis Kokapet', propertyType: 'Ultra-Luxury Sky Villa', configuration: '3 & 4 BHK', status: 'New Launch', highlights: '56-floor luxury high-rise development in HMDA Neopolis.' },
      { id: 'proj-rajapushpa-sierra', name: 'Rajapushpa Sierra', developerId: 'co-rajapushpa', developerName: 'Rajapushpa Properties', corridor: 'Tellapur', microMarket: 'Tellapur', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'New Launch', highlights: 'Modern high-rise gated community near Tellapur radial road.' },
      { id: 'proj-rajapushpa-casa-luxura', name: 'Rajapushpa Casa Luxura', developerId: 'co-rajapushpa', developerName: 'Rajapushpa Properties', corridor: 'Neopolis & Kokapet', microMarket: 'Neopolis Kokapet', propertyType: 'Ultra-Luxury Sky Villa', configuration: '4 BHK Sky Residences', status: 'New Launch', highlights: 'Bespoke ultra-luxury single-apartment-per-wing residences in Neopolis.' }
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
      { id: 'proj-jayabheri-peak', name: 'Jayabheri The Peak', developerId: 'co-jayabheri', developerName: 'Jayabheri Group', corridor: 'Financial District', microMarket: 'Nanakramguda – Financial District', propertyType: 'Ultra-Luxury Sky Villa', configuration: '4 BHK Sky Mansions (5,000+ sq.ft)', status: 'Ready to Move', highlights: 'Flagship ultra-luxury residential towers with private elevator lobbies in Financial District.' },
      { id: 'proj-jayabheri-nirvana', name: 'Jayabheri The Nirvana', developerId: 'co-jayabheri', developerName: 'Jayabheri Group', corridor: 'Gachibowli', microMarket: 'Gachibowli – Financial District', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Ready to Move', highlights: '7.5-acre green residential community adjacent to Wipro & Microsoft campuses.' },
      { id: 'proj-jayabheri-sahasra', name: 'Jayabheri Sahasra', developerId: 'co-jayabheri', developerName: 'Jayabheri Group', corridor: 'Gachibowli', microMarket: 'Gachibowli', propertyType: 'High-Rise Apartment', configuration: '3 & 4 BHK', status: 'Under Construction', highlights: 'Premium high-rise residential development in the heart of Gachibowli IT belt.' }
    ]
  },
  {
    id: 'co-prestige',
    name: 'Prestige Group',
    shortName: 'Prestige',
    foundedYear: '1986',
    headquarters: 'Bengaluru (Hyderabad Regional HQ: Somajiguda)',
    category: 'Pan-India Master Developer',
    corridors: ['Kokapet', 'Financial District', 'Rajendra Nagar', 'Banjara Hills', 'Neopolis'],
    overview: 'Publicly listed South Indian master developer with marquee high-rise, villa, retail mall, and hospitality developments in Hyderabad.',
    reraTrackRecord: 'TG-RERA registered across Hyderabad residential & township phases.',
    projects: [
      { id: 'proj-prestige-tranquil', name: 'Prestige Tranquil', developerId: 'co-prestige', developerName: 'Prestige Group', corridor: 'Kokapet', microMarket: 'Kokapet', propertyType: 'High-Rise Apartment', configuration: '3 BHK (1,764 – 2,049 sq.ft)', status: 'Ready to Move', highlights: '7.85-acre 4-tower high-rise development with quick access to Kokapet ORR.' },
      { id: 'proj-prestige-high-fields', name: 'Prestige High Fields', developerId: 'co-prestige', developerName: 'Prestige Group', corridor: 'Financial District', microMarket: 'Nanakramguda', propertyType: 'High-Rise Apartment', configuration: '2, 3 & 4 BHK', status: 'Ready to Move', highlights: 'Hyderabad\'s first Disney-themed luxury high-rise community across 21.85 acres.' },
      { id: 'proj-prestige-clairemont', name: 'Prestige Clairemont', developerId: 'co-prestige', developerName: 'Prestige Group', corridor: 'Neopolis & Kokapet', microMarket: 'Neopolis Kokapet', propertyType: 'High-Rise Apartment', configuration: '3 & 4 BHK', status: 'Under Construction', highlights: 'Luxury HMDA Neopolis parcel high-rise overlooking Kokapet lake & ORR.' },
      { id: 'proj-prestige-city-hyd', name: 'The Prestige City Hyderabad', developerId: 'co-prestige', developerName: 'Prestige Group', corridor: 'Rajendra Nagar', microMarket: 'Udma Nagar – Rajendra Nagar', propertyType: 'High-Rise Apartment', configuration: '2, 3 & 4 BHK + Villas (Bellagio)', status: 'Under Construction', highlights: '64-acre integrated mega township overlooking Mulagund Lake with Forum Mall.' },
      { id: 'proj-prestige-spring-heights', name: 'Prestige Spring Heights', developerId: 'co-prestige', developerName: 'Prestige Group', corridor: 'Rajendra Nagar', microMarket: 'Budvel – Rajendra Nagar', propertyType: 'High-Rise Apartment', configuration: '3 & 4 BHK', status: 'New Launch', highlights: 'Lakefront luxury high-rise development near Budvel IT Park & PVNR Expressway.' }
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
      { id: 'proj-brigade-gateway', name: 'Brigade Gateway Neopolis', developerId: 'co-brigade', developerName: 'Brigade Group', corridor: 'Neopolis & Kokapet', microMarket: 'Neopolis Kokapet', propertyType: 'Ultra-Luxury Sky Villa', configuration: '3, 4 & 5 BHK + Commercial / Mall', status: 'New Launch', highlights: '9.7-acre iconic integrated luxury residential, Orion Mall, and World Trade Center hub.' },
      { id: 'proj-brigade-citadel', name: 'Brigade Citadel', developerId: 'co-brigade', developerName: 'Brigade Group', corridor: 'Moti Nagar', microMarket: 'Moti Nagar – Erragadda', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Under Construction', highlights: '11-acre central-west Hyderabad community featuring a heritage banyan courtyard.' }
    ]
  },
  {
    id: 'co-sumadhura',
    name: 'Sumadhura Infracon',
    shortName: 'Sumadhura',
    foundedYear: '1995',
    headquarters: 'Bengaluru & Hyderabad',
    category: 'High-Rise Residential & Luxury Developer',
    corridors: ['Financial District', 'Puppalaguda', 'Kondapur', 'Gachibowli', 'Shamshabad'],
    overview: 'Established South Indian developer with 50+ completed projects across Hyderabad and Bengaluru, delivering high-rise towers and ultra-luxury residences.',
    reraTrackRecord: 'TG-RERA registered across Olympus, Palais Royale, and Gardens by the Brook.',
    projects: [
      { id: 'proj-sumadhura-olympus', name: 'Sumadhura Olympus', developerId: 'co-sumadhura', developerName: 'Sumadhura Infracon', corridor: 'Financial District', microMarket: 'Nanakramguda', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Under Construction', highlights: 'Twin 44-floor skyscrapers with sky-lounge connectivity right off Financial District.' },
      { id: 'proj-sumadhura-palais', name: 'Sumadhura Palais Royale', developerId: 'co-sumadhura', developerName: 'Sumadhura Infracon', corridor: 'Puppalaguda', microMarket: 'Puppalaguda – Financial District', propertyType: 'Ultra-Luxury Sky Villa', configuration: '4 & 5 BHK (3,800 – 6,610 sq.ft)', status: 'New Launch', highlights: 'Palatial 52-floor ultra-luxury towers overlooking Khajaguda & Financial District.' },
      { id: 'proj-sumadhura-gardens-brook', name: 'Sumadhura Gardens by the Brook', developerId: 'co-sumadhura', developerName: 'Sumadhura Infracon', corridor: 'Shamshabad', microMarket: 'Shamshabad ORR', propertyType: 'High-Rise Apartment', configuration: '2, 2.5 & 3 BHK', status: 'Under Construction', highlights: '10-acre gated residential development close to RGIA & Aerocity.' }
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
      { id: 'proj-candeur-skyline', name: 'Candeur Skyline', developerId: 'co-candeur', developerName: 'Candeur Developers', corridor: 'Financial District', microMarket: 'Puppalaguda – Financial District', propertyType: 'Ultra-Luxury Sky Villa', configuration: '4 BHK Sky Residences (6,520 – 11,999 sq.ft)', status: 'Under Construction', highlights: '58-floor iconic towers ranked among Hyderabad\'s tallest residential skyscrapers.' },
      { id: 'proj-candeur-crescent', name: 'Candeur Crescent', developerId: 'co-candeur', developerName: 'Candeur Developers', corridor: 'Serilingampally', microMarket: 'Lingampally – Gachibowli', propertyType: 'High-Rise Apartment', configuration: '2.5 & 3 BHK', status: 'Under Construction', highlights: '5.5-acre 50-floor high-rise community near Lingampally MMTS & HITEC City.' },
      { id: 'proj-candeur-lakescape', name: 'Candeur Lakescape', developerId: 'co-candeur', developerName: 'Candeur Developers', corridor: 'Kondapur', microMarket: 'Kondapur', propertyType: 'High-Rise Apartment', configuration: '2, 2.5 & 3 BHK', status: 'Under Construction', highlights: '9.11-acre lakeview high-rise development near Kondapur & Gachibowli.' }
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
      { id: 'proj-sas-crown', name: 'SAS Crown', developerId: 'co-sas', developerName: 'SAS Infra', corridor: 'Kokapet', microMarket: 'Kokapet Golden Mile', propertyType: 'Ultra-Luxury Sky Villa', configuration: '4 & 5 BHK Sky Villas (6,565 – 8,811 sq.ft)', status: 'Under Construction', highlights: '57-floor 5-tower ultra-luxury sky villa development on Kokapet Golden Mile Road.' },
      { id: 'proj-sas-itower', name: 'SAS iTower', developerId: 'co-sas', developerName: 'SAS Infra', corridor: 'Financial District', microMarket: 'Khajaguda – Financial District', propertyType: 'Commercial / IT Park', configuration: 'Grade-A IT & Retail Suites', status: 'Operational', highlights: 'High-rise Grade-A commercial & IT workspace tower in Khajaguda.' }
    ]
  },
  {
    id: 'co-vasavi',
    name: 'Vasavi Group',
    shortName: 'Vasavi',
    foundedYear: '1994',
    headquarters: 'Hyderabad',
    category: 'Residential High-Rise & Commercial Developer',
    corridors: ['Narsingi', 'Kondapur', 'Kukatpally', 'LB Nagar', 'Uppal'],
    overview: 'Three-decade-old Hyderabad developer delivering large gated residential communities and commercial complexes across East and West Hyderabad.',
    reraTrackRecord: 'TG-RERA registered across Vasavi Atlantis, Ananda Nilayam, Sarovar, and Skyla.',
    projects: [
      { id: 'proj-vasavi-atlantis', name: 'Vasavi Atlantis', developerId: 'co-vasavi', developerName: 'Vasavi Group', corridor: 'Narsingi', microMarket: 'Narsingi – Financial District', propertyType: 'High-Rise Apartment', configuration: '2, 3 & 4 BHK', status: 'Under Construction', highlights: '12-acre 8-tower 45-floor lakefront development along Outer Ring Road.' },
      { id: 'proj-vasavi-ananda', name: 'Vasavi Ananda Nilayam', developerId: 'co-vasavi', developerName: 'Vasavi Group', corridor: 'LB Nagar', microMarket: 'LB Nagar – East Hyderabad', propertyType: 'High-Rise Apartment', configuration: '2, 3 & 4 BHK', status: 'Under Construction', highlights: '29-acre gated high-rise township with direct metro access in East Hyderabad.' },
      { id: 'proj-vasavi-crown-east', name: 'Vasavi Crown East', developerId: 'co-vasavi', developerName: 'Vasavi Group', corridor: 'Uppal', microMarket: 'Uppal – East Hyderabad', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Under Construction', highlights: 'Modern high-rise residential enclave in the Uppal metro corridor.' },
      { id: 'proj-vasavi-skyla', name: 'Vasavi Skyla', developerId: 'co-vasavi', developerName: 'Vasavi Group', corridor: 'HITEC City', microMarket: 'Kothaguda – HITEC City', propertyType: 'High-Rise Apartment', configuration: '3 & 4 BHK', status: 'Under Construction', highlights: '5-tower luxury residential community near HITEC City.' }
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
      { id: 'proj-lansum-elena', name: 'Lansum Elena', developerId: 'co-lansum', developerName: 'Lansum Properties', corridor: 'Kokapet', microMarket: 'Kokapet', propertyType: 'Ultra-Luxury Sky Villa', configuration: '3 & 4 BHK (2,640 – 3,775 sq.ft)', status: 'Under Construction', highlights: '55-floor twin luxury towers with dual-aspect ventilation and sky deck amenities.' },
      { id: 'proj-lansum-eldorado', name: 'Lansum Eldorado', developerId: 'co-lansum', developerName: 'Lansum Properties', corridor: 'Narsingi', microMarket: 'Narsingi', propertyType: 'High-Rise Apartment', configuration: '3 BHK', status: 'Ready to Move', highlights: '4.4-acre twin-tower gated community overlooking Narsingi & Gandipet.' },
      { id: 'proj-lansum-encanto', name: 'Lansum Encanto', developerId: 'co-lansum', developerName: 'Lansum Properties', corridor: 'Puppalaguda', microMarket: 'Puppalaguda – Financial District', propertyType: 'High-Rise Apartment', configuration: '3 & 4 BHK', status: 'New Launch', highlights: 'Luxury residential towers in Puppalaguda.' }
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
    reraTrackRecord: 'TG-RERA registered across Honer Vivantis, Aquantis, Signatis, and Richmont.',
    projects: [
      { id: 'proj-honer-aquantis', name: 'Honer Aquantis', developerId: 'co-honer', developerName: 'Honer Homes', corridor: 'Gopanpally', microMarket: 'Gopanpally – Financial District', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Ready to Move', highlights: '10.5-acre 6-tower residential community near Wipro Circle & Tellapur.' },
      { id: 'proj-honer-richmont', name: 'Honer Richmont', developerId: 'co-honer', developerName: 'Honer Homes', corridor: 'Gopanpally', microMarket: 'Gopanpally – Tellapur', propertyType: 'Gated Villa', configuration: '4 & 5 BHK Triplex Villas', status: 'Under Construction', highlights: '29-acre ultra-luxury gated villa community adjacent to Financial District.' },
      { id: 'proj-honer-signatis', name: 'Honer Signatis', developerId: 'co-honer', developerName: 'Honer Homes', corridor: 'Kukatpally', microMarket: 'IDL Lake – Kukatpally', propertyType: 'High-Rise Apartment', configuration: '3 & 4 BHK', status: 'Under Construction', highlights: '27.5-acre lakefront gated high-rise community near HITEC City link.' }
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
    reraTrackRecord: 'TG-RERA registered across Treasor, Vesta, Floresta, and Pinnacle.',
    projects: [
      { id: 'proj-hallmark-treasor', name: 'Hallmark Treasor', developerId: 'co-hallmark', developerName: 'Hallmark Builders', corridor: 'Kokapet', microMarket: 'Kokapet', propertyType: 'High-Rise Apartment', configuration: '3 & 4 BHK', status: 'Under Construction', highlights: '29-floor luxury towers in Kokapet with quick ORR Exit 1 connectivity.' },
      { id: 'proj-hallmark-vesta', name: 'Hallmark Vesta', developerId: 'co-hallmark', developerName: 'Hallmark Builders', corridor: 'Patancheru', microMarket: 'Patancheru – ORR Exit 3', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Under Construction', highlights: 'Gated residential apartments along the Patancheru–Kollur corridor.' }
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
      { id: 'proj-dsr-classe', name: 'DSR The Classe', developerId: 'co-dsr', developerName: 'DSR Builders & Developers', corridor: 'Kokapet', microMarket: 'Kokapet', propertyType: 'Ultra-Luxury Sky Villa', configuration: '3 & 4 BHK (2,552 – 3,939 sq.ft)', status: 'Under Construction', highlights: 'Four 28-floor luxury towers near Gandipet Lake and Kokapet Golden Mile.' },
      { id: 'proj-dsr-skymarq', name: 'DSR Skymarq', developerId: 'co-dsr', developerName: 'DSR Builders & Developers', corridor: 'Puppalaguda', microMarket: 'Puppalaguda – Financial District', propertyType: 'Ultra-Luxury Sky Villa', configuration: '4 BHK (3,999 – 5,454 sq.ft)', status: 'Under Construction', highlights: '44-floor signature sky residences overlooking Khajaguda & Financial District.' },
      { id: 'proj-dsr-valar', name: 'DSR Valar', developerId: 'co-dsr', developerName: 'DSR Builders & Developers', corridor: 'Kokapet', microMarket: 'Kokapet', propertyType: 'High-Rise Apartment', configuration: '4 BHK', status: 'New Launch', highlights: 'Boutique ultra-luxury residences in Kokapet.' }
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
      { id: 'proj-poulomi-palazzo', name: 'Poulomi Palazzo', developerId: 'co-poulomi', developerName: 'Poulomi Estates', corridor: 'Kokapet', microMarket: 'Kokapet', propertyType: 'Ultra-Luxury Sky Villa', configuration: '4 BHK (6,225 – 8,100 sq.ft)', status: 'Under Construction', highlights: '55-floor iconic single-residence-per-wing luxury tower in Kokapet.' },
      { id: 'proj-poulomi-avante', name: 'Poulomi Avante', developerId: 'co-poulomi', developerName: 'Poulomi Estates', corridor: 'Kokapet', microMarket: 'Kokapet', propertyType: 'High-Rise Apartment', configuration: '2.5 & 3 BHK', status: 'Ready to Move', highlights: 'Contemporary gated apartments in Kokapet.' }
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
      { id: 'proj-ramky-odyssey', name: 'Ramky One Odyssey', developerId: 'co-ramky', developerName: 'Ramky Estates & Farms', corridor: 'Kokapet', microMarket: 'Kokapet – Narsingi', propertyType: 'High-Rise Apartment', configuration: '3 & 4 BHK', status: 'Under Construction', highlights: '36-floor three-tower high-rise community near Kokapet ORR junction.' },
      { id: 'proj-ramky-astra', name: 'Ramky One Astra', developerId: 'co-ramky', developerName: 'Ramky Estates & Farms', corridor: 'Kokapet', microMarket: 'Kokapet', propertyType: 'High-Rise Apartment', configuration: '3 & 4 BHK', status: 'New Launch', highlights: 'High-density luxury residential towers in Kokapet Golden Mile.' },
      { id: 'proj-ramky-discovery-city', name: 'Ramky Discovery City', developerId: 'co-ramky', developerName: 'Ramky Estates & Farms', corridor: 'Tukkuguda', microMarket: 'Srisailam Highway – Tukkuguda', propertyType: 'Gated Villa', configuration: 'Villas & Plotted Township', status: 'Ready to Move', highlights: '600-acre integrated residential & commercial township near RGIA.' }
    ]
  },
  {
    id: 'co-auro',
    name: 'Auro Realty',
    shortName: 'Auro Realty',
    foundedYear: '2016',
    headquarters: 'HITEC City, Hyderabad',
    category: 'Luxury High-Rise & Commercial Developer',
    corridors: ['HITEC City', 'Toli Chowki', 'Narsingi', 'Patancheru'],
    overview: 'Hyderabad-headquartered developer delivering high-density luxury towers and Grade-A office campuses including Galaxy and Orbit.',
    reraTrackRecord: 'TG-RERA registered across Kohinoor, Pearl, Regent, and Sansa County.',
    projects: [
      { id: 'proj-auro-kohinoor', name: 'Auro Realty The Kohinoor', developerId: 'co-auro', developerName: 'Auro Realty', corridor: 'HITEC City', microMarket: 'Kothaguda – HITEC City', propertyType: 'High-Rise Apartment', configuration: '2, 3 & 4 BHK', status: 'Under Construction', highlights: '41-floor 7-tower luxury gated community near HITEC City & Botanical Garden.' },
      { id: 'proj-auro-regent', name: 'Auro Realty The Regent', developerId: 'co-auro', developerName: 'Auro Realty', corridor: 'Kondapur', microMarket: 'Kondapur', propertyType: 'High-Rise Apartment', configuration: '3 BHK', status: 'Under Construction', highlights: '10.3-acre residential high-rise near HITEC City & Kondapur.' },
      { id: 'proj-auro-sansa', name: 'Auro Realty Sansa County', developerId: 'co-auro', developerName: 'Auro Realty', corridor: 'Patancheru', microMarket: 'Patancheru', propertyType: 'Gated Villa', configuration: '4 BHK Villas', status: 'Under Construction', highlights: '30-acre gated villa township near ORR Exit 3.' }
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
      { id: 'proj-cybercity-oriana', name: 'Cybercity Oriana', developerId: 'co-cybercity', developerName: 'Cybercity Builders & Developers', corridor: 'Moosapet', microMarket: 'Moosapet – HITEC City Link', propertyType: 'High-Rise Apartment', configuration: '2, 3 & 4 BHK', status: 'Under Construction', highlights: 'Lakefront gated high-rise community adjacent to Idle Lake & HITEC City flyover.' },
      { id: 'proj-cybercity-westbrook', name: 'Cybercity Westbrook', developerId: 'co-cybercity', developerName: 'Cybercity Builders & Developers', corridor: 'Kokapet', microMarket: 'Kokapet', propertyType: 'High-Rise Apartment', configuration: '2, 3 & 4 BHK', status: 'Under Construction', highlights: '35-floor residential towers near Kokapet ORR Exit 1.' }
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
      { id: 'proj-phoenix-halcyon', name: 'Phoenix Halcyon', developerId: 'co-phoenix', developerName: 'Phoenix Group', corridor: 'Jubilee Hills', microMarket: 'Jubilee Hills', propertyType: 'Ultra-Luxury Sky Villa', configuration: '4 BHK Luxury Villas & Residences', status: 'Ready to Move', highlights: 'Ultra-exclusive low-density luxury residential enclave in Jubilee Hills.' },
      { id: 'proj-phoenix-aquila', name: 'Phoenix Aquila', developerId: 'co-phoenix', developerName: 'Phoenix Group', corridor: 'Gachibowli', microMarket: 'Gachibowli', propertyType: 'Commercial / IT Park', configuration: 'Grade-A IT SEZ Towers', status: 'Operational', highlights: 'Flagship Grade-A commercial campus in Gachibowli Financial District.' }
    ]
  },
  {
    id: 'co-godrej',
    name: 'Godrej Properties',
    shortName: 'Godrej',
    foundedYear: '1990',
    headquarters: 'Mumbai (Hyderabad Regional Office: Financial District)',
    category: 'National Tier-1 Residential Developer',
    corridors: ['Kokapet', 'Rajendra Nagar'],
    overview: 'Pan-India Tier-1 listed developer expanding aggressively into West & South Hyderabad with high-rise luxury developments.',
    reraTrackRecord: 'TG-RERA registered across Godrej Madison Avenue and Godrej Regal Pavilion.',
    projects: [
      { id: 'proj-godrej-madison', name: 'Godrej Madison Avenue', developerId: 'co-godrej', developerName: 'Godrej Properties', corridor: 'Kokapet', microMarket: 'Kokapet Golden Mile', propertyType: 'High-Rise Apartment', configuration: '3 & 4 BHK', status: 'New Launch', highlights: '50-floor Manhattan-inspired luxury residential tower on Kokapet Golden Mile.' },
      { id: 'proj-godrej-regal-pavilion', name: 'Godrej Regal Pavilion', developerId: 'co-godrej', developerName: 'Godrej Properties', corridor: 'Rajendra Nagar', microMarket: 'Gaganpahad – Rajendra Nagar', propertyType: 'High-Rise Apartment', configuration: '2, 3 & 4 BHK', status: 'New Launch', highlights: '13-acre royal-themed luxury gated community near PVNR Expressway.' }
    ]
  },
  {
    id: 'co-lodha',
    name: 'Lodha Group (Macrotech Developers)',
    shortName: 'Lodha',
    foundedYear: '1980',
    headquarters: 'Mumbai (Hyderabad Office: Kukatpally / HITEC City)',
    category: 'National Luxury & High-Rise Developer',
    corridors: ['Kukatpally', 'HITEC City'],
    overview: 'India\'s premier luxury real estate developer with flagship high-rise towers in Hyderabad\'s Kukatpally–HITEC corridor.',
    reraTrackRecord: 'Completed and TG-RERA compliant across Bellezza and Meridian.',
    projects: [
      { id: 'proj-lodha-bellezza', name: 'Lodha Bellezza', developerId: 'co-lodha', developerName: 'Lodha Group (Macrotech Developers)', corridor: 'Kukatpally', microMarket: 'KPHB – HITEC City Link', propertyType: 'Ultra-Luxury Sky Villa', configuration: '3 & 4 BHK Sky Villas', status: 'Ready to Move', highlights: 'Iconic luxury sky-villa residential towers overlooking IDL Lake.' },
      { id: 'proj-lodha-meridian', name: 'Lodha Meridian', developerId: 'co-lodha', developerName: 'Lodha Group (Macrotech Developers)', corridor: 'Kukatpally', microMarket: 'KPHB – HITEC City Link', propertyType: 'High-Rise Apartment', configuration: '2, 3 & 4 BHK', status: 'Ready to Move', highlights: '35-floor luxury gated residential community near HITEC City MMTS.' }
    ]
  },
  {
    id: 'co-sobha',
    name: 'Sobha Limited',
    shortName: 'Sobha',
    foundedYear: '1995',
    headquarters: 'Bengaluru (Hyderabad Office: Somajiguda)',
    category: 'Backward-Integrated Luxury Developer',
    corridors: ['Somajiguda', 'Central Hyderabad'],
    overview: 'Renowned South Indian luxury developer known for German-engineered precast & in-house quality standards.',
    reraTrackRecord: 'TG-RERA registered for Sobha Waterfront.',
    projects: [
      { id: 'proj-sobha-waterfront', name: 'Sobha Waterfront', developerId: 'co-sobha', developerName: 'Sobha Limited', corridor: 'Somajiguda', microMarket: 'Somajiguda – Hussain Sagar', propertyType: 'High-Rise Apartment', configuration: '3 & 4 BHK', status: 'Under Construction', highlights: 'Luxury residential development overlooking Hussain Sagar Lake in Central Hyderabad.' }
    ]
  },
  {
    id: 'co-sattva',
    name: 'Sattva Group (Salarpuria Sattva)',
    shortName: 'Sattva',
    foundedYear: '1993',
    headquarters: 'Bengaluru & Hyderabad',
    category: 'Grade-A Commercial IT Park & Luxury Residential Developer',
    corridors: ['HITEC City', 'Gachibowli', 'Necklace Road', 'Financial District'],
    overview: 'One of Hyderabad\'s largest Grade-A IT workspace and luxury residential developers (Knowledge City, Knowledge Capital, Magnus).',
    reraTrackRecord: 'TG-RERA registered across Necklace Pride, Magnus, and upcoming residential towers.',
    projects: [
      { id: 'proj-sattva-necklace-pride', name: 'Sattva Necklace Pride', developerId: 'co-sattva', developerName: 'Sattva Group (Salarpuria Sattva)', corridor: 'Tank Bund / Necklace Road', microMarket: 'Kavadiguda – Necklace Road', propertyType: 'High-Rise Apartment', configuration: '2, 3 & 4 BHK', status: 'Ready to Move', highlights: 'Landmark residential enclave overlooking Hussain Sagar Lake.' },
      { id: 'proj-sattva-knowledge-city', name: 'Sattva Knowledge City', developerId: 'co-sattva', developerName: 'Sattva Group (Salarpuria Sattva)', corridor: 'HITEC City', microMarket: 'Raidurg – HITEC City', propertyType: 'Commercial / IT Park', configuration: '7M+ sq.ft Grade-A IT Park', status: 'Operational', highlights: 'Premier global enterprise tech campus in Raidurg.' }
    ]
  },
  {
    id: 'co-casagrand',
    name: 'Casagrand',
    shortName: 'Casagrand',
    foundedYear: '2004',
    headquarters: 'Chennai (Hyderabad Regional Office: Jubilee Hills)',
    category: 'South Indian Villa & High-Rise Developer',
    corridors: ['Mamidpally', 'Attapur', 'Kompally', 'Gandi Maisamma'],
    overview: 'Major South Indian residential builder delivering gated villas and lifestyle apartment communities across South & North Hyderabad.',
    reraTrackRecord: 'TG-RERA registered across Hanford, Evon, and Windsor Court.',
    projects: [
      { id: 'proj-casagrand-hanford', name: 'Casagrand Hanford', developerId: 'co-casagrand', developerName: 'Casagrand', corridor: 'Mamidpally', microMarket: 'Mamidpally – Airport Road', propertyType: 'Gated Villa', configuration: '4 BHK Luxury Villas', status: 'Under Construction', highlights: '10-acre gated luxury villa community near Shamshabad RGIA.' },
      { id: 'proj-casagrand-evon', name: 'Casagrand Evon', developerId: 'co-casagrand', developerName: 'Casagrand', corridor: 'Kompally', microMarket: 'Kompally', propertyType: 'High-Rise Apartment', configuration: '3 & 4 BHK', status: 'New Launch', highlights: 'Contemporary gated apartment community in North Hyderabad.' }
    ]
  },
  {
    id: 'co-urbanrise',
    name: 'Urbanrise (Alliance Group)',
    shortName: 'Urbanrise',
    foundedYear: '2007',
    headquarters: 'Chennai & Hyderabad',
    category: 'High-Density Gated Community Developer',
    corridors: ['Bachupally', 'Ameenpur', 'Miyapur'],
    overview: 'South India\'s largest residential developer by volume in mid-segment & aspirational gated high-rises.',
    reraTrackRecord: 'TG-RERA registered across On Cloud 33 and The World of Joy.',
    projects: [
      { id: 'proj-urbanrise-cloud33', name: 'Urbanrise On Cloud 33', developerId: 'co-urbanrise', developerName: 'Urbanrise (Alliance Group)', corridor: 'Bachupally', microMarket: 'Bachupally – Miyapur', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Under Construction', highlights: '9.15-acre 33-floor gated high-rise community with rooftop amenities.' },
      { id: 'proj-urbanrise-world-joy', name: 'Urbanrise The World of Joy', developerId: 'co-urbanrise', developerName: 'Urbanrise (Alliance Group)', corridor: 'Miyapur', microMarket: 'Ameenpur – Miyapur', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Under Construction', highlights: '42-floor residential towers in the Ameenpur–Miyapur belt.' }
    ]
  },
  {
    id: 'co-vertex',
    name: 'Vertex Homes',
    shortName: 'Vertex',
    foundedYear: '1994',
    headquarters: 'Hyderabad',
    category: 'Residential High-Rise & Villa Developer',
    corridors: ['Nizampet', 'Kukatpally', 'Nallagandla', 'Miyapur'],
    overview: 'Three-decade-old Hyderabad developer with 30+ delivered residential & plotted projects in West & North-West Hyderabad.',
    reraTrackRecord: 'TG-RERA registered across Vertex Viraat, Kingston Park, and 33 West.',
    projects: [
      { id: 'proj-vertex-viraat', name: 'Vertex Viraat', developerId: 'co-vertex', developerName: 'Vertex Homes', corridor: 'Miyapur', microMarket: 'Brindavan Colony – Miyapur', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Under Construction', highlights: '30-floor 6-tower residential gated community near Miyapur Metro.' },
      { id: 'proj-vertex-kingston', name: 'Vertex Kingston Park', developerId: 'co-vertex', developerName: 'Vertex Homes', corridor: 'Nallagandla', microMarket: 'Nallagandla – Tellapur', propertyType: 'Gated Villa', configuration: '4 BHK Luxury Villas', status: 'Under Construction', highlights: '40-acre gated villa community near Nallagandla & ORR.' }
    ]
  },
  {
    id: 'co-smr',
    name: 'SMR Holdings',
    shortName: 'SMR Vinay',
    foundedYear: '1994',
    headquarters: 'Hyderabad',
    category: 'High-Rise & Villa Developer',
    corridors: ['Kondapur', 'Miyapur', 'Bandlaguda Jagir'],
    overview: 'Established Hyderabad & Bengaluru developer behind the SMR Vinay residential portfolio.',
    reraTrackRecord: 'TG-RERA registered across Iconia and Boulder Woods.',
    projects: [
      { id: 'proj-smr-iconia', name: 'SMR Vinay Iconia', developerId: 'co-smr', developerName: 'SMR Holdings', corridor: 'Kondapur', microMarket: 'Kondapur – HITEC City', propertyType: 'High-Rise Apartment', configuration: '2, 3 & 4 BHK', status: 'Ready to Move', highlights: '22-acre 11-tower gated community in the heart of Kondapur.' },
      { id: 'proj-smr-boulder-woods', name: 'SMR Vinay Boulder Woods', developerId: 'co-smr', developerName: 'SMR Holdings', corridor: 'Bandlaguda Jagir', microMarket: 'Bandlaguda – Rajendra Nagar', propertyType: 'Gated Villa', configuration: '3 & 4 BHK Villas', status: 'Ready to Move', highlights: 'Gated villa community with natural rock formations.' }
    ]
  },
  {
    id: 'co-eipl',
    name: 'EIPL Group',
    shortName: 'EIPL',
    foundedYear: '2006',
    headquarters: 'Hyderabad',
    category: 'Gated Community & Villa Developer',
    corridors: ['Puppalaguda', 'Manikonda', 'Gandipet', 'Narsingi'],
    overview: 'Hyderabad-based residential developer known for value-luxury gated apartments and villas near Financial District.',
    reraTrackRecord: 'TG-RERA registered across Apila, Corner Stone, and Rivera.',
    projects: [
      { id: 'proj-eipl-apila', name: 'EIPL Apila', developerId: 'co-eipl', developerName: 'EIPL Group', corridor: 'Gandipet', microMarket: 'Gandipet – Kokapet', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Ready to Move', highlights: '8.7-acre gated residential enclave along Gandipet Main Road.' },
      { id: 'proj-eipl-cornerstone', name: 'EIPL Corner Stone', developerId: 'co-eipl', developerName: 'EIPL Group', corridor: 'Puppalaguda', microMarket: 'Puppalaguda – Financial District', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Ready to Move', highlights: 'Gated community minutes from Financial District.' }
    ]
  },
  {
    id: 'co-muppa',
    name: 'Muppa Projects India',
    shortName: 'Muppa',
    foundedYear: '2011',
    headquarters: 'Hyderabad',
    category: 'Gated Community & Villa Developer',
    corridors: ['Tellapur', 'Osman Nagar', 'Narsingi'],
    overview: 'Hyderabad residential developer focused on high-rise apartments and gated villas in the Tellapur–Osman Nagar growth belt.',
    reraTrackRecord: 'TG-RERA registered across Muppa\'s Melody and Indraprastha.',
    projects: [
      { id: 'proj-muppa-melody', name: 'Muppa\'s Melody', developerId: 'co-muppa', developerName: 'Muppa Projects India', corridor: 'Osman Nagar', microMarket: 'Osman Nagar – Tellapur', propertyType: 'High-Rise Apartment', configuration: '2, 2.5 & 3 BHK', status: 'Under Construction', highlights: '8.33-acre 7-tower residential community near ORR Exit 2.' },
      { id: 'proj-muppa-indraprastha', name: 'Muppa\'s Indraprastha', developerId: 'co-muppa', developerName: 'Muppa Projects India', corridor: 'Tellapur', microMarket: 'Tellapur', propertyType: 'Gated Villa', configuration: '4 BHK Villas', status: 'Ready to Move', highlights: '36-acre luxury gated villa enclave in Tellapur.' }
    ]
  },
  {
    id: 'co-navanaami',
    name: 'Navanaami Projects',
    shortName: 'Navanaami',
    foundedYear: '2010',
    headquarters: 'Hyderabad',
    category: 'Ultra-Luxury Sky Villa Developer',
    corridors: ['Kokapet', 'Narsingi'],
    overview: 'Boutique luxury residential developer crafting ultra-low-density sky mansions in West Hyderabad.',
    reraTrackRecord: 'TG-RERA registered for Navanaami Megaleio.',
    projects: [
      { id: 'proj-navanaami-megaleio', name: 'Navanaami Megaleio', developerId: 'co-navanaami', developerName: 'Navanaami Projects', corridor: 'Narsingi', microMarket: 'TSPA Appa Junction – Narsingi', propertyType: 'Ultra-Luxury Sky Villa', configuration: '4 BHK Sky Mansions (8,888 – 11,111 sq.ft)', status: 'Under Construction', highlights: '50-floor ultra-luxury twin towers with private sky pools.' }
    ]
  },
  {
    id: 'co-ira',
    name: 'IRA Realty',
    shortName: 'IRA Realty',
    foundedYear: '2018',
    headquarters: 'Hyderabad',
    category: 'Residential High-Rise & Villa Developer',
    corridors: ['Kollur', 'Narsingi', 'Adibatla', 'Mokila'],
    overview: 'Fast-growing Hyderabad developer delivering gated villa & high-rise communities across ORR corridors.',
    reraTrackRecord: 'TG-RERA registered across Ira Elevate, M3, and Aspiration.',
    projects: [
      { id: 'proj-ira-elevate', name: 'IRA Elevate', developerId: 'co-ira', developerName: 'IRA Realty', corridor: 'Kollur', microMarket: 'Kollur – ORR Exit 2', propertyType: 'Gated Villa', configuration: '4 BHK Triplex Villas', status: 'Under Construction', highlights: 'Contemporary gated villa community near Kollur ORR.' },
      { id: 'proj-ira-aspiration', name: 'IRA Aspiration', developerId: 'co-ira', developerName: 'IRA Realty', corridor: 'Kollur', microMarket: 'Kollur', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Under Construction', highlights: 'High-rise residential apartments in Kollur.' }
    ]
  },
  {
    id: 'co-vamsiram',
    name: 'Vamsiram Builders',
    shortName: 'Vamsiram',
    foundedYear: '1997',
    headquarters: 'Jubilee Hills, Hyderabad',
    category: 'Commercial & Luxury Residential Developer',
    corridors: ['Jubilee Hills', 'HITEC City', 'Gachibowli', 'Khajaguda'],
    overview: 'Prominent Hyderabad commercial IT tower and luxury residential builder across Jubilee Hills and HITEC City.',
    reraTrackRecord: 'TG-RERA compliant across residential & commercial developments.',
    projects: [
      { id: 'proj-vamsiram-manhattan', name: 'Vamsiram Manhattan', developerId: 'co-vamsiram', developerName: 'Vamsiram Builders', corridor: 'Khajaguda', microMarket: 'Khajaguda – Financial District', propertyType: 'Ultra-Luxury Sky Villa', configuration: '3 & 4 BHK', status: 'Under Construction', highlights: 'High-rise luxury residential enclave near Financial District.' },
      { id: 'proj-vamsiram-jyothi-cosmos', name: 'Vamsiram Jyothi Cosmos', developerId: 'co-vamsiram', developerName: 'Vamsiram Builders', corridor: 'Gachibowli', microMarket: 'Gachibowli', propertyType: 'Commercial / IT Park', configuration: 'Grade-A IT Office Spaces', status: 'Operational', highlights: 'Grade-A commercial workspace hub in Gachibowli.' }
    ]
  },
  {
    id: 'co-radhey',
    name: 'Radhey Constructions',
    shortName: 'Radhey',
    foundedYear: '1996',
    headquarters: 'Hyderabad',
    category: 'Luxury Villa & High-Rise Developer',
    corridors: ['Tellapur', 'Kollur', 'Kondapur'],
    overview: 'Boutique Hyderabad builder known for gated villa communities like Radhey Skye and Radhey Raaga.',
    reraTrackRecord: 'TG-RERA registered across Radhey Skye and Panorama.',
    projects: [
      { id: 'proj-radhey-skye', name: 'Radhey Skye', developerId: 'co-radhey', developerName: 'Radhey Constructions', corridor: 'Kollur', microMarket: 'Velimela – Kollur', propertyType: 'Gated Villa', configuration: '4 BHK Luxury Villas', status: 'Under Construction', highlights: '40-acre luxury gated villa enclave along ORR Exit 2.' },
      { id: 'proj-radhey-raaga', name: 'Radhey Raaga', developerId: 'co-radhey', developerName: 'Radhey Constructions', corridor: 'Patancheru', microMarket: 'Patancheru – Tellapur', propertyType: 'Gated Villa', configuration: '3 & 4 BHK Villas', status: 'Ready to Move', highlights: 'Gated villa community in West Hyderabad.' }
    ]
  },
  {
    id: 'co-aakriti',
    name: 'Aakriti Constructions & Developers',
    shortName: 'Aakriti',
    foundedYear: '2009',
    headquarters: 'Tellapur, Hyderabad',
    category: 'Residential Apartment & Villa Developer',
    corridors: ['Tellapur', 'Nallagandla', 'Miyapur'],
    overview: 'Hyderabad residential developer focused on mid-to-premium gated communities in the Tellapur–Nallagandla belt.',
    reraTrackRecord: 'TG-RERA registered across Aakriti Miro and Cyan.',
    projects: [
      { id: 'proj-aakriti-miro', name: 'Aakriti Miro', developerId: 'co-aakriti', developerName: 'Aakriti Constructions & Developers', corridor: 'Nallagandla', microMarket: 'Nallagandla', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Ready to Move', highlights: 'Gated residential community in Nallagandla.' },
      { id: 'proj-aakriti-cyan', name: 'Aakriti Cyan', developerId: 'co-aakriti', developerName: 'Aakriti Constructions & Developers', corridor: 'Tellapur', microMarket: 'Tellapur', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Under Construction', highlights: 'Residential high-rise community in Tellapur.' }
    ]
  },
  {
    id: 'co-incor',
    name: 'Incor Infrastructure',
    shortName: 'Incor',
    foundedYear: '2006',
    headquarters: 'Hyderabad',
    category: 'High-Rise & Integrated Community Developer',
    corridors: ['Kukatpally', 'Appa Junction', 'Patancheru'],
    overview: 'Hyderabad developer behind PBEL City, One City, and Lake City residential communities.',
    reraTrackRecord: 'TG-RERA registered across Incor Lake City and One City.',
    projects: [
      { id: 'proj-incor-lakecity', name: 'Incor Lake City', developerId: 'co-incor', developerName: 'Incor Infrastructure', corridor: 'Patancheru', microMarket: 'Patancheru', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Under Construction', highlights: 'Lakefront residential community along NH-65.' },
      { id: 'proj-incor-pbel', name: 'PBEL City Hyderabad', developerId: 'co-incor', developerName: 'Incor Infrastructure', corridor: 'Appa Junction', microMarket: 'TSPA Appa Junction – ORR', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Ready to Move', highlights: '25-acre integrated gated residential community near ORR.' }
    ]
  },
  {
    id: 'co-ghr',
    name: 'GHR Infra',
    shortName: 'GHR Infra',
    foundedYear: '2016',
    headquarters: 'Hyderabad',
    category: 'Luxury High-Rise & Villa Developer',
    corridors: ['Kollur', 'Kondapur', 'Neopolis'],
    overview: 'Hyderabad luxury residential builder delivering sustainable high-rises and gated villas.',
    reraTrackRecord: 'TG-RERA registered across Callisto, Titania, and The Cascades Neopolis.',
    projects: [
      { id: 'proj-ghr-callisto', name: 'GHR Callisto', developerId: 'co-ghr', developerName: 'GHR Infra', corridor: 'Kollur', microMarket: 'Kollur – ORR Exit 2', propertyType: 'Gated Villa', configuration: '4 BHK Luxury Villas', status: 'Under Construction', highlights: '16-acre gated luxury villa enclave near Kollur.' },
      { id: 'proj-ghr-cascades', name: 'The Cascades Neopolis (GHR Lakshmi Urbanblocks)', developerId: 'co-ghr', developerName: 'GHR Infra', corridor: 'Neopolis & Kokapet', microMarket: 'Neopolis Kokapet', propertyType: 'Ultra-Luxury Sky Villa', configuration: '3 & 4 BHK', status: 'New Launch', highlights: '63-floor iconic luxury towers in HMDA Neopolis.' }
    ]
  },
  {
    id: 'co-modi',
    name: 'Modi Builders',
    shortName: 'Modi Builders',
    foundedYear: '1988',
    headquarters: 'Secunderabad, Hyderabad',
    category: 'Affordable & Mid-Segment Residential Developer',
    corridors: ['Ghatkesar', 'Kompally', 'Shamshabad', 'Patancheru'],
    overview: 'One of Hyderabad\'s longest-standing residential builders with 25+ completed gated communities in East and North Hyderabad.',
    reraTrackRecord: 'TG-RERA registered across active residential layouts and apartments.',
    projects: [
      { id: 'proj-modi-emerald', name: 'Modi Emerald Heights', developerId: 'co-modi', developerName: 'Modi Builders', corridor: 'Ghatkesar', microMarket: 'Pocharam – Ghatkesar', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Ready to Move', highlights: 'Gated apartment community near Infosys SEZ Pocharam.' },
      { id: 'proj-modi-nilgiri', name: 'Modi Nilgiri Homes', developerId: 'co-modi', developerName: 'Modi Builders', corridor: 'Kompally', microMarket: 'Rampally – North-East Hyderabad', propertyType: 'Gated Villa', configuration: '3 & 4 BHK Villas', status: 'Under Construction', highlights: 'Independent gated villa community.' }
    ]
  },
  {
    id: 'co-janapriya',
    name: 'Janapriya Engineers Syndicate',
    shortName: 'Janapriya',
    foundedYear: '1985',
    headquarters: 'Hyderabad',
    category: 'Mass & Mid-Segment Housing Developer',
    corridors: ['Miyapur', 'Sainikpuri', 'Kollur', 'Attapur'],
    overview: 'Pioneer of affordable & mid-income gated apartment townships in Hyderabad with 30,000+ delivered homes.',
    reraTrackRecord: 'TG-RERA registered across active residential projects.',
    projects: [
      { id: 'proj-janapriya-nile', name: 'Janapriya Nile Valley', developerId: 'co-janapriya', developerName: 'Janapriya Engineers Syndicate', corridor: 'Miyapur', microMarket: 'Madinaguda – Miyapur', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Ready to Move', highlights: 'Large gated apartment community along NH-65.' }
    ]
  },
  {
    id: 'co-ncc-urban',
    name: 'NCC Urban Infrastructure',
    shortName: 'NCC Urban',
    foundedYear: '2005',
    headquarters: 'Madhapur, Hyderabad',
    category: 'Infrastructure & High-Rise Developer',
    corridors: ['Narsingi', 'Financial District', 'Gachibowli'],
    overview: 'Real estate arm of NCC Limited delivering high-rise residential towers and townships in Hyderabad.',
    reraTrackRecord: 'TG-RERA registered across NCC Urban One and Gardenia.',
    projects: [
      { id: 'proj-ncc-urban-one', name: 'NCC Urban One', developerId: 'co-ncc-urban', developerName: 'NCC Urban Infrastructure', corridor: 'Narsingi', microMarket: 'Narsingi – ORR', propertyType: 'High-Rise Apartment', configuration: '2, 3 & 4 BHK', status: 'Ready to Move', highlights: '32-acre gated high-rise community at Narsingi ORR.' }
    ]
  },
  {
    id: 'co-vessella',
    name: 'Vessella Group',
    shortName: 'Vessella',
    foundedYear: '2008',
    headquarters: 'Hyderabad',
    category: 'Luxury Villa & Boutique Developer',
    corridors: ['Kondapur', 'Narsingi', 'Kokapet'],
    overview: 'Boutique Hyderabad luxury villa developer known for Vessella Woods and Vessella Meadows.',
    reraTrackRecord: 'TG-RERA registered across villa enclaves.',
    projects: [
      { id: 'proj-vessella-meadows', name: 'Vessella Meadows', developerId: 'co-vessella', developerName: 'Vessella Group', corridor: 'Narsingi', microMarket: 'Ibrahimbagh – Narsingi', propertyType: 'Gated Villa', configuration: '4 BHK Luxury Villas', status: 'Ready to Move', highlights: 'Gated luxury villa community near Golconda & Financial District.' }
    ]
  },
  {
    id: 'co-sriaditya',
    name: 'Sri Aditya Homes',
    shortName: 'Sri Aditya',
    foundedYear: '1993',
    headquarters: 'Hyderabad',
    category: 'Luxury High-Rise & Villa Developer',
    corridors: ['Shaikpet', 'Jubilee Hills', 'Kokapet', 'Mokila'],
    overview: 'Three-decade-old Hyderabad luxury developer known for Jubilee Hills & Shaikpet residential towers.',
    reraTrackRecord: 'TG-RERA registered across Athena and Hidden Coves.',
    projects: [
      { id: 'proj-aditya-athena', name: 'Sri Aditya Athena', developerId: 'co-sriaditya', developerName: 'Sri Aditya Homes', corridor: 'Shaikpet', microMarket: 'Shaikpet – Jubilee Hills Link', propertyType: 'High-Rise Apartment', configuration: '3 BHK', status: 'Ready to Move', highlights: 'Luxury residential towers minutes from Jubilee Hills & HITEC City.' }
    ]
  },
  {
    id: 'co-risinia',
    name: 'Risinia Builders',
    shortName: 'Risinia',
    foundedYear: '2016',
    headquarters: 'Hyderabad',
    category: 'Residential High-Rise Developer',
    corridors: ['Bachupally', 'Pragathi Nagar', 'Miyapur'],
    overview: 'North-West Hyderabad residential developer delivering gated apartment communities.',
    reraTrackRecord: 'TG-RERA registered across Risinia Trendilla and Oyster.',
    projects: [
      { id: 'proj-risinia-trendilla', name: 'Risinia Trendilla', developerId: 'co-risinia', developerName: 'Risinia Builders', corridor: 'Bachupally', microMarket: 'Bachupally', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Ready to Move', highlights: 'Gated residential apartments in Bachupally.' }
    ]
  },
  {
    id: 'co-aliens',
    name: 'Aliens Group',
    shortName: 'Aliens',
    foundedYear: '2004',
    headquarters: 'Tellapur, Hyderabad',
    category: 'High-Rise & Plotted Township Developer',
    corridors: ['Tellapur', 'Kadthal'],
    overview: 'Hyderabad developer behind Aliens Space Station in Tellapur and Aliens Hub along Srisailam Highway.',
    reraTrackRecord: 'TG-RERA registered across active phases.',
    projects: [
      { id: 'proj-aliens-space-station', name: 'Aliens Space Station', developerId: 'co-aliens', developerName: 'Aliens Group', corridor: 'Tellapur', microMarket: 'Tellapur – Gachibowli Link', propertyType: 'High-Rise Apartment', configuration: '2, 3 & 4 BHK', status: 'Under Construction', highlights: '20-acre S-shaped high-rise township in Tellapur.' }
    ]
  },
  {
    id: 'co-mahindra',
    name: 'Mahindra Lifespaces',
    shortName: 'Mahindra Lifespaces',
    foundedYear: '1994',
    headquarters: 'Mumbai (Hyderabad Project: Hafeezpet)',
    category: 'National Sustainable Residential Developer',
    corridors: ['Hafeezpet', 'HITEC City'],
    overview: 'Real estate arm of the Mahindra Group delivering green-certified gated communities in Hyderabad.',
    reraTrackRecord: 'IGBC & TG-RERA compliant.',
    projects: [
      { id: 'proj-mahindra-ashvita', name: 'Mahindra Ashvita', developerId: 'co-mahindra', developerName: 'Mahindra Lifespaces', corridor: 'Hafeezpet', microMarket: 'Hafeezpet – HITEC City', propertyType: 'High-Rise Apartment', configuration: '2, 3 & 4 BHK', status: 'Ready to Move', highlights: '9-acre green-certified gated community near HITEC City MMTS.' }
    ]
  },
  {
    id: 'co-puravankara',
    name: 'Puravankara Limited (incl. Provident Housing)',
    shortName: 'Puravankara',
    foundedYear: '1975',
    headquarters: 'Bengaluru (Hyderabad Presence: Rajendra Nagar)',
    category: 'National Tier-1 Residential Developer',
    corridors: ['Rajendra Nagar', 'Kokapet'],
    overview: 'Leading South Indian developer delivering Provident Kenworth and residential projects in Hyderabad.',
    reraTrackRecord: 'TG-RERA registered across Provident Kenworth phases.',
    projects: [
      { id: 'proj-provident-kenworth', name: 'Provident Kenworth (Puravankara)', developerId: 'co-puravankara', developerName: 'Puravankara Limited (incl. Provident Housing)', corridor: 'Rajendra Nagar', microMarket: 'Rajendra Nagar – PVNR Expressway', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Ready to Move', highlights: '20-acre sports-themed gated residential community.' }
    ]
  },
  {
    id: 'co-kalpataru',
    name: 'Kalpataru Limited',
    shortName: 'Kalpataru',
    foundedYear: '1969',
    headquarters: 'Mumbai (Hyderabad Presence: Sanath Nagar)',
    category: 'National Residential & Commercial Developer',
    corridors: ['Sanath Nagar', 'Central-West Hyderabad'],
    overview: 'Established Indian real estate developer with gated residential communities in Hyderabad.',
    reraTrackRecord: 'TG-RERA compliant across Kalpataru Residency.',
    projects: [
      { id: 'proj-kalpataru-residency', name: 'Kalpataru Residency', developerId: 'co-kalpataru', developerName: 'Kalpataru Limited', corridor: 'Sanath Nagar', microMarket: 'Erragadda – Sanath Nagar', propertyType: 'High-Rise Apartment', configuration: '2 & 3 BHK', status: 'Ready to Move', highlights: 'Gated residential community near Bharat Nagar Metro.' }
    ]
  },
  {
    id: 'co-bhashyam',
    name: 'Bhashyam Developers',
    shortName: 'Bhashyam',
    foundedYear: '2006',
    headquarters: 'Hyderabad',
    category: 'HMDA & DTCP Plotted Township Developer',
    corridors: ['Shadnagar', 'Yadadri', 'Maheshwaram', 'Shankarpally'],
    overview: 'Major Telangana open-plot & gated layout developer across Hyderabad\'s southern and eastern growth corridors.',
    reraTrackRecord: 'HMDA / DTCP & TG-RERA registered layouts.',
    projects: [
      { id: 'proj-bhashyam-county', name: 'Bhashyam Royal County', developerId: 'co-bhashyam', developerName: 'Bhashyam Developers', corridor: 'Shadnagar', microMarket: 'Shadnagar – NH 44', propertyType: 'Plotted / Advisory', configuration: 'HMDA / DTCP Residential Plots', status: 'Ready to Move', highlights: 'Master-planned residential plotted layout along Bangalore Highway.' }
    ]
  },
  {
    id: 'co-sark',
    name: 'Sark Projects',
    shortName: 'Sark',
    foundedYear: '2006',
    headquarters: 'Hyderabad',
    category: 'Gated Villa & Plotted Developer',
    corridors: ['Mokila', 'Shankarpally', 'Kondakal'],
    overview: 'Hyderabad villa and plotted community developer focused on the Mokila–Shankarpally green belt.',
    reraTrackRecord: 'TG-RERA & HMDA registered villa projects.',
    projects: [
      { id: 'proj-sark-green-valley', name: 'Sark Green Valley', developerId: 'co-sark', developerName: 'Sark Projects', corridor: 'Mokila', microMarket: 'Mokila – Shankarpally', propertyType: 'Gated Villa', configuration: '3 & 4 BHK Villas', status: 'Ready to Move', highlights: 'Gated villa community in the Mokila residential belt.' }
    ]
  },
  {
    id: 'co-subishi',
    name: 'Subishi Infra',
    shortName: 'Subishi',
    foundedYear: '2010',
    headquarters: 'Hyderabad',
    category: 'Villa & Plotted Community Developer',
    corridors: ['Mokila', 'Shankarpally', 'Kollur'],
    overview: 'West Hyderabad developer specializing in gated villas and HMDA plotted developments in Mokila & Kondakal.',
    reraTrackRecord: 'TG-RERA & HMDA approved layouts.',
    projects: [
      { id: 'proj-subishi-town-center', name: 'Subishi\'s Town Center & Villas', developerId: 'co-subishi', developerName: 'Subishi Infra', corridor: 'Mokila', microMarket: 'Mokila – Kondakal', propertyType: 'Gated Villa', configuration: '4 BHK Villas', status: 'Under Construction', highlights: 'Gated luxury villas near Indus International School, Mokila.' }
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
      { id: 'proj-sadguna-advisory', name: 'Sadguna Properties — Verified Layout & Title Due Diligence', developerId: 'co-sadguna', developerName: 'Sadguna Properties & Property Studio', corridor: 'Hyderabad', microMarket: 'All Hyderabad Micro-Markets', propertyType: 'Plotted / Advisory', configuration: 'HMDA / DTCP / TG-RERA Title & FTL Audit', status: 'Advisory Service', highlights: 'End-to-end land & project compliance verification, UDS audit, and institutional buyer advisory.' }
    ]
  }
];

export const HYDERABAD_REAL_ESTATE_PROJECTS: HyderabadProjectRecord[] =
  HYDERABAD_REAL_ESTATE_COMPANIES.flatMap(company => company.projects);
