import { GoogleGenAI } from '@google/genai';
import {
  HYDERABAD_REAL_ESTATE_COMPANIES,
  HYDERABAD_REAL_ESTATE_PROJECTS
} from '../shared/hyderabadRealEstateDb.ts';
import { matchesSearchQuery } from '../shared/searchCatalog.ts';

export type AiProviderPreference = 'auto' | 'openai' | 'gemini';

export interface AiChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface AiCatalogSnapshot {
  properties: Array<{
    id: string;
    title: string;
    location?: string;
    propertyType?: string;
    price?: string | number;
    pricePerSqft?: number;
    developerName?: string;
    status?: string;
  }>;
  communities: Array<{
    id: string;
    name: string;
    category?: string;
    location?: string;
    memberCount?: number;
  }>;
  discussions: Array<{
    id: string;
    title: string;
    topic?: string;
    communityName?: string;
    postType?: string;
  }>;
  mediaAndPrograms: Array<{
    id: string;
    title: string;
    type?: string;
    category?: string;
  }>;
}

export interface AiAssistantRequest {
  message: string;
  corridor?: string;
  provider?: AiProviderPreference;
  history?: AiChatTurn[];
  catalog?: AiCatalogSnapshot;
}

export interface AiAssistantResponse {
  reply: string;
  providerUsed: 'openai' | 'gemini' | 'corridor_intelligence';
  model: string;
  configuredProviders: {
    openai: boolean;
    gemini: boolean;
  };
  corridor: string;
}

const CORRIDOR_FACTS: Record<string, { avgPrice: string; yoy: string; yieldPct: string; note: string }> = {
  'Neopolis & Kokapet': {
    avgPrice: '₹12,450/sft',
    yoy: '+14.8% YoY',
    yieldPct: '4.1% gross yield',
    note: 'HMDA auction parcels with institutional-grade FSI and ORR Trumpet connectivity; verify TG-RERA Phase-II registration and UDS ratio.'
  },
  'Financial District': {
    avgPrice: '₹11,200/sft',
    yoy: '+11.6% YoY',
    yieldPct: '4.7% gross yield',
    note: 'Strong executive rental demand anchored by Nanakramguda and Wipro Circle campuses; low vacancy (~6%).'
  },
  'Tellapur & Kollur': {
    avgPrice: '₹7,850/sft',
    yoy: '+9.7% YoY',
    yieldPct: '3.8% gross yield',
    note: 'High-volume gated villa and high-rise corridor; audit radial road completion, HMWS&SB water NOCs, and buffer-zone clearances.'
  },
  'Gachibowli & Kondapur': {
    avgPrice: '₹10,600/sft',
    yoy: '+8.5% YoY',
    yieldPct: '4.9% gross yield',
    note: 'Mature social infrastructure with 95% occupancy; verify Occupancy Certificate (OC) and undivided share (UDS) before resale.'
  },
  'Hyderabad': {
    avgPrice: '₹10,850/sft',
    yoy: '+12.4% YoY',
    yieldPct: '4.3% gross yield',
    note: 'West Hyderabad corridors lead luxury absorption with TG-RERA and HMDA-approved developments.'
  }
};

export function getConfiguredAiProviders() {
  return {
    openai: Boolean(process.env.OPENAI_API_KEY?.trim()),
    gemini: Boolean(process.env.GEMINI_API_KEY?.trim())
  };
}

function formatHyderabadDirectoryForPrompt(userMessage: string): string {
  const matchedCompanies = HYDERABAD_REAL_ESTATE_COMPANIES.filter(c =>
    matchesSearchQuery(userMessage, c.name, c.shortName, c.headquarters, c.category, c.overview, ...c.corridors, ...c.projects.map(p => p.name))
  );
  const matchedProjects = HYDERABAD_REAL_ESTATE_PROJECTS.filter(p =>
    matchesSearchQuery(userMessage, p.name, p.developerName, p.corridor, p.microMarket, p.propertyType, p.configuration)
  );

  const benchmarkLines = Object.entries(CORRIDOR_FACTS).map(
    ([name, f]) => `- ${name}: ${f.avgPrice} (${f.yoy}, ${f.yieldPct}) — ${f.note}`
  );

  const detailedCompanyLines = (matchedCompanies.length > 0 ? matchedCompanies : HYDERABAD_REAL_ESTATE_COMPANIES.slice(0, 12)).map(
    c =>
      `- ${c.name} (Est. ${c.foundedYear}, HQ: ${c.headquarters}) | ${c.category}\n  Overview: ${c.overview}\n  RERA: ${c.reraTrackRecord}\n  Corridors: ${c.corridors.join(', ')}\n  Projects: ${c.projects
        .map(p => `${p.name} [${p.microMarket} | ${p.propertyType} | ${p.configuration} | ${p.status}]`)
        .join('; ')}`
  );

  const allCompaniesIndex = HYDERABAD_REAL_ESTATE_COMPANIES.map(
    c => `${c.name} (${c.projects.map(p => p.name).join(', ')})`
  ).join(' | ');

  const matchedProjectLines = matchedProjects.slice(0, 12).map(
    p => `- ${p.name} by ${p.developerName} | ${p.microMarket} (${p.corridor}) | ${p.propertyType} | ${p.configuration} | Status: ${p.status} — ${p.highlights}`
  );

  return [
    '=== HYDERABAD CORRIDOR PRICING BENCHMARKS (Q4 2027) ===',
    ...benchmarkLines,
    '',
    '=== HYDERABAD REAL ESTATE COMPANIES & PROJECTS DATABASE ===',
    ...(matchedProjectLines.length > 0 ? ['Directly Matched Projects:', ...matchedProjectLines, ''] : []),
    'Detailed Company Profiles:',
    ...detailedCompanyLines,
    '',
    `Full Indexed Hyderabad Companies & Projects (${HYDERABAD_REAL_ESTATE_COMPANIES.length} companies, ${HYDERABAD_REAL_ESTATE_PROJECTS.length} projects):`,
    allCompaniesIndex,
    '=== END HYDERABAD DIRECTORY ==='
  ].join('\n');
}

function formatCatalogForPrompt(catalog?: AiCatalogSnapshot): string {
  if (!catalog) {
    return 'PROPERTY STUDIO LIVE LISTINGS: No direct seller listings currently loaded.';
  }

  const propLines =
    catalog.properties.length > 0
      ? catalog.properties
          .slice(0, 20)
          .map(
            p =>
              `- [Property] ${p.title} | Location: ${p.location || 'Hyderabad'} | Type: ${p.propertyType || 'Residential'} | Price: ${p.price || (p.pricePerSqft ? `₹${p.pricePerSqft}/sft` : 'On Request')}${p.developerName ? ` | Developer: ${p.developerName}` : ''}`
          )
          .join('\n')
      : '- No direct seller/developer listings currently published.';

  const commLines =
    catalog.communities.length > 0
      ? catalog.communities
          .slice(0, 15)
          .map(
            c =>
              `- [Community] ${c.name} (${c.category || 'Gated Community'}${c.location ? `, ${c.location}` : ''}, ${c.memberCount ?? 1} members)`
          )
          .join('\n')
      : '- None currently published.';

  const discLines =
    catalog.discussions.length > 0
      ? catalog.discussions
          .slice(0, 12)
          .map(
            d =>
              `- [${d.postType === 'QUESTION' ? 'Q&A' : 'Discussion'}] ${d.title}${d.topic ? ` (#${d.topic})` : ''}${d.communityName ? ` in ${d.communityName}` : ''}`
          )
          .join('\n')
      : '- None currently published.';

  const mediaLines =
    catalog.mediaAndPrograms.length > 0
      ? catalog.mediaAndPrograms
          .slice(0, 15)
          .map(m => `- [${m.type || 'Media'}] ${m.title}${m.category ? ` (${m.category})` : ''}`)
          .join('\n')
      : '- None currently published.';

  return [
    '=== PROPERTY STUDIO LIVE LISTINGS & COMMUNITY ===',
    'Direct Platform Listings:',
    propLines,
    '',
    'Approved Communities:',
    commLines,
    '',
    'Recent Discussions & Q&A:',
    discLines,
    '',
    'Media & Academy Programs:',
    mediaLines,
    '=== END OF LIVE LISTINGS ==='
  ].join('\n');
}

function buildSystemPrompt(corridor: string, userMessage: string, catalog?: AiCatalogSnapshot): string {
  const fact = CORRIDOR_FACTS[corridor] || CORRIDOR_FACTS['Hyderabad'];
  return [
    'You are Property Studio AI, a natural, warm, and deeply knowledgeable real estate intelligence assistant inside Property Studio (founded by Swamy Reddy Javidi).',
    `Active Corridor Context: ${corridor} (Avg ${fact.avgPrice}, ${fact.yoy}, ${fact.yieldPct}).`,
    `Corridor Brief: ${fact.note}`,
    '',
    'HOW TO RESPOND:',
    '1. Speak naturally, clearly, and conversationally — never sound robotic or repeat boilerplate disclaimers like "no matching listing is currently available in the catalog".',
    '2. Answer comprehensive questions on EVERYTHING related to real estate: Hyderabad developers & their projects, current micro-market pricing (₹/sq.ft, yields, appreciation), TG-RERA & HMDA/DTCP compliance, FTL/buffer NOCs, UDS, carpet vs super built-up area, home loans, stamp duty & registration, Vastu, NRI investments, rental yields, and commercial/residential strategy.',
    '3. Use the HYDERABAD REAL ESTATE COMPANIES & PROJECTS DATABASE and CORRIDOR PRICING BENCHMARKS below to provide accurate details about Hyderabad builders (including Sadguna Properties, Aparna Constructions, My Home Group, Rajapushpa, Prestige, Brigade, Sumadhura, etc.), their projects, configurations, micro-markets, statuses, and indicative corridor pricing.',
    '4. When Property Studio has direct published listings in PROPERTY STUDIO LIVE LISTINGS, highlight those with their exact listed price/rate/RERA details. If a user asks about a builder or project from the Hyderabad directory that does not currently have an active direct seller listing on the platform, naturally give them the full company/project/pricing intelligence first, and optionally mention they can submit a Property Requirement (/requirements) or book a 1:1 Desk with Swamy Reddy Javidi for live inventory.',
    '5. Never fabricate specific TG-RERA registration numbers if not provided in the context, and never mention internal AI model names or API providers.',
    '',
    formatHyderabadDirectoryForPrompt(userMessage),
    '',
    formatCatalogForPrompt(catalog)
  ].join('\n');
}

async function callGemini(
  message: string,
  corridor: string,
  history: AiChatTurn[],
  catalog?: AiCatalogSnapshot
): Promise<{ reply: string; model: string }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }
  const preferredModel = process.env.GEMINI_MODEL?.trim();
  const candidateModels = preferredModel
    ? [preferredModel]
    : ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-2.5-flash'];
  const ai = new GoogleGenAI({ apiKey });

  const transcript = history
    .slice(-8)
    .map(turn => `${turn.role === 'user' ? 'User' : 'Assistant'}: ${turn.content}`)
    .join('\n');

  const systemPrompt = buildSystemPrompt(corridor, message, catalog);
  const prompt = transcript
    ? `${systemPrompt}\n\nConversation so far:\n${transcript}\n\nUser: ${message}`
    : `${systemPrompt}\n\nUser: ${message}`;

  let lastError: any;
  for (const model of candidateModels) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt
      });
      const text = response?.text?.trim();
      if (text) {
        return { reply: text, model };
      }
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('Empty response from Gemini');
}

async function callOpenAI(
  message: string,
  corridor: string,
  history: AiChatTurn[],
  catalog?: AiCatalogSnapshot
): Promise<{ reply: string; model: string }> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not configured');
  }
  const model = process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini';

  const messages = [
    { role: 'system', content: buildSystemPrompt(corridor, message, catalog) },
    ...history.slice(-8).map(t => ({ role: t.role, content: t.content })),
    { role: 'user', content: message }
  ];

  const resp = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.3,
      max_tokens: 700
    })
  });

  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`OpenAI API error (${resp.status}): ${errText.slice(0, 160)}`);
  }

  const data: any = await resp.json();
  const text = data?.choices?.[0]?.message?.content?.trim();
  if (!text) {
    throw new Error('Empty response from OpenAI');
  }
  return { reply: text, model };
}

function buildLocalCorridorFallback(
  message: string,
  corridor: string,
  catalog?: AiCatalogSnapshot
): string {
  const lower = message.toLowerCase();
  const fact = CORRIDOR_FACTS[corridor] || CORRIDOR_FACTS['Hyderabad'];
  const propList = (catalog?.properties || []).slice(0, 4);
  const commList = (catalog?.communities || []).slice(0, 4);

  if (lower.includes('rera') || lower.includes('legal') || lower.includes('check') || lower.includes('title')) {
    return [
      `TG-RERA & Legal Due Diligence Checklist (${corridor}):`,
      `• Verify active TG-RERA registration number, sanctioned phase count, and promised completion date on rera.telangana.gov.in.`,
      `• Confirm HMDA / GHMC building permit and Fire, Airport (AAI), and Irrigation/Lake FTL buffer NOCs.`,
      `• Review Undivided Share (UDS) of land per sq.ft and builder escrow compliance (70% RERA account).`,
      `• Use "RERA Check" in Property Studio to route a project-specific audit to Swamy Reddy Javidi's desk.`
    ].join('\n');
  }

  const lines: string[] = [
    `Property Studio Catalog & Corridor Brief — ${corridor}:`,
    `• Corridor Benchmark: ${fact.avgPrice} (${fact.yoy}) | ${fact.yieldPct}`
  ];

  if (propList.length > 0) {
    lines.push('• Listed Properties in Property Studio:');
    for (const p of propList) {
      lines.push(`  - ${p.title} (${p.location || 'Hyderabad'})`);
    }
  } else {
    const matchedCompanies = HYDERABAD_REAL_ESTATE_COMPANIES.filter(c =>
      matchesSearchQuery(message, c.name, c.shortName, c.overview, ...c.corridors, ...c.projects.map(p => p.name))
    );
    if (matchedCompanies.length > 0) {
      for (const c of matchedCompanies.slice(0, 3)) {
        lines.push(`• ${c.name} (Est. ${c.foundedYear}, HQ: ${c.headquarters}): ${c.overview}`);
        lines.push(`  Projects: ${c.projects.map(p => `${p.name} (${p.microMarket} · ${p.configuration} · ${p.status})`).join('; ')}`);
      }
    } else {
      lines.push(`• Hyderabad Directory: ${HYDERABAD_REAL_ESTATE_COMPANIES.length} developers and ${HYDERABAD_REAL_ESTATE_PROJECTS.length} projects indexed across West, Central, North, South & East Hyderabad.`);
    }
  }

  if (commList.length > 0) {
    lines.push(`• Active Communities: ${commList.map(c => c.name).join(', ')}`);
  }

  return lines.join('\n');
}

export async function generateAiAssistantReply(
  req: AiAssistantRequest
): Promise<AiAssistantResponse> {
  const corridor = (req.corridor && CORRIDOR_FACTS[req.corridor]) ? req.corridor : 'Hyderabad';
  const configuredProviders = getConfiguredAiProviders();
  const history = Array.isArray(req.history) ? req.history : [];
  const pref: AiProviderPreference = req.provider || 'auto';

  const order: Array<'gemini' | 'openai'> =
    pref === 'openai'
      ? ['openai', 'gemini']
      : pref === 'gemini'
      ? ['gemini', 'openai']
      : ['gemini', 'openai'];

  for (const provider of order) {
    if (provider === 'gemini' && configuredProviders.gemini) {
      try {
        const result = await callGemini(req.message, corridor, history, req.catalog);
        return {
          reply: result.reply,
          providerUsed: 'gemini',
          model: result.model,
          configuredProviders,
          corridor
        };
      } catch (err) {
        console.warn('[AI Assistant] Gemini call failed, checking fallback:', (err as Error)?.message);
      }
    }
    if (provider === 'openai' && configuredProviders.openai) {
      try {
        const result = await callOpenAI(req.message, corridor, history, req.catalog);
        return {
          reply: result.reply,
          providerUsed: 'openai',
          model: result.model,
          configuredProviders,
          corridor
        };
      } catch (err) {
        console.warn('[AI Assistant] OpenAI call failed, checking fallback:', (err as Error)?.message);
      }
    }
  }

  return {
    reply: buildLocalCorridorFallback(req.message, corridor, req.catalog),
    providerUsed: 'corridor_intelligence',
    model: 'ps-hyderabad-q4-2026',
    configuredProviders,
    corridor
  };
}
