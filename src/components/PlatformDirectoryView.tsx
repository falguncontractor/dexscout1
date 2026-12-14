import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Plus, Search } from 'lucide-react';
import type { DirectoryCategory, PlatformSource } from '../types';
import { OPEN_SOURCE_TOOLS, PLATFORM_DIRECTORY } from '../data/seedData';
import { sanitizeUrl } from '../utils/helpers';

interface PlatformDirectoryViewProps {
  onQuickAddFromPlatform: (platform: PlatformSource) => void;
}

type DirectoryFilter = 'ALL' | DirectoryCategory | 'Open-Source Tools';

const DIRECTORY_FILTERS: Array<{ label: string; value: DirectoryFilter }> = [
  { label: 'All Platforms (19)', value: 'ALL' },
  { label: 'Open Bidding', value: 'Open Bidding Marketplaces' },
  { label: 'Vetted Networks', value: 'Vetted Talent Networks' },
  { label: 'European B2B', value: 'European & Regional Portals' },
  { label: 'Direct Startup', value: 'Direct Startup Boards' },
  { label: 'Open-Source Tools (8)', value: 'Open-Source Tools' },
];

export const PlatformDirectoryView: React.FC<PlatformDirectoryViewProps> = ({
  onQuickAddFromPlatform,
}) => {
  const [filter, setFilter] = useState<DirectoryFilter>('ALL');
  const [search, setSearch] = useState('');

  const filteredPlatforms = useMemo(() => {
    if (filter === 'Open-Source Tools') return [];
    const q = search.trim().toLowerCase();
    return PLATFORM_DIRECTORY.filter((entry) => {
      if (filter !== 'ALL' && entry.category !== filter) return false;
      if (!q) return true;
      return (
        entry.name.toLowerCase().includes(q) ||
        entry.focus.toLowerCase().includes(q) ||
        entry.details.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q)
      );
    });
  }, [filter, search]);

  const filteredTools = useMemo(() => {
    if (filter !== 'ALL' && filter !== 'Open-Source Tools') return [];
    const q = search.trim().toLowerCase();
    return OPEN_SOURCE_TOOLS.filter((tool) => {
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.repo.toLowerCase().includes(q) ||
        tool.summary.toLowerCase().includes(q) ||
        tool.stack.toLowerCase().includes(q)
      );
    });
  }, [filter, search]);

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-100">
          Platform &amp; Tooling Directory
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Curated remote software contract portals, vetted talent networks, European B2B boards, and human-in-the-loop open-source tools.
        </p>
      </div>

      {/* 3-Step Quick Action Plan Strip */}
      <div className="grid grid-cols-1 divide-y divide-slate-800 rounded-lg border border-slate-800 bg-[#111723] md:grid-cols-3 md:divide-x md:divide-y-0">
        <div className="p-5">
          <h2 className="text-xs font-semibold text-slate-200">
            01. Immediate Bidding
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            Establish an agency profile on <span className="text-slate-200">Upwork</span> for global volume and <span className="text-slate-200">Malt</span> / <span className="text-slate-200">Freelancermap</span> for higher-rate European B2B retainers.
          </p>
        </div>
        <div className="p-5">
          <h2 className="text-xs font-semibold text-slate-200">
            02. Long-Term Pipeline
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            Apply to 1–2 vetted networks (<span className="text-slate-200">Arc.dev</span>, <span className="text-slate-200">Lemon.io</span>, or <span className="text-slate-200">Toptal</span>) to access multi-month contracts without price wars.
          </p>
        </div>
        <div className="p-5">
          <h2 className="text-xs font-semibold text-slate-200">
            03. Zero-Commission Outreach
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            Monitor <span className="text-slate-200">Wellfound</span>, <span className="text-slate-200">Remote OK</span>, and the monthly <span className="text-slate-200">Hacker News</span> hiring thread to pitch CTOs directly.
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-md border border-slate-800 bg-[#111723] p-1">
          {DIRECTORY_FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              className={`rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                filter === item.value
                  ? 'bg-slate-800 text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative min-w-[220px] sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter platforms or tools..."
            className="w-full rounded-md border border-slate-800 bg-[#111723] py-1.5 pr-3 pl-8 text-xs text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Platforms Table */}
      {filteredPlatforms.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-slate-800 bg-[#111723]">
          <div className="border-b border-slate-800 bg-[#0E1420] px-5 py-3">
            <h2 className="text-xs font-semibold text-slate-200">
              Remote Software Project &amp; Bidding Platforms ({filteredPlatforms.length})
            </h2>
          </div>
          <div className="divide-y divide-slate-800/70">
            {filteredPlatforms.map((entry) => {
              const safeUrl = sanitizeUrl(entry.url);
              return (
                <div
                  key={entry.name}
                  className="grid grid-cols-1 items-start gap-4 px-5 py-4 transition-colors hover:bg-slate-800/20 lg:grid-cols-[220px_minmax(0,1fr)_180px]"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-100">
                      {entry.name}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {entry.category}
                    </div>
                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 font-mono text-xs text-blue-400 hover:text-blue-300"
                      >
                        {entry.domain}
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                    )}
                  </div>

                  <div className="space-y-1">
                    <p className="text-sm font-medium text-slate-200">
                      {entry.focus}
                    </p>
                    <p className="text-xs leading-relaxed text-slate-400">
                      {entry.details}
                    </p>
                  </div>

                  <div className="flex items-center lg:justify-end">
                    <button
                      type="button"
                      onClick={() => onQuickAddFromPlatform(entry.sourceMapping)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-[#0B0F17] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800 whitespace-nowrap shrink-0"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Paste Brief
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Open-Source Bidding & Outreach Reference */}
      {filteredTools.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-slate-800 bg-[#111723]">
          <div className="border-b border-slate-800 bg-[#0E1420] px-5 py-3">
            <h2 className="text-xs font-semibold text-slate-200">
              Open-Source Bidding &amp; Cold Outreach Ecosystem ({filteredTools.length})
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Compliance guidance: Marketplaces like Upwork and Freelancer.com prohibit unattended browser bots. Always keep a human-in-the-loop approval step before submission.
            </p>
          </div>
          <div className="divide-y divide-slate-800/70">
            {filteredTools.map((tool) => {
              const safeUrl = sanitizeUrl(tool.url);
              return (
                <div
                  key={tool.repo}
                  className="grid grid-cols-1 items-start gap-3 px-5 py-4 transition-colors hover:bg-slate-800/20 lg:grid-cols-[260px_minmax(0,1fr)]"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-100">
                      {tool.name}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {tool.stack} · {tool.group}
                    </div>
                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 font-mono text-xs text-blue-400 hover:text-blue-300"
                      >
                        {tool.repo}
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-300">
                    {tool.summary}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
