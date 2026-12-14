import type {
  AgencyProfile,
  Lead,
  LeadStatus,
  OpenSourceToolEntry,
  PlatformDirectoryEntry,
  PlatformSource,
} from '../types';

export const PIPELINE_STAGES: LeadStatus[] = [
  'New Lead',
  'Draft Ready',
  'Bid / Email Sent',
  'Interviewing',
  'Won',
  'Archived',
];

export const PLATFORM_SOURCES: PlatformSource[] = [
  'Upwork',
  'Freelancer.com',
  'Freelancermap',
  'Malt',
  'Hacker News',
  'RemoteOK',
  'Wellfound',
  'Direct Email',
  'Other',
];

export const DEFAULT_AGENCY_PROFILE: AgencyProfile = {
  agencyName: 'DexScout Engineering Studio',
  websiteUrl: 'https://dexscout.dev',
  contactEmail: 'founders@dexscout.dev',
  techStack: [
    'React',
    'TypeScript',
    'Next.js',
    'Node.js',
    'Python',
    'PostgreSQL',
    'AI/LLM',
    'AWS',
  ],
  hourlyRateMin: 75,
  hourlyRateMax: 125,
  minProjectBudget: 8000,
  toneOfVoice: 'Direct / Technical',
  caseStudies: `1. FinLedger B2B Billing Engine (React, TypeScript, Node.js, PostgreSQL): Rebuilt a multi-tenant European invoicing & SEPA reconciliation portal for a Munich fintech, cutting report generation time from 14s to 320ms and passing SOC 2 Type II readiness in 10 weeks.
2. VectorOps AI Support Copilot (Python, FastAPI, Gemini/LLM, pgvector): Built a human-in-the-loop ticket triage and knowledge retrieval workbench for a Series A logistics SaaS, deflecting 41% of tier-1 support volume with full citation audit trails.
3. FleetPulse Realtime Dispatch (Next.js, WebSockets, AWS ECS): Delivered a live telemetry and route exception dashboard handling 18k concurrent vehicle updates across 4 European logistics partners.`,
};

export const INITIAL_SAMPLE_LEADS: Lead[] = [
  {
    id: 'sample-upwork-1',
    title: 'Senior Full-Stack Team for AI Document Extraction SaaS MVP',
    company: 'VeriStruct LegalTech',
    platform: 'Upwork',
    url: 'https://www.upwork.com',
    description:
      'We are a funded seed-stage LegalTech startup building a contract review workbench for mid-market commercial real estate teams. We need an experienced engineering partner to deliver our v1 web app in 8 weeks: PDF upload & OCR pipeline, LLM structured clause extraction with side-by-side citation highlighting, role-based workspace permissions, and Stripe billing. Prefer React/TypeScript frontend with Python FastAPI or Node.js backend on Postgres.',
    techStack: ['React', 'TypeScript', 'Python', 'AI/LLM', 'PostgreSQL', 'Stripe'],
    budget: '$18,000 – $26,000 fixed',
    contactEmail: '',
    postedAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    status: 'Draft Ready',
    fitScore: 94,
    fitSummary:
      'Direct overlap with core React/TypeScript/Python AI stack, healthy fixed budget above minimum threshold, and strong match with VectorOps case study.',
    draft: {
      fitAnalysis: [
        {
          type: 'match',
          point:
            'Exact stack match across React, TypeScript, Python/FastAPI, PostgreSQL, and structured LLM extraction with citation UX.',
        },
        {
          type: 'match',
          point:
            'Budget ($18k–$26k) aligns well with an 8-week scoped MVP sprint at our $75–$125/hr agency rate.',
        },
        {
          type: 'flag',
          point:
            'PDF bounding-box citation highlighting can expand scope quickly if scanned/skewed documents are expected—clarify OCR quality targets early.',
        },
      ],
      marketplaceProposal: `Your requirement for side-by-side citation highlighting is the exact piece most contract AI MVPs get wrong—returning extracted JSON without grounding each clause back to page coordinates loses legal reviewer trust fast.

We recently shipped a similar human-in-the-loop AI retrieval workbench (VectorOps) using Python, FastAPI, PostgreSQL/pgvector, and React/TypeScript, where every generated extraction carried verifiable source citations and cut manual triage volume by 41%.

For VeriStruct's 8-week v1, here is how we would structure delivery:
- Weeks 1–2: Ingestion pipeline (PDF layout/OCR extraction with coordinate metadata), Postgres schema, and workspace RBAC.
- Weeks 3–5: Structured LLM clause extraction with confidence flags + split-pane React PDF viewer linked to clause anchors.
- Weeks 6–8: Audit log, Stripe subscription gating, end-to-end tests, and production AWS deployment.

Quick question before we scope milestones: are the incoming real estate leases mostly digital-native PDFs, or do we need to handle scanned multi-column documents from day one?`,
      coldEmailSubject: 'Citation-grounded PDF extraction for VeriStruct v1',
      coldEmailBody: `Hi VeriStruct team,

Saw your brief for the commercial real estate contract workbench. Grounding LLM clause extraction back to exact PDF citations—without brittle regex hacks—is work we recently delivered for a Series A SaaS team on Python/FastAPI, Postgres, and React/TypeScript.

We can take the v1 from PDF ingestion + RBAC through Stripe billing in an 8-week milestone sprint within your $18k–$26k range.

Are most of your pilot leases digital PDFs or scanned scans? Happy to share a 1-page architecture sketch if helpful.

Best,
DexScout Engineering Studio
https://dexscout.dev`,
      suggestedBid: '$22,500 fixed (3 milestones) or $105/hr',
      suggestedTimeline: '8 weeks (2-wk core pipeline, 4-wk extraction & UI, 2-wk billing & QA)',
      generatedAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
      mode: 'standard',
    },
  },
  {
    id: 'sample-freelancermap-2',
    title: 'B2B Cloud Portal Modernization (React / Node.js / PostgreSQL)',
    company: 'NordWerk Industrie GmbH',
    platform: 'Freelancermap',
    url: 'https://www.freelancermap.de',
    description:
      'German industrial equipment supplier seeking a remote European-timezone engineering team (1–2 senior engineers) for a 6-month contract to modernize our customer spare-parts and service SLA portal. Existing legacy PHP monolith needs a clean REST/GraphQL facade and a fast React + TypeScript customer portal integrated with SAP webhooks and SSO. English working language, GDPR compliance required.',
    techStack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'GraphQL', 'AWS'],
    budget: '€95 – €115 / hr (6 months)',
    contactEmail: 'it-procurement@nordwerk-industrie.example',
    postedAt: new Date(Date.now() - 1000 * 60 * 60 * 7).toISOString(),
    status: 'New Lead',
    fitScore: 91,
    fitSummary:
      'High-value 6-month DACH B2B retainer matching our exact React/Node/Postgres modernization track record and hourly target.',
  },
  {
    id: 'sample-hn-3',
    title: 'Contract Backend & AI Engineer — Real-Time Supply Chain Copilot',
    company: 'FreightGrid (YC W24)',
    platform: 'Hacker News',
    url: 'https://news.ycombinator.com',
    description:
      'FreightGrid | Remote (US/EU overlap) | Contract (3-6 months, potential retainer). We automate freight exception handling for mid-size 3PLs. Looking for a senior contractor or small boutique team to help scale our ingestion workers, build structured LLM email/EDI parsers, and harden our Postgres + Next.js dispatch console. Email CTO directly with a short note on something similar you shipped.',
    techStack: ['Next.js', 'TypeScript', 'Python', 'Node.js', 'PostgreSQL', 'AI/LLM'],
    budget: '$100 – $130 / hr',
    contactEmail: 'cto@freightgrid.example',
    postedAt: new Date(Date.now() - 1000 * 60 * 60 * 14).toISOString(),
    status: 'Bid / Email Sent',
    fitScore: 89,
    fitSummary:
      'Direct CTO email contact with zero marketplace commission; FleetPulse logistics + VectorOps AI case studies map cleanly to their stack.',
  },
  {
    id: 'sample-malt-4',
    title: 'Multi-Tenant Analytics Dashboard & Stripe Usage Metering',
    company: 'KlaraPay SAS',
    platform: 'Malt',
    url: 'https://www.malt.com',
    description:
      'Paris-based B2B payments startup looking for an experienced TypeScript/React + Node.js partner for a 10-week engagement. We need a customer-facing transaction analytics dashboard with sub-second Postgres aggregations, CSV/PDF ledger exports, and automated Stripe usage-based billing webhooks.',
    techStack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Stripe'],
    budget: '€800 / day (~€40k total)',
    contactEmail: 'engineering@klarapay.example',
    postedAt: new Date(Date.now() - 1000 * 60 * 60 * 22).toISOString(),
    status: 'Interviewing',
    fitScore: 93,
    fitSummary:
      'Strong FinLedger fintech case-study fit, transparent €800/day rate, and clean 10-week scope without bidding-war compression.',
  },
  {
    id: 'sample-remoteok-5',
    title: 'Founding Contract Full-Stack Engineer (TypeScript / AWS)',
    company: 'PulseMetric Cloud',
    platform: 'RemoteOK',
    url: 'https://remoteok.com',
    description:
      'Remote contract role helping our founding team ship customer onboarding, API key management, usage quotas, and observability dashboards for a developer monitoring SaaS. Stack: TypeScript, React, Node.js, PostgreSQL, Terraform on AWS. 30–40 hrs/week for 4 months.',
    techStack: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'AWS', 'Terraform'],
    budget: '$14k – $18k / mo',
    contactEmail: 'hiring@pulsemetric.example',
    postedAt: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
    status: 'New Lead',
    fitScore: 84,
    fitSummary:
      'Solid monthly retainer aligned with core TypeScript/AWS stack; check whether Terraform IaC depth is required upfront.',
  },
  {
    id: 'sample-wellfound-6',
    title: 'React Native Mobile App Refresh for Consumer Wellness Brand',
    company: 'Solstice Health Labs',
    platform: 'Wellfound',
    url: 'https://wellfound.com',
    description:
      'Looking for a freelance mobile team to redesign our existing React Native iOS/Android app, integrate Apple HealthKit & wearable sync, and clean up offline caching. Fixed budget cap of $6,500 with aggressive 4-week launch target.',
    techStack: ['React Native', 'TypeScript', 'Swift', 'Kotlin'],
    budget: '$6,500 fixed',
    contactEmail: 'product@solsticehealth.example',
    postedAt: new Date(Date.now() - 1000 * 60 * 60 * 44).toISOString(),
    status: 'New Lead',
    fitScore: 48,
    fitSummary:
      'Below $8,000 minimum project budget and requires native HealthKit/wearable work outside primary web/AI specialization.',
  },
];

export const PLATFORM_DIRECTORY: PlatformDirectoryEntry[] = [
  // 1. Open Bidding Marketplaces
  {
    name: 'Upwork',
    url: 'https://www.upwork.com',
    domain: 'upwork.com',
    category: 'Open Bidding Marketplaces',
    focus: 'Highest global volume of web, mobile, AI, and backend software projects.',
    details:
      'Supports agency profiles for outsourcing teams. Requires Connects (paid tokens) to submit proposals and charges a service fee on earnings.',
    sourceMapping: 'Upwork',
  },
  {
    name: 'Freelancer.com',
    url: 'https://www.freelancer.com',
    domain: 'freelancer.com',
    category: 'Open Bidding Marketplaces',
    focus: 'Quick builds, MVPs, and competitive auction-style bidding.',
    details:
      'Displays competing bid averages. Free accounts have limited monthly bids; paid memberships unlock higher bid limits.',
    sourceMapping: 'Freelancer.com',
  },
  {
    name: 'Guru',
    url: 'https://www.guru.com',
    domain: 'guru.com',
    category: 'Open Bidding Marketplaces',
    focus: 'Long-term software contracts and multi-developer team collaboration.',
    details:
      'Features WorkRooms to manage outsourced tasks, milestones, and multi-developer team roles cleanly.',
    sourceMapping: 'Other',
  },
  {
    name: 'PeoplePerHour',
    url: 'https://www.peopleperhour.com',
    domain: 'peopleperhour.com',
    category: 'Open Bidding Marketplaces',
    focus: 'UK and European software client briefs.',
    details:
      'Allows both open bidding on posted projects and listing fixed-price service packages (Offers).',
    sourceMapping: 'Other',
  },
  {
    name: 'Contra',
    url: 'https://contra.com',
    domain: 'contra.com',
    category: 'Open Bidding Marketplaces',
    focus: 'Modern tech stacks and commission-free payouts.',
    details:
      '0% freelancer commission (clients pay the platform fee). Relies more on portfolio discovery and direct leads than bidding wars.',
    sourceMapping: 'Other',
  },

  // 2. Vetted Talent Networks
  {
    name: 'Toptal',
    url: 'https://www.toptal.com',
    domain: 'toptal.com',
    category: 'Vetted Talent Networks',
    focus: 'Senior engineers and software architects.',
    details:
      'Rigorous technical screening (accepts roughly top 3%). High hourly rates and long-term enterprise/startup engagements.',
    sourceMapping: 'Other',
  },
  {
    name: 'Arc.dev',
    url: 'https://arc.dev',
    domain: 'arc.dev',
    category: 'Vetted Talent Networks',
    focus: 'Remote software developers worldwide.',
    details:
      'Once vetted, companies apply directly to you for both freelance contracts and full-time remote engineering roles.',
    sourceMapping: 'Other',
  },
  {
    name: 'Turing',
    url: 'https://www.turing.com',
    domain: 'turing.com',
    category: 'Vetted Talent Networks',
    focus: 'Long-term remote engineering placements with US and global tech companies.',
    details:
      'Uses automated coding challenges and AI matching to place engineers into multi-month contracts.',
    sourceMapping: 'Other',
  },
  {
    name: 'Lemon.io',
    url: 'https://lemon.io',
    domain: 'lemon.io',
    category: 'Vetted Talent Networks',
    focus: 'Vetted startup developers and small dev teams.',
    details:
      'Fast matching with early-stage and growth startups; accepts both solo contractors and boutique agencies.',
    sourceMapping: 'Other',
  },
  {
    name: 'Gun.io',
    url: 'https://gun.io',
    domain: 'gun.io',
    category: 'Vetted Talent Networks',
    focus: 'Senior software engineers.',
    details:
      'Account managers match vetted engineers directly with startup and enterprise contracts without open bidding.',
    sourceMapping: 'Other',
  },
  {
    name: 'Braintrust',
    url: 'https://www.usebraintrust.com',
    domain: 'usebraintrust.com',
    category: 'Vetted Talent Networks',
    focus: 'Enterprise tech and product engineering contracts.',
    details:
      'User-owned talent network where vetted contractors keep 100% of their billed rate.',
    sourceMapping: 'Other',
  },

  // 3. European & Regional Portals
  {
    name: 'Malt',
    url: 'https://www.malt.com',
    domain: 'malt.com',
    category: 'European & Regional Portals',
    focus: 'Germany, France, Spain, and broader Europe.',
    details:
      'Clients search developer profiles and invite you to quote on B2B projects directly, avoiding public price wars.',
    sourceMapping: 'Malt',
  },
  {
    name: 'Freelancermap',
    url: 'https://www.freelancermap.de',
    domain: 'freelancermap.de',
    category: 'European & Regional Portals',
    focus: 'DACH region (Germany, Austria, Switzerland) IT and engineering projects.',
    details:
      'High daily volume of remote and hybrid software contracts posted by direct companies and IT recruiters.',
    sourceMapping: 'Freelancermap',
  },
  {
    name: 'Freelance.de',
    url: 'https://www.freelance.de',
    domain: 'freelance.de',
    category: 'European & Regional Portals',
    focus: 'German and European enterprise software and IT consulting contracts.',
    details:
      'Allows direct project applications and profile discovery by corporate procurement teams.',
    sourceMapping: 'Other',
  },
  {
    name: 'GULP (Randstad)',
    url: 'https://www.gulp.de',
    domain: 'gulp.de',
    category: 'European & Regional Portals',
    focus: 'Enterprise IT, software engineering, and SAP/cloud contracts in Europe.',
    details:
      'Major staffing and project portal targeting established corporate IT budgets (3–12 month retainers).',
    sourceMapping: 'Other',
  },

  // 4. Direct Startup Boards
  {
    name: 'Wellfound',
    url: 'https://wellfound.com',
    domain: 'wellfound.com',
    category: 'Direct Startup Boards',
    focus: 'Startup engineering roles (formerly AngelList).',
    details:
      'Filter job listings by Contract and Remote to pitch directly to startup founders with zero commission.',
    sourceMapping: 'Wellfound',
  },
  {
    name: 'Hacker News ("Who is Hiring?")',
    url: 'https://news.ycombinator.com',
    domain: 'news.ycombinator.com',
    category: 'Direct Startup Boards',
    focus: 'Direct engineering contracts with tech-led companies.',
    details:
      'Published on the first weekday of every month. Integrated directly into DexScout live ingestion via Algolia API.',
    sourceMapping: 'Hacker News',
  },
  {
    name: 'Remote OK',
    url: 'https://remoteok.com',
    domain: 'remoteok.com',
    category: 'Direct Startup Boards',
    focus: 'Remote tech and software engineering gigs.',
    details:
      'High-traffic remote engineering board with public JSON feed integrated into DexScout live ingestion.',
    sourceMapping: 'RemoteOK',
  },
  {
    name: 'We Work Remotely',
    url: 'https://weworkremotely.com',
    domain: 'weworkremotely.com',
    category: 'Direct Startup Boards',
    focus: 'Remote programming and DevOps roles.',
    details:
      'Features a dedicated contract programming category alongside full-time remote engineering listings.',
    sourceMapping: 'Other',
  },
];

export const OPEN_SOURCE_TOOLS: OpenSourceToolEntry[] = [
  {
    name: 'upwork-mcp',
    repo: 'zcrossoverz/upwork-mcp',
    url: 'https://github.com/zcrossoverz/upwork-mcp',
    stack: 'TypeScript / Node.js',
    group: 'Freelance Marketplace Tools',
    summary:
      'Model Context Protocol (MCP) server that searches Upwork jobs, scores client quality (A+ to F), drafts proposals, and assists with submission via Playwright/CDP.',
  },
  {
    name: 'upwork-agent-public',
    repo: 'AI-Invention/upwork-agent-public',
    url: 'https://github.com/AI-Invention/upwork-agent-public',
    stack: 'Python',
    group: 'Freelance Marketplace Tools',
    summary:
      'Monitors Upwork RSS feeds safely without aggressive scraping, filters by budget/skills, and generates tailored LLM proposals.',
  },
  {
    name: 'freelancer.com AI Bidder',
    repo: 'algsoch/freelancer.com',
    url: 'https://github.com/algsoch/freelancer.com',
    stack: 'Python',
    group: 'Freelance Marketplace Tools',
    summary:
      'Open-source AI bid generator tailored specifically for Freelancer.com project descriptions.',
  },
  {
    name: 'BidBuddy',
    repo: 'vacaramin/BidBuddy',
    url: 'https://github.com/vacaramin/BidBuddy',
    stack: 'Local-First Web',
    group: 'Freelance Marketplace Tools',
    summary:
      'Local-first proposal workspace to store agency profiles, score pasted job descriptions, and track bid statuses.',
  },
  {
    name: 'OpenOutreach',
    repo: 'eracle/OpenOutreach',
    url: 'https://github.com/eracle/OpenOutreach',
    stack: 'Python CLI',
    group: 'B2B Lead Generation & Cold Email Agents',
    summary:
      'Self-hosted AI agent that discovers B2B prospects, verifies work emails, and sends paced cold emails via Google Workspace or SMTP.',
  },
  {
    name: 'LeadGenGPT',
    repo: 'austin-starks/LeadGenGPT',
    url: 'https://github.com/austin-starks/LeadGenGPT',
    stack: 'TypeScript / Node.js',
    group: 'B2B Lead Generation & Cold Email Agents',
    summary:
      'Automates personalized cold email drafting, human-in-the-loop approval queues, and follow-up sequences.',
  },
  {
    name: 'Cold Email Automation (n8n)',
    repo: 'JohnEvansOkyere/lead-generation-and-cold-email-automation',
    url: 'https://github.com/JohnEvansOkyere/lead-generation-and-cold-email-automation',
    stack: 'n8n Workflow',
    group: 'B2B Lead Generation & Cold Email Agents',
    summary:
      'MIT-licensed n8n workflow that crawls company contact pages, logs leads to Google Sheets, and dispatches Gmail outreach.',
  },
  {
    name: 'SalesGPT',
    repo: 'filip-michalsky/SalesGPT',
    url: 'https://github.com/filip-michalsky/SalesGPT',
    stack: 'Python / LangChain',
    group: 'B2B Lead Generation & Cold Email Agents',
    summary:
      'Context-aware AI sales agent for handling multi-turn prospect replies grounded in an agency knowledge base.',
  },
];
