# DexScout

AI-powered software outsourcing lead discovery, bid scoring, proposal studio, and outreach pipeline command center.

## Features

- **Live Lead Feed & Ingestion**: Aggregates remote software engineering contracts from RemoteOK and Hacker News ("Who is Hiring?" via Algolia API), plus a Quick-Add drawer with Gemini AI structured brief extraction.
- **AI Proposal & Cold Email Studio**: Generates structured Fit Analysis (match points and red flags), tailored marketplace proposals (Upwork, Freelancermap, Malt), founder/CTO cold emails with `mailto:` dispatch, and bid/timeline estimates.
- **Outreach Pipeline Tracker**: 6-stage Kanban tracker (`New Lead`, `Draft Ready`, `Bid / Email Sent`, `Interviewing`, `Won`, `Archived`) with real-time KPI metrics.
- **Platform & Tooling Directory**: Curated directory of 19 remote contract portals, vetted networks, European B2B boards, and 8 open-source human-in-the-loop tools.
- **Agency Profile Knowledge Base**: Persists your agency stack, hourly rate floor, minimum budget, tone of voice, and case studies in browser storage for dynamic AI personalization.

## Getting Started

```bash
npm install
cp .env.example .env
# Set GEMINI_API_KEY in .env
npm run dev
```

Build for production:

```bash
npm run build
npm start
```
