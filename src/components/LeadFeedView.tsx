import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { Lead, LeadStatus, PlatformSource } from '../types';
import { PIPELINE_STAGES } from '../data/seedData';
import {
  formatRelativeTime,
  getFitScoreMeta,
  getStatusColorClass,
  sanitizeUrl,
} from '../utils/helpers';

interface LeadFeedViewProps {
  leads: Lead[];
  isFetchingLive: boolean;
  isScoringBatch: boolean;
  lastSyncedAt: string | null;
  onFetchLiveLeads: () => void;
  onScoreUnscoredLeads: () => void;
  onOpenQuickAdd: (platform?: PlatformSource) => void;
  onOpenInStudio: (leadId: string) => void;
  onUpdateStatus: (leadId: string, status: LeadStatus) => void;
  onDeleteLead: (leadId: string) => void;
}

const SOURCE_FILTERS: Array<{ label: string; value: 'ALL' | PlatformSource }> = [
  { label: 'All Sources', value: 'ALL' },
  { label: 'Upwork', value: 'Upwork' },
  { label: 'Freelancermap', value: 'Freelancermap' },
  { label: 'Malt', value: 'Malt' },
  { label: 'Hacker News', value: 'Hacker News' },
  { label: 'RemoteOK', value: 'RemoteOK' },
  { label: 'Wellfound', value: 'Wellfound' },
];

export const LeadFeedView: React.FC<LeadFeedViewProps> = ({
  leads,
  isFetchingLive,
  isScoringBatch,
  lastSyncedAt,
  onFetchLiveLeads,
  onScoreUnscoredLeads,
  onOpenQuickAdd,
  onOpenInStudio,
  onUpdateStatus,
  onDeleteLead,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'ALL' | PlatformSource>('ALL');
  const [minFitOnly, setMinFitOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'fit' | 'recent'>('fit');
  const [expandedLeadId, setExpandedLeadId] = useState<string | null>(null);

  const unscoredCount = useMemo(
    () => leads.filter((l) => l.fitScore === null && l.status !== 'Archived').length,
    [leads]
  );

  const filteredLeads = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return leads
      .filter((lead) => {
        if (sourceFilter !== 'ALL' && lead.platform !== sourceFilter) return false;
        if (minFitOnly && (lead.fitScore === null || lead.fitScore < 75)) return false;
        if (!query) return true;
        return (
          lead.title.toLowerCase().includes(query) ||
          lead.company.toLowerCase().includes(query) ||
          lead.description.toLowerCase().includes(query) ||
          lead.techStack.some((t) => t.toLowerCase().includes(query))
        );
      })
      .sort((a, b) => {
        if (sortBy === 'fit') {
          const scoreA = a.fitScore ?? -1;
          const scoreB = b.fitScore ?? -1;
          if (scoreB !== scoreA) return scoreB - scoreA;
        }
        return Date.parse(b.postedAt) - Date.parse(a.postedAt);
      });
  }, [leads, searchQuery, sourceFilter, minFitOnly, sortBy]);

  return (
    <div className="space-y-6">
      {/* Page Header & Action Controls */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-5 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-100">
            Live Lead Feed
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Ingest remote engineering contracts from Hacker News and RemoteOK, or paste briefs from Upwork, Freelancermap, and Malt.
            {lastSyncedAt && (
              <span className="ml-2 font-mono text-xs tabular-nums text-slate-500">
                Last synced {formatRelativeTime(lastSyncedAt)}
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {unscoredCount > 0 && (
            <button
              type="button"
              onClick={onScoreUnscoredLeads}
              disabled={isScoringBatch}
              className="inline-flex items-center gap-2 rounded-md border border-blue-500/40 bg-blue-500/10 px-3.5 py-2 text-xs font-medium text-blue-300 transition-colors hover:bg-blue-500/20 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {isScoringBatch ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              {isScoringBatch
                ? 'Scoring leads...'
                : `AI Score Unscored (${unscoredCount})`}
            </button>
          )}
          <button
            type="button"
            onClick={onFetchLiveLeads}
            disabled={isFetchingLive}
            className="inline-flex items-center gap-2 rounded-md border border-slate-700 bg-[#121927] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetchingLive ? 'animate-spin' : ''}`}
            />
            {isFetchingLive ? 'Fetching live feeds...' : 'Auto-Fetch Live Remote Leads'}
          </button>
          <button
            type="button"
            onClick={() => onOpenQuickAdd()}
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Quick-Add Lead
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-md border border-slate-800 bg-[#111723] p-1">
          {SOURCE_FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setSourceFilter(item.value)}
              className={`rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                sourceFilter === item.value
                  ? 'bg-slate-800 text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1 sm:w-64 sm:flex-none">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, stack, company..."
              className="w-full rounded-md border border-slate-800 bg-[#111723] py-1.5 pr-3 pl-8 text-xs text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setMinFitOnly((prev) => !prev)}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              minFitOnly
                ? 'border-blue-500/50 bg-blue-500/15 text-blue-300'
                : 'border-slate-800 bg-[#111723] text-slate-400 hover:text-slate-200'
            }`}
          >
            75%+ Fit Only
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'fit' | 'recent')}
            aria-label="Sort leads"
            className="rounded-md border border-slate-800 bg-[#111723] px-2.5 py-1.5 text-xs font-medium text-slate-300 focus:border-blue-500 focus:outline-none"
          >
            <option value="fit">Sort: Highest Fit</option>
            <option value="recent">Sort: Most Recent</option>
          </select>
        </div>
      </div>

      {/* Lead Table Surface */}
      <div className="overflow-hidden rounded-lg border border-slate-800 bg-[#111723]">
        <div className="hidden grid-cols-[minmax(0,2.6fr)_130px_130px_135px_150px] items-center gap-4 border-b border-slate-800 bg-[#0E1420] px-5 py-2.5 text-xs font-medium text-slate-400 lg:grid">
          <span>Project &amp; Stack</span>
          <span>Budget / Rate</span>
          <span className="text-right">AI Fit Score</span>
          <span>Stage</span>
          <span className="text-right">Action</span>
        </div>

        {isFetchingLive && (
          <div className="divide-y divide-slate-800/70">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="grid animate-pulse grid-cols-1 gap-4 px-5 py-4 lg:grid-cols-[minmax(0,2.6fr)_130px_130px_135px_150px]"
              >
                <div className="space-y-2">
                  <div className="h-4 w-3/4 rounded bg-slate-800" />
                  <div className="h-3 w-1/2 rounded bg-slate-800/70" />
                </div>
                <div className="h-4 w-24 rounded bg-slate-800" />
                <div className="ml-auto h-4 w-16 rounded bg-slate-800" />
                <div className="h-6 w-28 rounded bg-slate-800" />
                <div className="ml-auto h-7 w-28 rounded bg-slate-800" />
              </div>
            ))}
          </div>
        )}

        {!isFetchingLive && filteredLeads.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-medium text-slate-200">
              No matching leads in your feed
            </p>
            <p className="mx-auto mt-1 max-w-md text-xs text-slate-400">
              Adjust your active filters, pull live remote software posts from Hacker News and RemoteOK, or paste a custom brief.
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSourceFilter('ALL');
                  setMinFitOnly(false);
                }}
                className="rounded-md border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                Reset Filters
              </button>
              <button
                type="button"
                onClick={() => onOpenQuickAdd()}
                className="rounded-md bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-500"
              >
                Quick-Add Lead
              </button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {filteredLeads.map((lead) => {
              const isExpanded = expandedLeadId === lead.id;
              const fitMeta = getFitScoreMeta(lead.fitScore);
              const safeExternalUrl = sanitizeUrl(lead.url);

              return (
                <div
                  key={lead.id}
                  className="transition-colors hover:bg-slate-800/25"
                >
                  <div className="grid grid-cols-1 items-center gap-3 px-5 py-4 lg:grid-cols-[minmax(0,2.6fr)_130px_130px_135px_150px] lg:gap-4">
                    {/* Project Title + Clean Unboxed Metadata */}
                    <div className="min-w-0">
                      <div className="flex items-start gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedLeadId(isExpanded ? null : lead.id)
                          }
                          className="mt-0.5 shrink-0 text-slate-500 transition-colors hover:text-slate-200"
                          aria-label={isExpanded ? 'Collapse brief' : 'Expand brief'}
                        >
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedLeadId(isExpanded ? null : lead.id)
                            }
                            className="text-left text-sm font-medium text-slate-100 transition-colors hover:text-blue-400"
                          >
                            {lead.title}
                          </button>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
                            <span className="font-medium text-slate-300">
                              {lead.company}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{lead.platform}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums text-slate-500">
                              {formatRelativeTime(lead.postedAt)}
                            </span>
                            {lead.techStack.length > 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-slate-400">
                                  {lead.techStack.slice(0, 5).join(' / ')}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Budget */}
                    <div className="pl-6 font-mono text-xs tabular-nums text-slate-200 lg:pl-0">
                      {lead.budget}
                    </div>

                    {/* AI Fit Score (Color + Explicit Text Label) */}
                    <div className="pl-6 lg:pl-0 lg:text-right">
                      <div
                        className={`font-mono text-sm font-semibold tabular-nums ${fitMeta.colorClass}`}
                      >
                        {lead.fitScore !== null ? `${lead.fitScore}%` : '—'}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {fitMeta.label}
                      </div>
                    </div>

                    {/* Pipeline Stage Selector */}
                    <div className="pl-6 lg:pl-0">
                      <select
                        value={lead.status}
                        onChange={(e) =>
                          onUpdateStatus(lead.id, e.target.value as LeadStatus)
                        }
                        aria-label={`Status for ${lead.title}`}
                        className={`w-full rounded border border-slate-800 bg-[#0B0F17] px-2 py-1 text-xs font-medium focus:border-blue-500 focus:outline-none ${getStatusColorClass(
                          lead.status
                        )}`}
                      >
                        {PIPELINE_STAGES.map((stage) => (
                          <option
                            key={stage}
                            value={stage}
                            className="bg-[#0B0F17] text-slate-200"
                          >
                            {stage}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Primary Action */}
                    <div className="flex items-center justify-start gap-2 pl-6 lg:justify-end lg:pl-0">
                      <button
                        type="button"
                        onClick={() => onOpenInStudio(lead.id)}
                        className="rounded-md bg-blue-600/90 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
                      >
                        {lead.draft ? 'Open Draft' : 'Generate Pitch'}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Lead Brief Details */}
                  {isExpanded && (
                    <div className="border-t border-slate-800/70 bg-[#0D121D] px-11 py-4">
                      {lead.fitSummary && (
                        <p className="mb-3 text-xs font-medium text-slate-300">
                          AI Fit Summary: <span className="font-normal text-slate-400">{lead.fitSummary}</span>
                        </p>
                      )}
                      <p className="max-w-4xl whitespace-pre-line text-sm leading-relaxed text-slate-300">
                        {lead.description}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/60 pt-3 text-xs text-slate-400">
                        <div className="flex flex-wrap items-center gap-4">
                          {lead.contactEmail && (
                            <span>
                              Contact:{' '}
                              <span className="font-mono text-slate-200">
                                {lead.contactEmail}
                              </span>
                            </span>
                          )}
                          {safeExternalUrl && (
                            <a
                              href={safeExternalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300"
                            >
                              View Original Post
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onDeleteLead(lead.id)}
                          className="inline-flex items-center gap-1 text-slate-500 transition-colors hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove Lead
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
