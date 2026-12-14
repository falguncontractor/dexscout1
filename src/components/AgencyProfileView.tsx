import React, { useState } from 'react';
import { Loader2, Plus, RotateCcw, Save, Sparkles, X } from 'lucide-react';
import type { AgencyProfile, ToneOfVoice } from '../types';
import { DEFAULT_AGENCY_PROFILE } from '../data/seedData';

interface AgencyProfileViewProps {
  profile: AgencyProfile;
  isScoringAll: boolean;
  onSaveProfile: (next: AgencyProfile) => void;
  onRescoreAllLeads: (profileToUse: AgencyProfile) => void;
  onToast: (message: string, variant?: 'success' | 'error' | 'info') => void;
}

const TONE_OPTIONS: ToneOfVoice[] = [
  'Consultative',
  'Direct / Technical',
  'Startup-Friendly',
];

export const AgencyProfileView: React.FC<AgencyProfileViewProps> = ({
  profile,
  isScoringAll,
  onSaveProfile,
  onRescoreAllLeads,
  onToast,
}) => {
  const [draft, setDraft] = useState<AgencyProfile>(profile);
  const [newSkill, setNewSkill] = useState('');

  const handleAddSkill = () => {
    const clean = newSkill.trim();
    if (!clean) return;
    if (
      draft.techStack.some(
        (existing) => existing.toLowerCase() === clean.toLowerCase()
      )
    ) {
      setNewSkill('');
      return;
    }
    setDraft((prev) => ({
      ...prev,
      techStack: [...prev.techStack, clean],
    }));
    setNewSkill('');
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setDraft((prev) => ({
      ...prev,
      techStack: prev.techStack.filter((s) => s !== skillToRemove),
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.agencyName.trim()) {
      onToast('Agency Name cannot be empty.', 'error');
      return;
    }
    onSaveProfile(draft);
    onToast('Agency profile saved to local storage.', 'success');
  };

  const handleReset = () => {
    setDraft(DEFAULT_AGENCY_PROFILE);
    onSaveProfile(DEFAULT_AGENCY_PROFILE);
    onToast('Agency profile restored to default template.', 'info');
  };

  const handleSaveAndRescore = () => {
    onSaveProfile(draft);
    onRescoreAllLeads(draft);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-100">
            Agency Profile &amp; Knowledge Base
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Stored locally in your browser and referenced dynamically by Gemini during lead scoring, proposal writing, and bid estimation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-[#111723] px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={handleSaveAndRescore}
            disabled={isScoringAll}
            className="inline-flex items-center gap-1.5 rounded-md border border-blue-500/40 bg-blue-500/10 px-3.5 py-2 text-xs font-medium text-blue-300 transition-colors hover:bg-blue-500/20 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {isScoringAll ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {isScoringAll ? 'Re-scoring leads...' : 'Save & Re-score Feed'}
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            <Save className="h-3.5 w-3.5" />
            Save Profile
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Core Identity & Rates */}
        <div className="space-y-5 rounded-lg border border-slate-800 bg-[#111723] p-6 lg:col-span-6">
          <h2 className="text-sm font-semibold text-slate-100">
            Agency Identity &amp; Commercial Floor
          </h2>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Agency Name
            </label>
            <input
              type="text"
              value={draft.agencyName}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, agencyName: e.target.value }))
              }
              className="w-full rounded-md border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Website URL
              </label>
              <input
                type="url"
                value={draft.websiteUrl}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, websiteUrl: e.target.value }))
                }
                placeholder="https://youragency.dev"
                className="w-full rounded-md border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Reply-To Email
              </label>
              <input
                type="email"
                value={draft.contactEmail}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    contactEmail: e.target.value,
                  }))
                }
                placeholder="hello@youragency.dev"
                className="w-full rounded-md border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Min Hourly Rate ($)
              </label>
              <input
                type="number"
                min={10}
                max={1000}
                value={draft.hourlyRateMin}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    hourlyRateMin: Number(e.target.value) || 0,
                  }))
                }
                className="w-full rounded-md border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono text-sm tabular-nums text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Max Hourly Rate ($)
              </label>
              <input
                type="number"
                min={10}
                max={1500}
                value={draft.hourlyRateMax}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    hourlyRateMax: Number(e.target.value) || 0,
                  }))
                }
                className="w-full rounded-md border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono text-sm tabular-nums text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Min Project Budget ($)
              </label>
              <input
                type="number"
                min={500}
                step={500}
                value={draft.minProjectBudget}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    minProjectBudget: Number(e.target.value) || 0,
                  }))
                }
                className="w-full rounded-md border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono text-sm tabular-nums text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-slate-300">
              Proposal &amp; Cold Email Tone of Voice
            </label>
            <div className="grid grid-cols-3 gap-1.5 rounded-md border border-slate-800 bg-[#0B0F17] p-1">
              {TONE_OPTIONS.map((tone) => (
                <button
                  key={tone}
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({ ...prev, toneOfVoice: tone }))
                  }
                  className={`rounded px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    draft.toneOfVoice === tone
                      ? 'bg-slate-800 text-slate-100'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tone}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Core Tech Stack */}
        <div className="space-y-5 rounded-lg border border-slate-800 bg-[#111723] p-6 lg:col-span-6">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Core Tech Stack
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Technologies your engineers deliver reliably. Used to weight lead fit scores.
            </p>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSkill();
                }
              }}
              placeholder="Add technology (e.g. FastAPI, Go, Flutter, Kubernetes)..."
              className="flex-1 rounded-md border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddSkill}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-100 transition-colors hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>

          <div className="divide-y divide-slate-800/70 rounded-md border border-slate-800 bg-[#0B0F17]">
            {draft.techStack.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-slate-500">
                No technologies listed yet. Add your primary languages and frameworks above.
              </div>
            ) : (
              <div className="grid grid-cols-2 divide-y divide-slate-800/60 sm:grid-cols-3">
                {draft.techStack.map((skill) => (
                  <div
                    key={skill}
                    className="flex items-center justify-between gap-2 px-3 py-2 text-xs text-slate-200"
                  >
                    <span className="truncate">{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      aria-label={`Remove ${skill}`}
                      className="rounded p-0.5 text-slate-500 transition-colors hover:text-rose-400"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Past Case Studies */}
        <div className="rounded-lg border border-slate-800 bg-[#111723] p-6 lg:col-span-12">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Past Case Studies &amp; Proof Points
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Include concrete outcomes, stack details, and delivery timelines. Proposal Studio automatically cites the closest match in every bid.
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              {draft.caseStudies.length} chars
            </span>
          </div>
          <textarea
            rows={8}
            value={draft.caseStudies}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, caseStudies: e.target.value }))
            }
            placeholder="List 2–5 past projects with stack, timeline, and measurable client outcome..."
            className="mt-4 w-full rounded-md border border-slate-800 bg-[#0B0F17] p-4 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>
    </form>
  );
};
