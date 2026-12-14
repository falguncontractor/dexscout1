import React, { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Lead, LeadStatus } from '../types';
import { PIPELINE_STAGES } from '../data/seedData';
import {
  formatRelativeTime,
  getFitScoreMeta,
  getStatusColorClass,
} from '../utils/helpers';

interface PipelineViewProps {
  leads: Lead[];
  onUpdateStatus: (leadId: string, status: LeadStatus) => void;
  onOpenInStudio: (leadId: string) => void;
}

export const PipelineView: React.FC<PipelineViewProps> = ({
  leads,
  onUpdateStatus,
  onOpenInStudio,
}) => {
  const metrics = useMemo(() => {
    const totalScanned = leads.length;
    const scoredLeads = leads.filter((l) => l.fitScore !== null);
    const avgFit =
      scoredLeads.length > 0
        ? Math.round(
            scoredLeads.reduce((sum, l) => sum + (l.fitScore ?? 0), 0) /
              scoredLeads.length
          )
        : 0;

    const sentStatuses: LeadStatus[] = [
      'Bid / Email Sent',
      'Interviewing',
      'Won',
    ];
    const proposalsSent = leads.filter((l) =>
      sentStatuses.includes(l.status)
    ).length;
    const wonCount = leads.filter((l) => l.status === 'Won').length;
    const winRate =
      proposalsSent > 0 ? Math.round((wonCount / proposalsSent) * 100) : 0;

    return {
      totalScanned,
      avgFit,
      proposalsSent,
      wonCount,
      winRate,
    };
  }, [leads]);

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-100">
          Outreach Pipeline
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Track remote software bids from initial discovery through interviews and closed retainers.
        </p>
      </div>

      {/* 4-Column KPI Strip — Single Flat Surface with Subtle Dividers */}
      <div className="grid grid-cols-2 divide-y divide-slate-800 rounded-lg border border-slate-800 bg-[#111723] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-400">
            Total Leads Scanned
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-100">
            {metrics.totalScanned}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Across active feeds &amp; manual pastes
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-400">
            Average Fit Score
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-100">
            {metrics.avgFit}%
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Scored against Agency Profile
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-400">
            Proposals Sent
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-100">
            {metrics.proposalsSent}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Sent, interviewing, or won
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-400">Win Rate</div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-emerald-400">
            {metrics.winRate}%
          </div>
          <div className="mt-1 font-mono text-xs tabular-nums text-slate-500">
            {metrics.wonCount} won of {metrics.proposalsSent} sent
          </div>
        </div>
      </div>

      {/* 6-Stage Horizontal Kanban Board */}
      <div className="overflow-x-auto pb-2">
        <div className="grid min-w-[1140px] grid-cols-6 gap-3.5">
          {PIPELINE_STAGES.map((stage) => {
            const stageLeads = leads.filter((l) => l.status === stage);
            return (
              <section
                key={stage}
                className="flex min-h-[420px] flex-col rounded-lg border border-slate-800 bg-[#111723]"
              >
                <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-3">
                  <h2
                    className={`text-xs font-semibold ${getStatusColorClass(
                      stage
                    )}`}
                  >
                    {stage}
                  </h2>
                  <span className="font-mono text-xs tabular-nums text-slate-500">
                    {stageLeads.length}
                  </span>
                </div>

                <div className="flex-1 divide-y divide-slate-800/70">
                  {stageLeads.length === 0 ? (
                    <div className="px-3.5 py-10 text-center text-xs text-slate-500">
                      No leads in stage
                    </div>
                  ) : (
                    stageLeads.map((lead) => {
                      const fitMeta = getFitScoreMeta(lead.fitScore);
                      return (
                        <div
                          key={lead.id}
                          className="space-y-2.5 px-3.5 py-3.5 transition-colors hover:bg-slate-800/25"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onOpenInStudio(lead.id)}
                              className="line-clamp-2 text-left text-xs font-medium leading-snug text-slate-100 hover:text-blue-400"
                            >
                              {lead.title}
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-400">
                            <span className="truncate font-medium text-slate-300">
                              {lead.company}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{lead.platform}</span>
                          </div>

                          <div className="flex items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
                            <span className="truncate text-slate-400">
                              {lead.budget}
                            </span>
                            <span className={`shrink-0 font-semibold ${fitMeta.colorClass}`}>
                              {lead.fitScore !== null ? `${lead.fitScore}%` : '—'}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-1">
                            <select
                              value={lead.status}
                              onChange={(e) =>
                                onUpdateStatus(
                                  lead.id,
                                  e.target.value as LeadStatus
                                )
                              }
                              aria-label={`Move ${lead.title} to stage`}
                              className="max-w-[115px] rounded border border-slate-800 bg-[#0B0F17] px-1.5 py-1 text-[11px] text-slate-300 focus:border-blue-500 focus:outline-none"
                            >
                              {PIPELINE_STAGES.map((opt) => (
                                <option
                                  key={opt}
                                  value={opt}
                                  className="bg-[#0B0F17]"
                                >
                                  {opt}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              onClick={() => onOpenInStudio(lead.id)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap shrink-0"
                            >
                              Studio
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          </div>

                          <div className="font-mono text-[10px] tabular-nums text-slate-600">
                            {formatRelativeTime(lead.postedAt)}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
};
