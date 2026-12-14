export type ToneOfVoice =
  | 'Consultative'
  | 'Direct / Technical'
  | 'Startup-Friendly';

export interface AgencyProfile {
  agencyName: string;
  websiteUrl: string;
  contactEmail: string;
  techStack: string[];
  hourlyRateMin: number;
  hourlyRateMax: number;
  minProjectBudget: number;
  caseStudies: string;
  toneOfVoice: ToneOfVoice;
}

export type PlatformSource =
  | 'Upwork'
  | 'Freelancer.com'
  | 'Freelancermap'
  | 'Malt'
  | 'Hacker News'
  | 'RemoteOK'
  | 'Wellfound'
  | 'Direct Email'
  | 'Other';

export type LeadStatus =
  | 'New Lead'
  | 'Draft Ready'
  | 'Bid / Email Sent'
  | 'Interviewing'
  | 'Won'
  | 'Archived';

export interface FitAnalysisItem {
  type: 'match' | 'flag';
  point: string;
}

export interface ProposalDraft {
  fitAnalysis: FitAnalysisItem[];
  marketplaceProposal: string;
  coldEmailSubject: string;
  coldEmailBody: string;
  suggestedBid: string;
  suggestedTimeline: string;
  generatedAt: string;
  mode: 'standard' | 'shorter' | 'more_technical';
}

export interface Lead {
  id: string;
  title: string;
  company: string;
  platform: PlatformSource;
  url: string;
  description: string;
  techStack: string[];
  budget: string;
  contactEmail: string;
  postedAt: string;
  status: LeadStatus;
  fitScore: number | null;
  fitSummary?: string;
  draft?: ProposalDraft;
  notes?: string;
}

export type ActiveTab =
  | 'leads'
  | 'studio'
  | 'pipeline'
  | 'directory'
  | 'profile';

export type DirectoryCategory =
  | 'Open Bidding Marketplaces'
  | 'Vetted Talent Networks'
  | 'European & Regional Portals'
  | 'Direct Startup Boards';

export interface PlatformDirectoryEntry {
  name: string;
  url: string;
  domain: string;
  category: DirectoryCategory;
  focus: string;
  details: string;
  sourceMapping: PlatformSource;
}

export interface OpenSourceToolEntry {
  name: string;
  repo: string;
  url: string;
  stack: string;
  group: 'Freelance Marketplace Tools' | 'B2B Lead Generation & Cold Email Agents';
  summary: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  variant: 'success' | 'error' | 'info';
}
