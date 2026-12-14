# Remote Software Project & Bidding Platforms + Automation Blueprint

A curated list of platforms to find and bid on remote software development contracts, open-source bidding/outreach tools, and a ready-to-use prompt to build your own AI bidding & outreach app in **Google AI Studio**.

---

## 1. Open Bidding & Freelance Marketplaces

*Best for immediate bidding on fixed-price or hourly software projects. Most support both individual and agency accounts.*

* **Upwork** — [upwork.com](https://www.upwork.com)
  * **Focus:** Highest global volume of web, mobile, AI, and backend software projects.
  * **Details:** Supports agency profiles for outsourcing teams. Requires "Connects" (paid tokens) to submit proposals and charges a service fee on earnings.
* **Freelancer.com** — [freelancer.com](https://www.freelancer.com)
  * **Focus:** Quick builds, MVPs, and competitive auction-style bidding.
  * **Details:** Displays competing bid averages. Free accounts have limited monthly bids; paid memberships unlock higher bid limits.
* **Guru** — [guru.com](https://www.guru.com)
  * **Focus:** Long-term software contracts and multi-developer team collaboration.
  * **Details:** Features "WorkRooms" to manage outsourced tasks and team roles cleanly.
* **PeoplePerHour** — [peopleperhour.com](https://www.peopleperhour.com)
  * **Focus:** UK and European software client briefs.
  * **Details:** Allows both open bidding on posted projects and listing fixed-price service packages ("Offers").
* **Contra** — [contra.com](https://contra.com)
  * **Focus:** Modern tech stacks and commission-free payouts.
  * **Details:** 0% freelancer commission (clients pay the platform fee). Relies more on portfolio discovery and direct leads than open bidding wars.

---

## 2. Vetted Talent & Contract Networks

*Best for avoiding low-margin bidding wars. Requires passing upfront technical screenings (coding tests or live interviews) before matching with clients.*

* **Toptal** — [toptal.com](https://www.toptal.com)
  * **Focus:** Senior engineers and software architects.
  * **Details:** Rigorous screening process (accepts roughly the top 3%). High hourly rates and long-term enterprise/startup contracts.
* **Arc.dev** — [arc.dev](https://arc.dev)
  * **Focus:** Remote software developers worldwide.
  * **Details:** Once vetted, companies apply directly to you for both freelance contracts and full-time remote roles.
* **Turing** — [turing.com](https://www.turing.com)
  * **Focus:** Long-term remote engineering placements with US and global tech companies.
  * **Details:** Uses automated coding challenges and AI matching to place developers into multi-month contracts.
* **Lemon.io** — [lemon.io](https://lemon.io)
  * **Focus:** Vetted startup developers and small dev teams.
  * **Details:** Fast matching with early-stage and growth startups; accepts both solo contractors and boutique agencies.
* **Gun.io** — [gun.io](https://gun.io)
  * **Focus:** Senior software engineers.
  * **Details:** Account managers match vetted developers directly with startup and enterprise contracts.
* **Braintrust** — [usebraintrust.com](https://www.usebraintrust.com)
  * **Focus:** Enterprise tech and product engineering contracts.
  * **Details:** User-owned talent network where vetted contractors keep 100% of their billed rate.

---

## 3. European & Regional IT Project Portals

*Best for B2B software contracting, enterprise IT projects, and higher European day/hourly rates (typically 3–12 month contracts).*

* **Malt** — [malt.com](https://www.malt.com)
  * **Focus:** Germany, France, Spain, and broader Europe.
  * **Details:** Clients search developer profiles and invite you to quote on projects directly, avoiding public price wars.
* **Freelancermap** — [freelancermap.de](https://www.freelancermap.de)
  * **Focus:** DACH region (Germany, Austria, Switzerland) IT and engineering projects.
  * **Details:** High daily volume of remote and hybrid software contracts posted by direct companies and IT recruiters.
* **Freelance.de** — [freelance.de](https://www.freelance.de)
  * **Focus:** German and European enterprise software and IT consulting contracts.
  * **Details:** Allows direct project applications and profile discovery by corporate procurement teams.
* **GULP (Randstad)** — [gulp.de](https://www.gulp.de)
  * **Focus:** Enterprise IT, software engineering, and SAP/cloud contracts in Europe.
  * **Details:** Major staffing and project portal for established corporate IT budgets.

---

## 4. Direct Startup & Tech Contract Boards

*Best for bypassing middleman platform commissions and pitching directly to founders or CTOs.*

* **Wellfound (formerly AngelList)** — [wellfound.com](https://wellfound.com)
  * **Focus:** Startup engineering roles.
  * **Details:** Filter job listings by **Contract** and **Remote** to apply directly to startup founders.
* **Hacker News ("Who is Hiring?" Threads)** — [news.ycombinator.com](https://news.ycombinator.com)
  * **Focus:** Direct engineering contracts with tech-led companies.
  * **Details:** Published on the first weekday of every month. Search the thread for `"Remote"` and `"Contract"` to email engineering leads directly.
* **Remote OK** — [remoteok.com](https://remoteok.com)
  * **Focus:** Remote tech and software engineering gigs.
  * **Details:** High-traffic job board with dedicated filters for contract and freelance development work.
* **We Work Remotely** — [weworkremotely.com](https://weworkremotely.com)
  * **Focus:** Remote programming and DevOps roles.
  * **Details:** Features a dedicated contract programming category alongside full-time remote listings.

---

## 5. Open-Source Bidding & Cold Outreach Projects

> **Important Note on Compliance:** Marketplaces like Upwork and Freelancer.com prohibit fully automated browser bots in their Terms of Service. Always use a **Human-in-the-Loop** setup (automated scraping/RSS + AI proposal generation, followed by manual 1-click approval).

### Freelance Marketplace Tools
* **[zcrossoverz/upwork-mcp](https://github.com/zcrossoverz/upwork-mcp)** (TypeScript / Node.js) — Model Context Protocol (MCP) server that searches Upwork jobs, scores client quality (A+ to F), drafts proposals, and assists with submission via Playwright/CDP.
* **[AI-Invention/upwork-agent-public](https://github.com/AI-Invention/upwork-agent-public)** (Python) — Monitors Upwork RSS feeds safely without aggressive scraping, filters by budget/skills, and generates tailored LLM proposals.
* **[algsoch/freelancer.com](https://github.com/algsoch/freelancer.com)** (Python) — Open-source AI bid generator specifically tailored for Freelancer.com project descriptions.
* **[vacaramin/BidBuddy](https://github.com/vacaramin/BidBuddy)** — Local-first proposal workspace to store agency profiles, score pasted job descriptions, and track bid statuses.

### B2B Lead Generation & Cold Email Agents
* **[eracle/OpenOutreach](https://github.com/eracle/OpenOutreach)** (Python CLI) — Self-hosted AI agent that discovers B2B prospects, verifies work emails, and sends paced cold emails via Google Workspace/SMTP.
* **[austin-starks/LeadGenGPT](https://github.com/austin-starks/LeadGenGPT)** (TypeScript / Node.js) — Automates personalized cold email drafting, human-in-the-loop approval queues, and follow-up sequences.
* **[JohnEvansOkyere/lead-generation-and-cold-email-automation](https://github.com/JohnEvansOkyere/lead-generation-and-cold-email-automation)** (n8n) — MIT-licensed n8n workflow that crawls company contact pages, logs leads to Google Sheets, and sends Gmail outreach.
* **[filip-michalsky/SalesGPT](https://github.com/filip-michalsky/SalesGPT)** (Python / LangChain) — Context-aware AI sales agent for handling multi-turn prospect replies using your agency's knowledge base.

---

## 6. Google AI Studio Instructions (App Builder Prompt)

To build your own **AI Software Bidding & Outreach Command Center** in Google AI Studio:

1. Go to [aistudio.google.com](https://aistudio.google.com).
2. Click **"Build"** (or **"Create new app"** in the AI Studio App Builder).
3. Copy and paste the **Master Prompt** below into the prompt box and click **Run / Build**.

### Copy-Paste Master Prompt for Google AI Studio

```text
Build a full-stack web application called "BidPulse AI" — an AI-powered software outsourcing lead discovery, bid scoring, and outreach command center designed for a software development agency.

### 1. Core Purpose & Workflow (Human-in-the-Loop)
The app must help a software outsourcing agency ingest remote project leads (via RSS/API feeds like Hacker News "Who is Hiring" Algolia API, RemoteOK API, or pasted job descriptions from Upwork/Freelancermap/Malt), score them against the agency's profile, and generate high-converting proposals or cold emails ready for 1-click copy or email dispatch.

### 2. Key Features & Views
Create a clean, modern dark-mode SaaS dashboard with a left sidebar navigation containing 4 tabs:

1. **Agency Profile & Knowledge Base (`/profile`)**:
   - Form fields to save: Agency Name, Website URL, Core Tech Stack (tags like React, Node.js, Python, AI/LLM, Mobile), Hourly Rate Range ($), Minimum Project Budget ($), Past Case Studies (text area), and Tone of Voice (Consultative, Direct/Technical, Startup-Friendly).
   - Store this configuration in local storage so all AI generations dynamically reference it.

2. **Live Lead Feed & Ingestion (`/leads`)**:
   - **Auto-Fetch Live Remote Leads button**: Fetch real remote contract jobs from public JSON/Algolia APIs (e.g., RemoteOK public API `https://remoteok.com/api` and Hacker News Algolia API `https://hn.algolia.com/api/v1/search?query=hiring+remote+contract&tags=comment`) and filter for software engineering projects.
   - **Manual Quick-Add Drawer**: A modal/panel where the user can paste any raw job post URL, description, and client contact email/platform (Upwork, Freelancer, Malt, Direct Email).
   - Display leads in a filterable table/card list showing: Project Title, Source Platform badge, Tech Stack tags, Budget/Rate, and an **AI Fit Score (0–100%)**.

3. **AI Proposal & Cold Email Studio (`/studio`)**:
   - When clicking "Generate Bid / Pitch" on any lead, use the Gemini API (`gemini-2.5-flash`) with structured JSON output to generate:
     - **Fit Analysis**: 3 bullet points explaining why the agency matches and any red flags.
     - **Marketplace Proposal**: A concise, non-generic bid tailored for Upwork/Freelancermap (hook, relevant case study from the Agency Profile, technical approach, and call-to-action question).
     - **Direct Cold Email**: Subject line + short email body if reaching out directly to a founder/CTO.
     - **Suggested Bid Amount / Timeline**: Realistic estimate based on the Agency Profile's hourly rate.
   - Include editable text areas, a **"Regenerate Shorter / More Technical"** button, a **"1-Click Copy"** button, and a **"Open in Default Mail Client (`mailto:`)"** button that pre-fills the recipient, subject, and body.

4. **Outreach Pipeline Tracker (`/pipeline`)**:
   - A Kanban or status-tracking board with columns: `New Lead`, `Draft Ready`, `Bid / Email Sent`, `Interviewing`, `Won`, `Archived`.
   - Show summary KPI metrics at the top: Total Leads Scanned, Avg Fit Score, Proposals Sent, and Win Rate.

### 3. Technical & UI Requirements
- Use React, TypeScript, Tailwind CSS, and Lucide icons.
- Use the `@google/genai` SDK (`gemini-2.5-flash`) for all lead scoring, tech-stack extraction, and proposal generation.
- Ensure graceful error handling if external public APIs block CORS (include a built-in realistic sample dataset of 6 remote software projects across Upwork, Freelancermap, Hacker News, and Malt so the user can test immediately).
- Keep the UI crisp, responsive, and fast with toast notifications for copied bids and saved settings.
```

### Next Steps After AI Studio Generates the App
1. **Test with Sample & Live Leads:** Click **"Auto-Fetch Live Remote Leads"** or paste a real job post from Upwork or Freelancermap into the Quick-Add box.
2. **Connect Real Email Sending (Optional):** Export the generated code from AI Studio and connect **Resend**, **SendGrid**, or your **Google Workspace SMTP** credentials to send cold emails directly from the dashboard without opening your mail client.
3. **Add Custom RSS Feeds:** Add your Upwork saved-search RSS URLs or Freelancermap feeds into the ingestion module to pull fresh leads automatically.