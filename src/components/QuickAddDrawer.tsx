import React, { useEffect, useState } from 'react';
import { Loader2, Sparkles, X } from 'lucide-react';
import type { AgencyProfile, Lead, PlatformSource } from '../types';
import { PLATFORM_SOURCES } from '../data/seedData';
import { sanitizeUrl } from '../utils/helpers';

interface QuickAddDrawerProps {
  isOpen: boolean;
  defaultPlatform?: PlatformSource;
  profile: AgencyProfile;
  onClose: () => void;
  onAddLead: (lead: Lead, openInStudio?: boolean) => void;
  onToast: (message: string, variant?: 'success' | 'error' | 'info') => void;
}

export const QuickAddDrawer: React.FC<QuickAddDrawerProps> = ({
  isOpen,
  defaultPlatform = 'Upwork',
  profile,
  onClose,
  onAddLead,
  onToast,
}) => {
  const [platform, setPlatform] = useState<PlatformSource>(defaultPlatform);
  const [url, setUrl] = useState('');
  const [rawDescription, setRawDescription] = useState('');
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [budget, setBudget] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [techInput, setTechInput] = useState('');
  const [fitScore, setFitScore] = useState<number | null>(null);
  const [fitSummary, setFitSummary] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPlatform(defaultPlatform);
    }
  }, [isOpen, defaultPlatform]);

  if (!isOpen) return null;

  const resetForm = () => {
    setUrl('');
    setRawDescription('');
    setTitle('');
    setCompany('');
    setBudget('');
    setContactEmail('');
    setTechInput('');
    setFitScore(null);
    setFitSummary('');
  };

  const handleExtractWithAI = async () => {
    if (rawDescription.trim().length < 20) {
      onToast('Paste a job description (at least 20 characters) to extract fields.', 'error');
      return;
    }

    setIsExtracting(true);
    try {
      const response = await fetch('/api/ai/extract-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawText: rawDescription,
          platform,
          url,
          profile,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not extract lead details.');
      }

      setTitle(data.title || '');
      setCompany(data.company || '');
      setBudget(data.budget || '');
      if (data.contactEmail) setContactEmail(data.contactEmail);
      if (Array.isArray(data.techStack)) {
        setTechInput(data.techStack.join(', '));
      }
      setFitScore(typeof data.fitScore === 'number' ? data.fitScore : null);
      setFitSummary(data.fitSummary || '');
      onToast('Extracted lead fields and calculated AI fit score.', 'success');
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : 'Failed to analyze job description.',
        'error'
      );
    } finally {
      setIsExtracting(false);
    }
  };

  const handleSubmit = (openInStudio: boolean) => {
    const finalTitle =
      title.trim() ||
      rawDescription
        .trim()
        .split('\n')[0]
        ?.slice(0, 90)
        .trim();

    if (!finalTitle || !rawDescription.trim()) {
      onToast('Enter a project title and job description before saving.', 'error');
      return;
    }

    const parsedStack = techInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8);

    const newLead: Lead = {
      id: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: finalTitle,
      company: company.trim() || 'Direct Client',
      platform,
      url: sanitizeUrl(url),
      description: rawDescription.trim(),
      techStack: parsedStack.length > 0 ? parsedStack : ['Software Engineering'],
      budget: budget.trim() || 'Not disclosed',
      contactEmail: contactEmail.trim(),
      postedAt: new Date().toISOString(),
      status: 'New Lead',
      fitScore,
      fitSummary: fitSummary.trim() || undefined,
    };

    onAddLead(newLead, openInStudio);
    resetForm();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Quick-Add Software Lead"
    >
      <div className="flex h-full w-full max-w-xl flex-col border-l border-slate-800 bg-[#0F1522] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Quick-Add Project Lead
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Paste a brief from Upwork, Freelancermap, Malt, or an email thread.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-blue-500"
            aria-label="Close drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Source Platform
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as PlatformSource)}
                className="w-full rounded-md border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
              >
                {PLATFORM_SOURCES.map((src) => (
                  <option key={src} value={src}>
                    {src}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Job Post URL (optional)
              </label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.upwork.com/jobs/..."
                className="w-full rounded-md border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label className="text-xs font-medium text-slate-300">
                Raw Job Description
              </label>
              <button
                type="button"
                onClick={handleExtractWithAI}
                disabled={isExtracting || rawDescription.trim().length < 20}
                className="inline-flex items-center gap-1.5 rounded-md border border-blue-500/40 bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-300 transition-colors hover:bg-blue-500/20 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {isExtracting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                {isExtracting ? 'Analyzing brief...' : 'AI Extract & Score'}
              </button>
            </div>
            <textarea
              rows={6}
              value={rawDescription}
              onChange={(e) => setRawDescription(e.target.value)}
              placeholder="Paste the full client job post, required tech stack, timeline, and budget details here..."
              className="w-full rounded-md border border-slate-800 bg-[#0B0F17] px-3 py-2.5 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {fitScore !== null && (
            <div className="border-y border-slate-800 py-3">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-xs font-medium text-slate-400">
                  Estimated Agency Fit
                </span>
                <span className="font-mono text-sm font-semibold tabular-nums text-blue-400">
                  {fitScore}%
                </span>
              </div>
              {fitSummary && (
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {fitSummary}
                </p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Project Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. React + Python SaaS MVP for FinTech"
                className="w-full rounded-md border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Client / Company
              </label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Acme GmbH"
                className="w-full rounded-md border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Budget / Rate
              </label>
              <input
                type="text"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="e.g. $15,000 fixed or €95/hr"
                className="w-full rounded-md border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Contact Email (optional)
              </label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="cto@company.com"
                className="w-full rounded-md border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Tech Stack (comma-separated)
              </label>
              <input
                type="text"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                placeholder="React, Node.js, PostgreSQL"
                className="w-full rounded-md border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-800 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-slate-100 whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleSubmit(false)}
              className="rounded-md border border-slate-700 bg-slate-800/70 px-4 py-2 text-sm font-medium text-slate-100 transition-colors hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              Save to Feed
            </button>
            <button
              type="button"
              onClick={() => handleSubmit(true)}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
            >
              Save &amp; Draft Pitch
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
