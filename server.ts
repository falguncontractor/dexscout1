import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please check Settings > Secrets in AI Studio.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function stripHtmlToPlainText(input: string): string {
  if (!input) return '';
  return input
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&#x2F;/g, '/')
    .replace(/&nbsp;/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function sanitizeHttpUrl(rawUrl: unknown): string {
  if (typeof rawUrl !== 'string') return '';
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function extractEmail(text: string): string {
  const match = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  return match ? match[0] : '';
}

const KNOWN_SKILLS = [
  'React',
  'Next.js',
  'TypeScript',
  'JavaScript',
  'Node.js',
  'Python',
  'FastAPI',
  'Django',
  'Go',
  'Rust',
  'PostgreSQL',
  'MongoDB',
  'AWS',
  'GCP',
  'Docker',
  'Kubernetes',
  'GraphQL',
  'Tailwind',
  'React Native',
  'Flutter',
  'Swift',
  'Kotlin',
  'AI/LLM',
  'LangChain',
  'OpenAI',
  'Stripe',
  'DevOps',
  'Terraform',
  'Ruby on Rails',
  'Java',
  'C#',
  '.NET',
  'PHP',
  'Laravel',
  'Vue',
  'Angular',
];

function extractTechTags(text: string, existingTags: string[] = []): string[] {
  const found = new Set<string>();
  for (const tag of existingTags) {
    const clean = String(tag).trim();
    if (clean && clean.length <= 24) {
      found.add(clean);
    }
  }
  const lower = text.toLowerCase();
  for (const skill of KNOWN_SKILLS) {
    const pattern = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-z0-9])${pattern}([^a-z0-9]|$)`, 'i');
    if (regex.test(lower)) {
      found.add(skill);
    }
  }
  return Array.from(found).slice(0, 6);
}

const SOFTWARE_KEYWORDS = [
  'engineer',
  'developer',
  'software',
  'frontend',
  'backend',
  'full stack',
  'fullstack',
  'react',
  'node',
  'python',
  'typescript',
  'devops',
  'mobile',
  'ai',
  'llm',
  'api',
  'cloud',
  'saas',
  'web',
];

function isSoftwareEngineeringPost(text: string): boolean {
  const lower = text.toLowerCase();
  return SOFTWARE_KEYWORDS.some((kw) => lower.includes(kw));
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 8000): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'DexScout-LeadAggregator/1.0',
      },
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} from ${new URL(url).hostname}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

interface NormalizedLiveLead {
  id: string;
  title: string;
  company: string;
  platform: 'RemoteOK' | 'Hacker News';
  url: string;
  description: string;
  techStack: string[];
  budget: string;
  contactEmail: string;
  postedAt: string;
}

async function fetchRemoteOkLeads(): Promise<NormalizedLiveLead[]> {
  const raw = await fetchJsonWithTimeout('https://remoteok.com/api');
  if (!Array.isArray(raw)) return [];

  const items = raw.slice(1).filter((item): item is Record<string, unknown> => {
    if (!item || typeof item !== 'object') return false;
    const position = String((item as Record<string, unknown>).position ?? '');
    const tags = Array.isArray((item as Record<string, unknown>).tags)
      ? ((item as Record<string, unknown>).tags as string[]).join(' ')
      : '';
    return Boolean(position) && isSoftwareEngineeringPost(`${position} ${tags}`);
  });

  return items.slice(0, 8).map((item) => {
    const position = String(item.position ?? 'Remote Software Engineer').trim();
    const company = String(item.company ?? 'Remote Company').trim();
    const rawDesc = stripHtmlToPlainText(String(item.description ?? ''));
    const description =
      rawDesc.length > 1400 ? `${rawDesc.slice(0, 1400).trim()}...` : rawDesc;
    const rawTags = Array.isArray(item.tags)
      ? (item.tags as unknown[]).map((t) => String(t)).slice(0, 5)
      : [];
    const techStack = extractTechTags(`${position} ${description}`, rawTags);

    const minSal = Number(item.salary_min) || 0;
    const maxSal = Number(item.salary_max) || 0;
    const budget =
      minSal > 0 && maxSal > 0
        ? `$${Math.round(minSal / 1000)}k–$${Math.round(maxSal / 1000)}k / yr`
        : minSal > 0
          ? `$${Math.round(minSal / 1000)}k+ / yr`
          : 'Not disclosed';

    const rawUrl = sanitizeHttpUrl(item.apply_url || item.url);
    const postedEpoch = Number(item.epoch);
    const postedAt = Number.isFinite(postedEpoch) && postedEpoch > 0
      ? new Date(postedEpoch * 1000).toISOString()
      : new Date().toISOString();

    return {
      id: `remoteok-${String(item.id ?? Math.random().toString(36).slice(2, 10))}`,
      title: position,
      company,
      platform: 'RemoteOK',
      url: rawUrl || 'https://remoteok.com',
      description:
        description ||
        `${company} is hiring a ${position}. Remote software engineering engagement.`,
      techStack: techStack.length > 0 ? techStack : ['Software Engineering'],
      budget,
      contactEmail: extractEmail(rawDesc),
      postedAt,
    };
  });
}

async function fetchHackerNewsLeads(): Promise<NormalizedLiveLead[]> {
  const url =
    'https://hn.algolia.com/api/v1/search_by_date?query=hiring+remote+contract&tags=comment&hitsPerPage=20';
  const raw = (await fetchJsonWithTimeout(url)) as { hits?: Array<Record<string, unknown>> };
  const hits = Array.isArray(raw?.hits) ? raw.hits : [];

  const filtered = hits.filter((hit) => {
    const text = stripHtmlToPlainText(String(hit.comment_text ?? ''));
    return text.length >= 80 && isSoftwareEngineeringPost(text);
  });

  return filtered.slice(0, 8).map((hit) => {
    const plain = stripHtmlToPlainText(String(hit.comment_text ?? ''));
    const firstLine = plain.split('\n')[0]?.trim() || 'Remote Engineering Contract';
    const segments = firstLine.split('|').map((s) => s.trim()).filter(Boolean);
    const company = segments[0]?.slice(0, 48) || String(hit.author ?? 'HN Startup');
    const title =
      segments.length >= 2
        ? `${segments[1].slice(0, 72)} (${company})`
        : firstLine.slice(0, 88);

    const techStack = extractTechTags(plain);
    const objectId = String(hit.objectID ?? Math.random().toString(36).slice(2, 10));
    const budgetMatch = plain.match(/(\$[0-9,]+(?:k|K)?(?:\s*[-–]\s*\$?[0-9,]+(?:k|K)?)?(?:\s*\/\s*(?:hr|hour|day|mo|month|yr|year))?)/);

    return {
      id: `hn-${objectId}`,
      title,
      company,
      platform: 'Hacker News',
      url: `https://news.ycombinator.com/item?id=${encodeURIComponent(objectId)}`,
      description: plain.length > 1400 ? `${plain.slice(0, 1400).trim()}...` : plain,
      techStack: techStack.length > 0 ? techStack : ['Full-Stack', 'Remote Contract'],
      budget: budgetMatch ? budgetMatch[1] : 'Direct negotiation',
      contactEmail: extractEmail(plain),
      postedAt: typeof hit.created_at === 'string' ? hit.created_at : new Date().toISOString(),
    };
  });
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const message = err instanceof Error ? err.message : String(err);
  if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || message.includes('403')) {
    return {
      status: 403,
      message:
        'Gemini API authorization failed. Please verify your API key in Settings > Secrets.',
    };
  }
  if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
    return {
      status: 429,
      message:
        'Gemini API rate limit reached. Wait a moment and try again, or upgrade your API key in Settings > Secrets.',
    };
  }
  if (message.includes('GEMINI_API_KEY is not configured')) {
    return { status: 503, message };
  }
  return { status: 500, message: message || 'AI request failed. Please try again.' };
}

function clampString(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  // Live Lead Aggregator from allowlisted public remote contract feeds
  app.get('/api/leads/live', async (_req: Request, res: Response) => {
    const warnings: string[] = [];
    const results: NormalizedLiveLead[] = [];

    const [remoteOkRes, hnRes] = await Promise.allSettled([
      fetchRemoteOkLeads(),
      fetchHackerNewsLeads(),
    ]);

    if (remoteOkRes.status === 'fulfilled') {
      results.push(...remoteOkRes.value);
    } else {
      warnings.push(`RemoteOK feed unavailable: ${remoteOkRes.reason?.message || 'request failed'}`);
    }

    if (hnRes.status === 'fulfilled') {
      results.push(...hnRes.value);
    } else {
      warnings.push(`Hacker News feed unavailable: ${hnRes.reason?.message || 'request failed'}`);
    }

    res.json({
      leads: results,
      warnings,
      fetchedAt: new Date().toISOString(),
    });
  });

  // Score a batch of leads against the Agency Profile using Gemini structured JSON
  app.post('/api/ai/score-leads', async (req: Request, res: Response) => {
    try {
      const { leads, profile } = req.body ?? {};
      if (!Array.isArray(leads) || leads.length === 0 || leads.length > 25) {
        res.status(400).json({ error: 'Provide between 1 and 25 leads to score.' });
        return;
      }
      if (!profile || typeof profile !== 'object') {
        res.status(400).json({ error: 'Agency profile is required.' });
        return;
      }

      const compactProfile = {
        agencyName: clampString(profile.agencyName, 120),
        techStack: Array.isArray(profile.techStack)
          ? profile.techStack.slice(0, 20).map((s: unknown) => clampString(s, 40))
          : [],
        hourlyRateMin: Number(profile.hourlyRateMin) || 0,
        hourlyRateMax: Number(profile.hourlyRateMax) || 0,
        minProjectBudget: Number(profile.minProjectBudget) || 0,
        caseStudies: clampString(profile.caseStudies, 1500),
      };

      const compactLeads = leads.map((lead: Record<string, unknown>) => ({
        id: clampString(lead.id, 80),
        title: clampString(lead.title, 180),
        company: clampString(lead.company, 100),
        platform: clampString(lead.platform, 50),
        budget: clampString(lead.budget, 80),
        techStack: Array.isArray(lead.techStack)
          ? lead.techStack.slice(0, 10).map((t: unknown) => clampString(t, 40))
          : [],
        description: clampString(lead.description, 1000),
      }));

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Evaluate how well each remote software project lead matches this software development agency profile.
Be realistic and discerning: score 80-95 for strong tech stack + budget alignment, 55-79 for partial alignment, and below 55 for poor tech/budget fit or vague briefs. Also refine each lead's extracted tech stack (2-5 clean technology names) and provide a concise 1-sentence rationale.

Agency Profile:
${JSON.stringify(compactProfile, null, 2)}

Leads to Score:
${JSON.stringify(compactLeads, null, 2)}`,
        config: {
          systemInstruction:
            'You are a senior B2B software agency sales engineer evaluating incoming remote software contracts. Return strictly valid JSON matching the schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              scores: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    fitScore: { type: Type.INTEGER },
                    fitSummary: { type: Type.STRING },
                    techStack: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                  required: ['id', 'fitScore', 'fitSummary', 'techStack'],
                },
              },
            },
            required: ['scores'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      const parsed = JSON.parse(rawText) as {
        scores?: Array<{
          id: string;
          fitScore: number;
          fitSummary: string;
          techStack: string[];
        }>;
      };

      const normalizedScores = (parsed.scores ?? []).map((s) => ({
        id: String(s.id),
        fitScore: Math.max(0, Math.min(100, Math.round(Number(s.fitScore) || 0))),
        fitSummary: clampString(s.fitSummary, 240),
        techStack: Array.isArray(s.techStack)
          ? s.techStack.slice(0, 6).map((t) => clampString(t, 32)).filter(Boolean)
          : [],
      }));

      res.json({ scores: normalizedScores });
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // Extract structured lead metadata from a raw pasted job post
  app.post('/api/ai/extract-lead', async (req: Request, res: Response) => {
    try {
      const { rawText, platform, url, profile } = req.body ?? {};
      const cleanedRaw = clampString(rawText, 6000);
      if (cleanedRaw.length < 20) {
        res.status(400).json({ error: 'Paste at least 20 characters of a job description.' });
        return;
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Extract structured project details from the following raw job post and score its fit (0-100) against the agency profile.

Platform hint: ${clampString(platform, 50) || 'Unknown'}
URL hint: ${clampString(url, 300) || 'None'}

Agency Profile:
${JSON.stringify(
  {
    agencyName: clampString(profile?.agencyName, 120),
    techStack: Array.isArray(profile?.techStack) ? profile.techStack.slice(0, 20) : [],
    hourlyRateMin: Number(profile?.hourlyRateMin) || 0,
    hourlyRateMax: Number(profile?.hourlyRateMax) || 0,
    minProjectBudget: Number(profile?.minProjectBudget) || 0,
  },
  null,
  2
)}

Raw Job Post:
${cleanedRaw}`,
        config: {
          systemInstruction:
            'Extract accurate metadata from software project job briefs. Do not fabricate email addresses or budgets not mentioned; use "Not disclosed" if budget is absent and empty string if email is absent.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              company: { type: Type.STRING },
              budget: { type: Type.STRING },
              contactEmail: { type: Type.STRING },
              techStack: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              fitScore: { type: Type.INTEGER },
              fitSummary: { type: Type.STRING },
            },
            required: [
              'title',
              'company',
              'budget',
              'contactEmail',
              'techStack',
              'fitScore',
              'fitSummary',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '').trim());
      res.json({
        title: clampString(parsed.title, 160) || 'Untitled Software Project',
        company: clampString(parsed.company, 100) || 'Confidential Client',
        budget: clampString(parsed.budget, 80) || 'Not disclosed',
        contactEmail: clampString(parsed.contactEmail, 120),
        techStack: Array.isArray(parsed.techStack)
          ? parsed.techStack.slice(0, 6).map((t: unknown) => clampString(t, 32)).filter(Boolean)
          : [],
        fitScore: Math.max(0, Math.min(100, Math.round(Number(parsed.fitScore) || 0))),
        fitSummary: clampString(parsed.fitSummary, 240),
      });
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // Generate tailored Fit Analysis, Marketplace Proposal, Cold Email, and Bid Estimate
  app.post('/api/ai/generate-proposal', async (req: Request, res: Response) => {
    try {
      const { lead, profile, mode } = req.body ?? {};
      if (!lead || typeof lead !== 'object' || !profile || typeof profile !== 'object') {
        res.status(400).json({ error: 'Both lead details and agency profile are required.' });
        return;
      }

      const safeMode =
        mode === 'shorter' || mode === 'more_technical' ? mode : 'standard';

      const modeInstruction =
        safeMode === 'shorter'
          ? 'Make both the marketplace proposal and cold email significantly tighter, punchier, and scannable (under 130 words for the proposal, under 85 words for the email) while keeping the strongest relevant case study and CTA.'
          : safeMode === 'more_technical'
            ? 'Make the proposal and cold email noticeably more technical and architecture-focused: mention concrete system design considerations, API/data tradeoffs, and deployment milestones relevant to this exact stack.'
            : 'Write a crisp, high-converting, non-generic pitch tailored specifically to the brief.';

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Generate a complete bidding and outreach package for the following software project lead using the agency's exact profile and case studies.

Refinement directive: ${modeInstruction}

Agency Profile:
- Agency Name: ${clampString(profile.agencyName, 120)}
- Website: ${clampString(profile.websiteUrl, 200)}
- Core Tech Stack: ${Array.isArray(profile.techStack) ? profile.techStack.join(', ') : ''}
- Hourly Rate Range: $${Number(profile.hourlyRateMin) || 65}–$${Number(profile.hourlyRateMax) || 120}/hr
- Minimum Project Budget: $${Number(profile.minProjectBudget) || 5000}
- Preferred Tone of Voice: ${clampString(profile.toneOfVoice, 60) || 'Consultative'}
- Past Case Studies:
${clampString(profile.caseStudies, 2500)}

Lead Details:
- Project Title: ${clampString(lead.title, 200)}
- Client / Company: ${clampString(lead.company, 120)}
- Source Platform: ${clampString(lead.platform, 60)}
- Stated Budget / Rate: ${clampString(lead.budget, 100)}
- Detected Tech Stack: ${Array.isArray(lead.techStack) ? lead.techStack.join(', ') : ''}
- Contact Email: ${clampString(lead.contactEmail, 120) || 'Not provided'}
- Job Description:
${clampString(lead.description, 4000)}

Requirements:
1. fitScore: realistic 0-100 match score.
2. fitSummary: crisp 1-sentence executive summary of fit.
3. fitAnalysis: exactly 3 concise bullet points — include strong alignment reasons (type: "match") and any genuine risks, missing requirements, or budget/scope red flags (type: "flag").
4. marketplaceProposal: a direct, human-sounding proposal tailored for ${clampString(lead.platform, 60) || 'Upwork/Freelancermap'} with: specific opening hook referencing their problem, 1 relevant case study from the agency profile, brief technical execution approach, and a smart closing question. Never use clichés like "I hope this finds you well" or "Dear Sir/Madam".
5. coldEmailSubject: specific, low-friction subject line (5-9 words, no spammy punctuation).
6. coldEmailBody: concise founder/CTO outreach email referencing their stack/project with a clear next step.
7. suggestedBid: realistic fixed-price or hourly quote anchored to the agency's hourly rate range and stated budget.
8. suggestedTimeline: realistic milestone timeline (e.g., "4–6 weeks (2-week discovery + MVP sprint)").`,
        config: {
          systemInstruction:
            'You are a principal solutions architect and business development lead at a high-performing software consultancy. Write authentic, sharp, concrete proposals that win technical buyers.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              fitScore: { type: Type.INTEGER },
              fitSummary: { type: Type.STRING },
              fitAnalysis: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING },
                    point: { type: Type.STRING },
                  },
                  required: ['type', 'point'],
                },
              },
              marketplaceProposal: { type: Type.STRING },
              coldEmailSubject: { type: Type.STRING },
              coldEmailBody: { type: Type.STRING },
              suggestedBid: { type: Type.STRING },
              suggestedTimeline: { type: Type.STRING },
            },
            required: [
              'fitScore',
              'fitSummary',
              'fitAnalysis',
              'marketplaceProposal',
              'coldEmailSubject',
              'coldEmailBody',
              'suggestedBid',
              'suggestedTimeline',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '').trim());
      const analysis = Array.isArray(parsed.fitAnalysis)
        ? parsed.fitAnalysis.slice(0, 4).map((item: Record<string, unknown>) => ({
            type: item.type === 'flag' ? 'flag' : 'match',
            point: clampString(item.point, 280),
          }))
        : [];

      res.json({
        fitScore: Math.max(0, Math.min(100, Math.round(Number(parsed.fitScore) || 0))),
        fitSummary: clampString(parsed.fitSummary, 240),
        fitAnalysis: analysis,
        marketplaceProposal: clampString(parsed.marketplaceProposal, 5000),
        coldEmailSubject: clampString(parsed.coldEmailSubject, 180),
        coldEmailBody: clampString(parsed.coldEmailBody, 4000),
        suggestedBid: clampString(parsed.suggestedBid, 140),
        suggestedTimeline: clampString(parsed.suggestedTimeline, 140),
        generatedAt: new Date().toISOString(),
        mode: safeMode,
      });
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DexScout server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start DexScout server:', err);
  process.exit(1);
});
