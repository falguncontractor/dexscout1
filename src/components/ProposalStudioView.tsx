import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  Send,
  Sparkles,
  Wrench,
  Minimize2,
} from 'lucide-react';
import type { AgencyProfile, Lead, ProposalDraft } from '../types';
import {
  buildMailtoHref,
  countWords,
  getFitScoreMeta,
  sanitizeUrl,
} from '../utils/helpers';

interface ProposalStudioViewProps {
  leads: Lead[];
  selectedLeadId: string | null;
  profile: AgencyProfile;
  onSelectLead: (leadId: string) => void;
  onUpdateLead: (leadId: string, updater: (prev: Lead) => Lead) => void;
  onToast: (message: string, variant?: 'success' | 'error' | 'info') => void;
}

export const ProposalStudioView: React.FC<ProposalStudioViewProps> = ({
  leads,
  selectedLeadId,
  profile,
  onSelectLead,
  onUpdateLead,
  onToast,
}) => {
  const activeLead =
    leads.find((l) => l.id === selectedLeadId) ?? leads[0] ?? null;

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingMode, setGeneratingMode] = useState<
    'standard' | 'shorter' | 'more_technical' | null
  >(null);
  const [copiedField, setCopiedField] = useState<'proposal' | 'email' | null>(null);
  const [recipientEmail, setRecipientEmail] = useState('');

  useEffect(() => {
    setRecipientEmail(activeLead?.contactEmail ?? '');
  }, [activeLead?.id, activeLead?.contactEmail]);

  const handleGenerate = async (
    mode: 'standard' | 'shorter' | 'more_technical' = 'standard'
  ) => {
    if (!activeLead) return;
    setIsGenerating(true);
    setGeneratingMode(mode);
    try {
      const response = await fetch('/api/ai/generate-proposal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lead: activeLead,
          profile,
          mode,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Proposal generation failed.');
      }

      const nextDraft: ProposalDraft = {
        fitAnalysis: Array.isArray(data.fitAnalysis) ? data.fitAnalysis : [],
        marketplaceProposal: data.marketplaceProposal || '',
        coldEmailSubject: data.coldEmailSubject || '',
        coldEmailBody: data.coldEmailBody || '',
        suggestedBid: data.suggestedBid || '',
        suggestedTimeline: data.suggestedTimeline || '',
        generatedAt: data.generatedAt || new Date().toISOString(),
        mode,
      };

      onUpdateLead(activeLead.id, (prev) => ({
        ...prev,
        fitScore:
          typeof data.fitScore === 'number' ? data.fitScore : prev.fitScore,
        fitSummary: data.fitSummary || prev.fitSummary,
        status: prev.status === 'New Lead' ? 'Draft Ready' : prev.status,
        draft: nextDraft,
      }));

      onToast(
        mode === 'shorter'
          ? 'Regenerated tighter proposal and email.'
          : mode === 'more_technical'
            ? 'Regenerated with deeper technical architecture.'
            : 'Proposal, fit analysis, and cold email ready.',
        'success'
      );
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : 'Failed to generate proposal.',
        'error'
      );
    } finally {
      setIsGenerating(false);
      setGeneratingMode(null);
    }
  };

  const handleDraftFieldChange = (
    field: keyof Pick<
      ProposalDraft,
      'marketplaceProposal' | 'coldEmailSubject' | 'coldEmailBody' | 'suggestedBid' | 'suggestedTimeline'
    >,
    value: string
  ) => {
    if (!activeLead?.draft) return;
    onUpdateLead(activeLead.id, (prev) => ({
      ...prev,
      draft: prev.draft ? { ...prev.draft, [field]: value } : undefined,
    }));
  };

  const handleCopy = async (text: string, field: 'proposal' | 'email') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      onToast(
        field === 'proposal'
          ? 'Marketplace proposal copied to clipboard.'
          : 'Cold email copied to clipboard.',
        'success'
      );
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      onToast('Clipboard access denied by browser.', 'error');
    }
  };

  const handleMarkSent = () => {
    if (!activeLead) return;
    onUpdateLead(activeLead.id, (prev) => ({
      ...prev,
      contactEmail: recipientEmail.trim(),
      status: 'Bid / Email Sent',
    }));
    onToast(`Moved "${activeLead.company}" to Bid / Email Sent.`, 'success');
  };

  if (!activeLead) {
    return (
      <div className="rounded-lg border border-slate-800 bg-[#111723] px-6 py-16 text-center">
        <h2 className="text-base font-semibold text-slate-100">
          No leads available in Studio
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Fetch live remote leads or paste a project brief in the Live Lead Feed first.
        </p>
      </div>
    );
  }

  const draft = activeLead.draft;
  const fitMeta = getFitScoreMeta(activeLead.fitScore);
  const safeExternalUrl = sanitizeUrl(activeLead.url);
  const mailtoHref = draft
    ? buildMailtoHref(
        recipientEmail,
        draft.coldEmailSubject,
        draft.coldEmailBody
      )
    : '';

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[300px_minmax(0,1fr)]">
      {/* Left Queue Selector */}
      <aside className="rounded-lg border border-slate-800 bg-[#111723]">
        <div className="border-b border-slate-800 px-4 py-3">
          <h2 className="text-xs font-semibold text-slate-200">
            Lead Queue ({leads.length})
          </h2>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Select a project to draft or refine outreach
          </p>
        </div>
        <div className="max-h-[340px] divide-y divide-slate-800/70 overflow-y-auto xl:max-h-[calc(100vh-195px)]">
          {leads.map((lead) => {
            const selected = lead.id === activeLead.id;
            const meta = getFitScoreMeta(lead.fitScore);
            return (
              <button
                key={lead.id}
                type="button"
                onClick={() => onSelectLead(lead.id)}
                className={`block w-full px-4 py-3 text-left transition-colors ${
                  selected
                    ? 'bg-blue-600/12 text-slate-100'
                    : 'text-slate-300 hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="line-clamp-2 text-xs font-medium leading-snug">
                    {lead.title}
                  </span>
                  <span
                    className={`shrink-0 font-mono text-xs font-semibold tabular-nums ${meta.colorClass}`}
                  >
                    {lead.fitScore !== null ? `${lead.fitScore}%` : '—'}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500">
                  <span className="truncate">{lead.company}</span>
                  <span aria-hidden="true">·</span>
                  <span className="shrink-0">{lead.platform}</span>
                  {lead.draft && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0 text-blue-400">Drafted</span>
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Studio Workspace */}
      <div className="space-y-6">
        {/* Selected Lead Header */}
        <div className="rounded-lg border border-slate-800 bg-[#111723] p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
                <span className="font-medium text-slate-200">
                  {activeLead.company}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeLead.platform}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-slate-300">
                  {activeLead.budget}
                </span>
                <span aria-hidden="true">·</span>
                <span className={`font-mono font-semibold tabular-nums ${fitMeta.colorClass}`}>
                  {activeLead.fitScore !== null
                    ? `${activeLead.fitScore}% (${fitMeta.label})`
                    : 'Unscored'}
                </span>
                {safeExternalUrl && (
                  <>
                    <span aria-hidden="true">·</span>
                    <a
                      href={safeExternalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 text-blue-400 hover:text-blue-300"
                    >
                      Source Post
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </>
                )}
              </div>
              <h1 className="mt-2 text-xl font-semibold tracking-tight text-slate-100">
                {activeLead.title}
              </h1>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-400">
                {activeLead.description}
              </p>
              {activeLead.techStack.length > 0 && (
                <p className="mt-2.5 text-xs text-slate-400">
                  Stack:{' '}
                  <span className="text-slate-200">
                    {activeLead.techStack.join(' / ')}
                  </span>
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleGenerate('standard')}
                disabled={isGenerating}
                className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-500 disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {isGenerating && generatingMode === 'standard' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                {draft ? 'Regenerate Pitch' : 'Generate Bid / Pitch'}
              </button>

              {draft && (
                <>
                  <button
                    type="button"
                    onClick={() => handleGenerate('shorter')}
                    disabled={isGenerating}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    {isGenerating && generatingMode === 'shorter' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Minimize2 className="h-3.5 w-3.5" />
                    )}
                    Shorter
                  </button>

                  <button
                    type="button"
                    onClick={() => handleGenerate('more_technical')}
                    disabled={isGenerating}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    {isGenerating && generatingMode === 'more_technical' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Wrench className="h-3.5 w-3.5" />
                    )}
                    More Technical
                  </button>

                  <button
                    type="button"
                    onClick={handleMarkSent}
                    className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20 whitespace-nowrap shrink-0"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Mark Bid Sent
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Empty or Generating State */}
        {!draft && (
          <div className="rounded-lg border border-slate-800 bg-[#111723] px-6 py-14 text-center">
            <h2 className="text-base font-semibold text-slate-100">
              Ready to craft a tailored bid for {activeLead.company}
            </h2>
            <p className="mx-auto mt-1.5 max-w-lg text-sm text-slate-400">
              DexScout will analyze fit against <span className="text-slate-200">{profile.agencyName}</span>&apos;s stack ({profile.techStack.slice(0, 4).join(', ')}), pull relevant case studies, and draft both a marketplace proposal and a direct cold email.
            </p>
            <button
              type="button"
              onClick={() => handleGenerate('standard')}
              disabled={isGenerating}
              className="mt-5 inline-flex items-center gap-2 rounded-md bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-500 disabled:opacity-50"
            >
              {isGenerating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {isGenerating ? 'Generating structured bid...' : 'Generate Bid / Pitch'}
            </button>
          </div>
        )}

        {/* Populated Draft Output */}
        {draft && (
          <div className="space-y-6">
            {/* Fit Analysis & Pricing Strip */}
            <div className="rounded-lg border border-slate-800 bg-[#111723] p-6">
              <div className="grid grid-cols-1 gap-6 border-b border-slate-800 pb-5 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-400">
                    Suggested Bid Amount
                  </label>
                  <input
                    type="text"
                    value={draft.suggestedBid}
                    onChange={(e) =>
                      handleDraftFieldChange('suggestedBid', e.target.value)
                    }
                    className="mt-1.5 w-full rounded-md border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono text-sm tabular-nums text-slate-100 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400">
                    Suggested Delivery Timeline
                  </label>
                  <input
                    type="text"
                    value={draft.suggestedTimeline}
                    onChange={(e) =>
                      handleDraftFieldChange('suggestedTimeline', e.target.value)
                    }
                    className="mt-1.5 w-full rounded-md border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-5">
                <h2 className="text-xs font-semibold text-slate-200">
                  Fit Analysis &amp; Risk Signals
                </h2>
                <ul className="mt-3 space-y-2.5">
                  {draft.fitAnalysis.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-300"
                    >
                      {item.type === 'flag' ? (
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                      ) : (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      )}
                      <div>
                        <span
                          className={`mr-1.5 text-xs font-semibold ${
                            item.type === 'flag'
                              ? 'text-amber-400'
                              : 'text-emerald-400'
                          }`}
                        >
                          {item.type === 'flag' ? 'Red flag:' : 'Match:'}
                        </span>
                        <span>{item.point}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Marketplace Proposal Editor */}
            <div className="rounded-lg border border-slate-800 bg-[#111723] p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-100">
                    Marketplace Proposal ({activeLead.platform})
                  </h2>
                  <p className="mt-0.5 font-mono text-xs tabular-nums text-slate-500">
                    {countWords(draft.marketplaceProposal)} words · Human-in-the-loop review before submitting
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(draft.marketplaceProposal, 'proposal')
                  }
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-[#0B0F17] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  {copiedField === 'proposal' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedField === 'proposal' ? 'Copied' : '1-Click Copy'}
                </button>
              </div>
              <textarea
                rows={11}
                value={draft.marketplaceProposal}
                onChange={(e) =>
                  handleDraftFieldChange('marketplaceProposal', e.target.value)
                }
                className="mt-4 w-full rounded-md border border-slate-800 bg-[#0B0F17] p-4 text-sm leading-relaxed text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>

            {/* Direct Cold Email Editor */}
            <div className="rounded-lg border border-slate-800 bg-[#111723] p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-100">
                    Direct Cold Email (Founder / CTO Outreach)
                  </h2>
                  <p className="mt-0.5 font-mono text-xs tabular-nums text-slate-500">
                    {countWords(draft.coldEmailBody)} words
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        `Subject: ${draft.coldEmailSubject}\n\n${draft.coldEmailBody}`,
                        'email'
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-[#0B0F17] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    {copiedField === 'email' ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedField === 'email' ? 'Copied' : 'Copy Email'}
                  </button>

                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Open in Mail Client
                  </a>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-400">
                    Recipient Email
                  </label>
                  <input
                    type="email"
                    value={recipientEmail}
                    onChange={(e) => {
                      setRecipientEmail(e.target.value);
                      onUpdateLead(activeLead.id, (prev) => ({
                        ...prev,
                        contactEmail: e.target.value,
                      }));
                    }}
                    placeholder="founder@company.com"
                    className="w-full rounded-md border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-400">
                    Subject Line
                  </label>
                  <input
                    type="text"
                    value={draft.coldEmailSubject}
                    onChange={(e) =>
                      handleDraftFieldChange('coldEmailSubject', e.target.value)
                    }
                    className="w-full rounded-md border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <textarea
                rows={8}
                value={draft.coldEmailBody}
                onChange={(e) =>
                  handleDraftFieldChange('coldEmailBody', e.target.value)
                }
                className="mt-4 w-full rounded-md border border-slate-800 bg-[#0B0F17] p-4 text-sm leading-relaxed text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
