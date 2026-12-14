import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Compass,
  FileEdit,
  Kanban,
  Menu,
  Plus,
  Radio,
  RefreshCw,
  X,
} from 'lucide-react';
import type {
  ActiveTab,
  AgencyProfile,
  Lead,
  LeadStatus,
  PlatformSource,
  ToastMessage,
} from './types';
import { DEFAULT_AGENCY_PROFILE, INITIAL_SAMPLE_LEADS } from './data/seedData';
import { loadFromStorage, saveToStorage } from './utils/helpers';
import { LeadFeedView } from './components/LeadFeedView';
import { ProposalStudioView } from './components/ProposalStudioView';
import { PipelineView } from './components/PipelineView';
import { PlatformDirectoryView } from './components/PlatformDirectoryView';
import { AgencyProfileView } from './components/AgencyProfileView';
import { QuickAddDrawer } from './components/QuickAddDrawer';

const STORAGE_KEYS = {
  PROFILE: 'dexscout_agency_profile_v1',
  LEADS: 'dexscout_leads_v1',
  LAST_SYNCED: 'dexscout_last_synced_v1',
};

const NAV_ITEMS: Array<{
  id: ActiveTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'leads', label: 'Live Lead Feed', icon: Radio },
  { id: 'studio', label: 'Proposal Studio', icon: FileEdit },
  { id: 'pipeline', label: 'Outreach Pipeline', icon: Kanban },
  { id: 'directory', label: 'Platform Directory', icon: Compass },
  { id: 'profile', label: 'Agency Profile', icon: Building2 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('leads');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [profile, setProfile] = useState<AgencyProfile>(() =>
    loadFromStorage<AgencyProfile>(STORAGE_KEYS.PROFILE, DEFAULT_AGENCY_PROFILE)
  );
  const [leads, setLeads] = useState<Lead[]>(() =>
    loadFromStorage<Lead[]>(STORAGE_KEYS.LEADS, INITIAL_SAMPLE_LEADS)
  );
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(() =>
    loadFromStorage<string | null>(STORAGE_KEYS.LAST_SYNCED, null)
  );

  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(
    () => leads[0]?.id ?? null
  );
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddPlatform, setQuickAddPlatform] =
    useState<PlatformSource>('Upwork');

  const [isFetchingLive, setIsFetchingLive] = useState(false);
  const [isScoringBatch, setIsScoringBatch] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.PROFILE, profile);
  }, [profile]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.LEADS, leads);
  }, [leads]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.LAST_SYNCED, lastSyncedAt);
  }, [lastSyncedAt]);

  const addToast = useCallback(
    (message: string, variant: 'success' | 'error' | 'info' = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const scoreLeadBatch = useCallback(
    async (targetLeads: Lead[], activeProfile: AgencyProfile) => {
      if (targetLeads.length === 0) return;
      setIsScoringBatch(true);
      try {
        const batch = targetLeads.slice(0, 20);
        const response = await fetch('/api/ai/score-leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            leads: batch,
            profile: activeProfile,
          }),
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Lead scoring failed.');
        }

        const scoreMap = new Map<
          string,
          { fitScore: number; fitSummary: string; techStack: string[] }
        >();
        for (const item of data.scores ?? []) {
          scoreMap.set(item.id, item);
        }

        setLeads((prev) =>
          prev.map((lead) => {
            const match = scoreMap.get(lead.id);
            if (!match) return lead;
            return {
              ...lead,
              fitScore: match.fitScore,
              fitSummary: match.fitSummary || lead.fitSummary,
              techStack:
                match.techStack.length > 0 ? match.techStack : lead.techStack,
            };
          })
        );

        addToast(
          `Scored ${scoreMap.size} lead${scoreMap.size === 1 ? '' : 's'} against ${activeProfile.agencyName}.`,
          'success'
        );
      } catch (err) {
        addToast(
          err instanceof Error ? err.message : 'Unable to score leads right now.',
          'error'
        );
      } finally {
        setIsScoringBatch(false);
      }
    },
    [addToast]
  );

  const handleFetchLiveLeads = async () => {
    setIsFetchingLive(true);
    try {
      const response = await fetch('/api/leads/live');
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not fetch live remote feeds.');
      }

      const incoming: Array<Omit<Lead, 'status' | 'fitScore'>> = Array.isArray(
        data.leads
      )
        ? data.leads
        : [];

      if (incoming.length === 0) {
        const warningText =
          Array.isArray(data.warnings) && data.warnings.length > 0
            ? data.warnings[0]
            : 'No new remote software posts returned by external feeds right now.';
        addToast(warningText, 'info');
        return;
      }

      const existingIds = new Set(leads.map((l) => l.id));
      const freshLeads: Lead[] = incoming
        .filter((item) => !existingIds.has(item.id))
        .map((item) => ({
          ...item,
          status: 'New Lead' as LeadStatus,
          fitScore: null,
        }));

      setLastSyncedAt(data.fetchedAt || new Date().toISOString());

      if (freshLeads.length === 0) {
        addToast('Feed is already up to date with RemoteOK and Hacker News.', 'info');
        return;
      }

      setLeads((prev) => [...freshLeads, ...prev]);
      addToast(
        `Imported ${freshLeads.length} live remote engineering lead${freshLeads.length === 1 ? '' : 's'}. Scoring with AI...`,
        'info'
      );

      // Automatically run AI scoring on the newly fetched leads
      await scoreLeadBatch(freshLeads, profile);
    } catch (err) {
      addToast(
        err instanceof Error ? err.message : 'Failed to fetch live leads.',
        'error'
      );
    } finally {
      setIsFetchingLive(false);
    }
  };

  const handleScoreUnscored = () => {
    const unscored = leads.filter(
      (l) => l.fitScore === null && l.status !== 'Archived'
    );
    if (unscored.length === 0) {
      addToast('All active leads are already scored.', 'info');
      return;
    }
    void scoreLeadBatch(unscored, profile);
  };

  const handleRescoreAll = (profileToUse: AgencyProfile) => {
    const activeLeads = leads.filter((l) => l.status !== 'Archived');
    if (activeLeads.length === 0) {
      addToast('No active leads to score.', 'info');
      return;
    }
    void scoreLeadBatch(activeLeads, profileToUse);
  };

  const handleOpenQuickAdd = (platform?: PlatformSource) => {
    setQuickAddPlatform(platform ?? 'Upwork');
    setQuickAddOpen(true);
  };

  const handleAddLead = (lead: Lead, openInStudio?: boolean) => {
    setLeads((prev) => [lead, ...prev]);
    addToast(`Added "${lead.title}" to Live Lead Feed.`, 'success');
    if (openInStudio) {
      setSelectedLeadId(lead.id);
      setActiveTab('studio');
    }
  };

  const handleOpenInStudio = (leadId: string) => {
    setSelectedLeadId(leadId);
    setActiveTab('studio');
  };

  const handleUpdateLead = (leadId: string, updater: (prev: Lead) => Lead) => {
    setLeads((prev) =>
      prev.map((lead) => (lead.id === leadId ? updater(lead) : lead))
    );
  };

  const handleUpdateStatus = (leadId: string, status: LeadStatus) => {
    handleUpdateLead(leadId, (prev) => ({ ...prev, status }));
  };

  const handleDeleteLead = (leadId: string) => {
    setLeads((prev) => prev.filter((l) => l.id !== leadId));
    if (selectedLeadId === leadId) {
      setSelectedLeadId(null);
    }
    addToast('Lead removed from workspace.', 'info');
  };

  const activeNavMeta = useMemo(
    () => NAV_ITEMS.find((item) => item.id === activeTab) ?? NAV_ITEMS[0],
    [activeTab]
  );

  const navCounts = useMemo(
    () => ({
      leads: leads.filter((l) => l.status !== 'Archived').length,
      studio: leads.filter((l) => Boolean(l.draft)).length,
      pipeline: leads.filter(
        (l) =>
          l.status === 'Bid / Email Sent' ||
          l.status === 'Interviewing' ||
          l.status === 'Won'
      ).length,
    }),
    [leads]
  );

  return (
    <div className="flex min-h-screen bg-[#0B0F17] text-slate-100">
      {/* Desktop Left Sidebar */}
      <aside className="hidden w-[248px] shrink-0 flex-col border-r border-slate-800/90 bg-[#0D121C] lg:flex">
        <div className="flex h-[60px] items-center border-b border-slate-800/90 px-5">
          <button
            type="button"
            onClick={() => setActiveTab('leads')}
            className="font-display text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0"
          >
            DexScout
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const count =
              item.id === 'leads'
                ? navCounts.leads
                : item.id === 'studio'
                  ? navCounts.studio
                  : item.id === 'pipeline'
                    ? navCounts.pipeline
                    : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-slate-800/80 text-slate-100'
                    : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-blue-400' : 'text-slate-500'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {count !== null && (
                  <span className="font-mono text-xs tabular-nums text-slate-500">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-800/90 px-4 py-4">
          <div className="truncate text-xs font-medium text-slate-200">
            {profile.agencyName}
          </div>
          <div className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-500">
            ${profile.hourlyRateMin}–${profile.hourlyRateMax}/hr · Min $
            {profile.minProjectBudget.toLocaleString()}
          </div>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col border-r border-slate-800 bg-[#0D121C]">
            <div className="flex h-[60px] items-center justify-between border-b border-slate-800 px-5">
              <span className="font-display text-lg font-bold tracking-tight text-slate-100">
                DexScout
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                aria-label="Close navigation"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 px-3 py-4">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-slate-800/80 text-slate-100'
                        : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-blue-400' : 'text-slate-500'
                      }`}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar (Contextual Breadcrumb + 1-2 Actions) */}
        <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between gap-4 border-b border-slate-800/90 bg-[#0B0F17]/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-md p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="hidden text-slate-500 sm:inline">DexScout</span>
              <span className="hidden text-slate-700 sm:inline">/</span>
              <span className="truncate font-medium text-slate-100">
                {activeNavMeta.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleFetchLiveLeads}
              disabled={isFetchingLive}
              className="hidden items-center gap-1.5 rounded-md border border-slate-800 bg-[#111723] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-slate-100 disabled:opacity-50 sm:inline-flex whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isFetchingLive ? 'animate-spin' : ''}`}
              />
              Sync Feeds
            </button>
            <button
              type="button"
              onClick={() => handleOpenQuickAdd()}
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              Quick-Add Lead
            </button>
          </div>
        </header>

        {/* Main Scroll Viewport */}
        <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {activeTab === 'leads' && (
            <LeadFeedView
              leads={leads}
              isFetchingLive={isFetchingLive}
              isScoringBatch={isScoringBatch}
              lastSyncedAt={lastSyncedAt}
              onFetchLiveLeads={handleFetchLiveLeads}
              onScoreUnscoredLeads={handleScoreUnscored}
              onOpenQuickAdd={handleOpenQuickAdd}
              onOpenInStudio={handleOpenInStudio}
              onUpdateStatus={handleUpdateStatus}
              onDeleteLead={handleDeleteLead}
            />
          )}

          {activeTab === 'studio' && (
            <ProposalStudioView
              leads={leads}
              selectedLeadId={selectedLeadId}
              profile={profile}
              onSelectLead={setSelectedLeadId}
              onUpdateLead={handleUpdateLead}
              onToast={addToast}
            />
          )}

          {activeTab === 'pipeline' && (
            <PipelineView
              leads={leads}
              onUpdateStatus={handleUpdateStatus}
              onOpenInStudio={handleOpenInStudio}
            />
          )}

          {activeTab === 'directory' && (
            <PlatformDirectoryView onQuickAddFromPlatform={handleOpenQuickAdd} />
          )}

          {activeTab === 'profile' && (
            <AgencyProfileView
              profile={profile}
              isScoringAll={isScoringBatch}
              onSaveProfile={setProfile}
              onRescoreAllLeads={handleRescoreAll}
              onToast={addToast}
            />
          )}
        </main>
      </div>

      {/* Quick-Add Slide-Over Drawer */}
      <QuickAddDrawer
        isOpen={quickAddOpen}
        defaultPlatform={quickAddPlatform}
        profile={profile}
        onClose={() => setQuickAddOpen(false)}
        onAddLead={handleAddLead}
        onToast={addToast}
      />

      {/* Toast Notifications */}
      <div
        className="pointer-events-none fixed right-5 bottom-5 z-50 flex flex-col gap-2"
        aria-live="polite"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 rounded-md border px-4 py-2.5 text-xs font-medium shadow-lg ${
              toast.variant === 'error'
                ? 'border-rose-500/40 bg-[#1B1115] text-rose-200'
                : toast.variant === 'success'
                  ? 'border-emerald-500/40 bg-[#101C18] text-emerald-200'
                  : 'border-slate-700 bg-[#141B29] text-slate-200'
            }`}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() =>
                setToasts((prev) => prev.filter((t) => t.id !== toast.id))
              }
              className="text-slate-400 hover:text-slate-100"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
