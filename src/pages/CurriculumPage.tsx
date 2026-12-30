import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Code2,
  Compass,
  Copy,
  Crosshair,
  FileText,
  Filter,
  Layers,
  Network,
  Search,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Target,
  Terminal,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { CURRICULUM_PHASES, MENTORS, type CurriculumPhase } from '../data/siteData';

type TrackFilter = 'all' | CurriculumPhase['focusArea'];
type OsFilter = 'all' | 'Linux' | 'Windows' | 'Windows AD' | 'Hybrid';

interface TrackOption {
  id: TrackFilter;
  label: string;
  shortLabel: string;
  code: string;
}

interface LabPrepTarget {
  id: string;
  name: string;
  platform: 'PG Practice' | 'Hack The Box' | 'OffSec Lab';
  targetOs: Exclude<OsFilter, 'all'>;
  track: CurriculumPhase['focusArea'];
  primarySkill: string;
  mentorFocus: string;
  mentorLead: 'Devon Park' | 'Tomas Herrera' | 'Both Mentors';
  targetClearTime: string;
  moduleCode: string;
}

const TRACK_OPTIONS: TrackOption[] = [
  { id: 'all', label: 'All Tracks', shortLabel: 'All', code: '00' },
  { id: 'recon', label: 'Recon', shortLabel: 'Recon', code: '01' },
  { id: 'foothold', label: 'Web Footholds', shortLabel: 'Footholds', code: '02' },
  { id: 'privesc', label: 'PrivEsc', shortLabel: 'PrivEsc', code: '03' },
  { id: 'ad', label: 'Active Directory', shortLabel: 'AD Chain', code: '04' },
  { id: 'exam', label: 'Exam & Report', shortLabel: 'Exam QA', code: '05' },
];

const VALID_TRACKS = new Set<TrackFilter>(['all', 'recon', 'foothold', 'privesc', 'ad', 'exam']);

const LAB_BOX_MATRIX: LabPrepTarget[] = [
  {
    id: 'lab-exfiltrated',
    name: 'Exfiltrated',
    platform: 'PG Practice',
    targetOs: 'Linux',
    track: 'foothold',
    primarySkill: 'CMS RCE script repair & cron exiftool abuse',
    mentorFocus: 'Patching Python 2/3 payloads & pspy64 verification',
    mentorLead: 'Tomas Herrera',
    targetClearTime: '00h 55m',
    moduleCode: 'MOD-02',
  },
  {
    id: 'lab-internal',
    name: 'Internal',
    platform: 'PG Practice',
    targetOs: 'Windows',
    track: 'privesc',
    primarySkill: 'Legacy service binary exploit & local admin path',
    mentorFocus: 'Manual service ACL triage before automated scripts',
    mentorLead: 'Devon Park',
    targetClearTime: '01h 15m',
    moduleCode: 'MOD-03',
  },
  {
    id: 'lab-hutch',
    name: 'Hutch',
    platform: 'PG Practice',
    targetOs: 'Windows AD',
    track: 'ad',
    primarySkill: 'Anonymous LDAP enum, LAPS read & WebDAV shell',
    mentorFocus: 'BloodHound shortest-path hygiene without rabbit holes',
    mentorLead: 'Devon Park',
    targetClearTime: '01h 25m',
    moduleCode: 'MOD-04',
  },
  {
    id: 'lab-forest',
    name: 'Forest',
    platform: 'Hack The Box',
    targetOs: 'Windows AD',
    track: 'ad',
    primarySkill: 'AS-REP Roasting & Exchange WriteDacl DCSync',
    mentorFocus: 'Zero-noise Impacket + NetExec credential chaining',
    mentorLead: 'Devon Park',
    targetClearTime: '01h 30m',
    moduleCode: 'MOD-04',
  },
  {
    id: 'lab-medtech',
    name: 'Medtech',
    platform: 'OffSec Lab',
    targetOs: 'Hybrid',
    track: 'ad',
    primarySkill: 'Dual-homed pivot, credential reuse & AD lateral chain',
    mentorFocus: 'Rebuilding Ligolo-ng double tunnels in under 90s',
    mentorLead: 'Both Mentors',
    targetClearTime: '03h 15m',
    moduleCode: 'MOD-04',
  },
  {
    id: 'lab-relia',
    name: 'Relia',
    platform: 'OffSec Lab',
    targetOs: 'Windows AD',
    track: 'exam',
    primarySkill: 'Full multi-host AD path & timed proof documentation',
    mentorFocus: 'Exam clock pacing, reset triggers & single-frame proofs',
    mentorLead: 'Both Mentors',
    targetClearTime: '03h 45m',
    moduleCode: 'MOD-05',
  },
];

const OS_FILTER_OPTIONS: OsFilter[] = ['all', 'Linux', 'Windows', 'Windows AD', 'Hybrid'];

function getTrackLabel(focusArea: CurriculumPhase['focusArea']): string {
  switch (focusArea) {
    case 'recon':
      return 'Recon';
    case 'foothold':
      return 'Web Footholds';
    case 'privesc':
      return 'PrivEsc';
    case 'ad':
      return 'Active Directory';
    case 'exam':
      return 'Exam & Report';
  }
}

function getTrackBadgeClass(focusArea: CurriculumPhase['focusArea']): string {
  switch (focusArea) {
    case 'ad':
      return 'badge badge-sm badge-soft font-mono';
    case 'exam':
      return 'badge badge-sm badge-soft font-mono';
    case 'privesc':
      return 'badge badge-sm badge-ghost font-mono';
    case 'foothold':
      return 'badge badge-sm badge-ghost font-mono';
    case 'recon':
      return 'badge badge-sm badge-ghost font-mono';
  }
}

function getTrackIcon(focusArea: CurriculumPhase['focusArea']) {
  switch (focusArea) {
    case 'recon':
      return Compass;
    case 'foothold':
      return Code2;
    case 'privesc':
      return Wrench;
    case 'ad':
      return Network;
    case 'exam':
      return FileText;
  }
}

function getMentorMeta(mentorLead: CurriculumPhase['mentorLead']) {
  if (mentorLead === 'Both Mentors') {
    return {
      handles: 'dpark@bench + therrera@bench',
      workstation: 'DUAL-BENCH // AD + WEB/PE',
    };
  }
  const found = MENTORS.find((m) => m.name === mentorLead);
  if (!found) {
    return {
      handles: 'bench@shell',
      workstation: 'KALI-VM // BENCH',
    };
  }
  return {
    handles: found.handle,
    workstation: found.workstationTag,
  };
}

export function CurriculumPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [osFilter, setOsFilter] = useState<OsFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    'phase-01': true,
    'phase-04': true,
  });

  const rawTrack = searchParams.get('track') as TrackFilter | null;
  const activeTrack: TrackFilter =
    rawTrack && VALID_TRACKS.has(rawTrack) ? rawTrack : 'all';

  const handleSelectTrack = (track: TrackFilter) => {
    const next = new URLSearchParams(searchParams);
    if (track === 'all') {
      next.delete('track');
    } else {
      next.set('track', track);
    }
    setSearchParams(next, { replace: true });
    if (track !== 'all') {
      const targetPhase = CURRICULUM_PHASES.find((p) => p.focusArea === track);
      if (targetPhase) {
        setExpandedIds((prev) => ({ ...prev, [targetPhase.id]: true }));
      }
    }
  };

  const handleResetFilters = () => {
    setQuery('');
    const next = new URLSearchParams(searchParams);
    next.delete('track');
    setSearchParams(next, { replace: true });
  };

  const filteredPhases = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return CURRICULUM_PHASES.filter((phase) => {
      const matchesTrack = activeTrack === 'all' || phase.focusArea === activeTrack;
      if (!matchesTrack) return false;
      if (!normalized) return true;

      const searchable = [
        phase.code,
        phase.title,
        phase.mentorLead,
        phase.examWeight,
        phase.summary,
        getTrackLabel(phase.focusArea),
        ...phase.deliverables,
        ...phase.practiceTargets,
        ...phase.commandSample,
      ]
        .join(' ')
        .toLowerCase();

      return searchable.includes(normalized);
    });
  }, [activeTrack, query]);

  const filteredLabs = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return LAB_BOX_MATRIX.filter((lab) => {
      const matchesOs = osFilter === 'all' || lab.targetOs === osFilter;
      const matchesTrack = activeTrack === 'all' || lab.track === activeTrack;
      if (!matchesOs || !matchesTrack) return false;
      if (!normalized) return true;
      const blob = [
        lab.name,
        lab.platform,
        lab.targetOs,
        lab.primarySkill,
        lab.mentorFocus,
        lab.mentorLead,
        lab.moduleCode,
      ]
        .join(' ')
        .toLowerCase();
      return blob.includes(normalized);
    });
  }, [activeTrack, osFilter, query]);

  const allVisibleExpanded =
    filteredPhases.length > 0 && filteredPhases.every((phase) => Boolean(expandedIds[phase.id]));

  const toggleModule = (id: string) => {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleToggleAllVisible = () => {
    const nextValue = !allVisibleExpanded;
    setExpandedIds((prev) => {
      const updated = { ...prev };
      for (const phase of filteredPhases) {
        updated[phase.id] = nextValue;
      }
      return updated;
    });
  };

  const handleCopyCommands = async (phase: CurriculumPhase) => {
    const text = phase.commandSample.join('\n');
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      }
    } catch {
      // Fallback still confirms copy intent in restricted environments
    }
    setCopiedId(phase.id);
    window.setTimeout(() => {
      setCopiedId((current) => (current === phase.id ? null : current));
    }, 2000);
  };

  const activeTrackOption =
    TRACK_OPTIONS.find((item) => item.id === activeTrack) ?? TRACK_OPTIONS[0];
  const hasActiveCriteria = activeTrack !== 'all' || query.trim().length > 0;

  return (
    <div className="bg-base-100 text-base-content">
      {/* Breadcrumb & Workstation Console Path Bar */}
      <div className="border-b border-base-300 bg-base-200/70">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <div className="breadcrumbs py-0 font-mono text-xs text-base-content/75">
            <ul>
              <li>
                <Link to="/" className="link link-hover">
                  Bench Overview
                </Link>
              </li>
              <li>
                <span className="inline-flex items-center gap-1.5 text-base-content">
                  <BookOpen className="size-3.5 text-base-content/80" aria-hidden="true" />
                  <span>Curriculum &amp; Lab Matrix</span>
                </span>
              </li>
            </ul>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs text-base-content/75">
            <span className="status status-success status-sm" aria-hidden="true" />
            <span className="tabular-nums">SYLLABUS REV 2026.2 · 5 PHASES</span>
          </div>
        </div>
      </div>

      {/* Syllabus Console Header */}
      <section className="relative overflow-hidden border-b border-base-300 bg-base-100">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 text-base-content/10 bg-[radial-gradient(currentColor_1px,transparent_1px)] bg-[length:16px_16px]"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="min-w-0 space-y-4 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-display text-3xl leading-tight tracking-tight text-base-content sm:text-4xl lg:text-5xl">
                  OSCP Drill Syllabus
                </h1>
                <span className="badge badge-sm badge-soft font-mono tabular-nums">
                  28+ HRS LIVE PAIRING
                </span>
              </div>

              <p className="max-w-2xl font-sans text-base leading-relaxed text-base-content/80 sm:text-lg">
                Five structured execution phases built from Devon and Tomas&apos;s actual exam
                notes. Every session runs live over screen share inside your Kali VM—no recorded
                slide decks, no writeup spoilers, and strict 35-minute rabbit-hole cutoffs.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link to="/book" className="btn btn-sm sm:btn-md btn-primary font-mono">
                  <Calendar className="size-4" aria-hidden="true" />
                  <span>Book 20-Min Diagnostic</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <a href="#lab-prep-matrix" className="btn btn-sm sm:btn-md btn-outline font-mono">
                  <Server className="size-4" aria-hidden="true" />
                  <span>Jump to Lab Box Matrix</span>
                </a>
              </div>
            </div>

            {/* Right-side Console Summary Box */}
            <div className="min-w-0 lg:col-span-4">
              <div className="border border-base-300 bg-base-200 p-4 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-base-300 pb-2.5 text-base-content/75">
                  <span className="inline-flex items-center gap-2">
                    <Terminal className="size-3.5 text-base-content" aria-hidden="true" />
                    <span>EXECUTION TARGET</span>
                  </span>
                  <span className="tabular-nums text-base-content/80">PEN-200 ALIGNED</span>
                </div>
                <dl className="mt-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-base-content/70">Structured Drills</dt>
                    <dd className="font-semibold text-base-content tabular-nums">
                      28+ hrs structured drills
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-base-content/70">AD Chain Weight</dt>
                    <dd className="font-semibold text-base-content tabular-nums">40 / 100 Exam Pts</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-base-content/70">Format</dt>
                    <dd className="font-semibold text-base-content">1-on-1 Live Kali Screen Share</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-base-content/70">Passing Target</dt>
                    <dd className="font-semibold text-success tabular-nums">70+ Pts + Clean PDF</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>

          {/* 3-Cell Telemetry Strip using daisyUI stats (not nested inside a card) */}
          <div className="mt-8 border border-base-300 bg-base-200">
            <div className="stats stats-vertical w-full bg-base-200 md:stats-horizontal">
              <div className="stat px-5 py-4">
                <div className="stat-figure text-base-content/75">
                  <Clock className="size-5" aria-hidden="true" />
                </div>
                <div className="stat-title font-mono text-xs uppercase text-base-content/70">
                  Live Bench Time
                </div>
                <div className="stat-value font-display text-2xl text-base-content tabular-nums">
                  28+ HRS
                </div>
                <div className="stat-desc font-mono text-xs text-base-content/70">
                  Weeks 1–8 structured pairing + mock debrief
                </div>
              </div>

              <div className="stat px-5 py-4">
                <div className="stat-figure text-base-content/75">
                  <Target className="size-5" aria-hidden="true" />
                </div>
                <div className="stat-title font-mono text-xs uppercase text-base-content/70">
                  Curated Practice Pool
                </div>
                <div className="stat-value font-display text-2xl text-base-content tabular-nums">
                  15+ LABS
                </div>
                <div className="stat-desc font-mono text-xs text-base-content/70">
                  PG Practice, HTB &amp; OffSec Challenge Labs
                </div>
              </div>

              <div className="stat px-5 py-4">
                <div className="stat-figure text-base-content/75">
                  <ShieldCheck className="size-5" aria-hidden="true" />
                </div>
                <div className="stat-title font-mono text-xs uppercase text-base-content/70">
                  Mentor Leads
                </div>
                <div className="stat-value font-display text-2xl text-base-content tabular-nums">
                  2 OSCPs
                </div>
                <div className="stat-desc font-mono text-xs text-base-content/70">
                  Devon Park (AD/Win) &amp; Tomas Herrera (Web/Linux)
                </div>
              </div>
            </div>
          </div>

          {/* Interactive 5-Phase Progression Bar */}
          <div className="mt-6 border border-base-300 bg-base-200/60 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-base-content/75">
              <span className="inline-flex items-center gap-2">
                <Layers className="size-3.5 text-base-content/80" aria-hidden="true" />
                <span>8-WEEK PROGRESSION SEQUENCE (SELECT ANY PHASE TO FILTER)</span>
              </span>
              <span className="tabular-nums">MOD-01 → MOD-05</span>
            </div>
            <div className="max-w-full overflow-x-auto">
              <ul className="steps steps-horizontal w-full min-w-[600px] font-mono text-xs">
                {CURRICULUM_PHASES.map((phase, index) => {
                  const isSelected = activeTrack === phase.focusArea;
                  return (
                    <li
                      key={phase.id}
                      data-content={`0${index + 1}`}
                      className={isSelected ? 'step step-secondary' : 'step step-neutral'}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          handleSelectTrack(isSelected ? 'all' : phase.focusArea)
                        }
                        className="btn btn-xs btn-ghost mt-1 font-mono text-xs"
                      >
                        {getTrackLabel(phase.focusArea)}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Main Working Surface: Interactive Filter, Search & Module Inspector */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-12">
        {/* Control Console */}
        <div className="border border-base-300 bg-base-200 p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-xl text-base-content sm:text-2xl">
                  Interactive Module Inspector
                </h2>
                <span className="badge badge-sm badge-ghost font-mono tabular-nums">
                  {filteredPhases.length} / {CURRICULUM_PHASES.length} MODULES
                </span>
              </div>
              <p className="font-sans text-sm text-base-content/75">
                Filter by exam track or search specific tools (Ligolo-ng, NetExec, pspy64,
                Burp, Proving Grounds) to inspect deliverables and live terminal drills.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleAllVisible}
                disabled={filteredPhases.length === 0}
                className="btn btn-sm btn-outline font-mono"
              >
                <SlidersHorizontal className="size-3.5" aria-hidden="true" />
                <span>{allVisibleExpanded ? 'Collapse All' : 'Expand All'}</span>
              </button>
              {hasActiveCriteria && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="btn btn-sm btn-ghost font-mono text-warning"
                >
                  <X className="size-3.5" aria-hidden="true" />
                  <span>Reset Filters</span>
                </button>
              )}
            </div>
          </div>

          {/* Track Filter Bar + Keyword Search */}
          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-base-300 pt-4 xl:grid-cols-12 xl:items-center">
            <div className="min-w-0 xl:col-span-7">
              <div className="mb-2 flex items-center gap-2 font-mono text-xs text-base-content/70">
                <Filter className="size-3.5" aria-hidden="true" />
                <span>EXAM TRACK FILTER (?track={activeTrack})</span>
              </div>
              <div
                role="group"
                aria-label="Filter syllabus modules by exam track"
                className="flex flex-wrap gap-1.5"
              >
                {TRACK_OPTIONS.map((option) => {
                  const isActive = activeTrack === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleSelectTrack(option.id)}
                      className={
                        isActive
                          ? 'btn btn-sm btn-secondary font-mono text-xs'
                          : 'btn btn-sm btn-ghost border border-base-300 bg-base-100 font-mono text-xs'
                      }
                    >
                      <span className="tabular-nums opacity-70">{option.code}</span>
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="min-w-0 xl:col-span-5">
              <label
                htmlFor="curriculum-search"
                className="mb-2 flex items-center justify-between font-mono text-xs text-base-content/70"
              >
                <span>KEYWORD SEARCH</span>
                <span className="tabular-nums">TOOLS · BOXES · DELIVERABLES</span>
              </label>
              <label className="input input-sm flex w-full items-center gap-2 border-base-300 bg-base-100 font-mono text-xs">
                <Search className="size-3.5 shrink-0 text-base-content/60" aria-hidden="true" />
                <input
                  id="curriculum-search"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search modules, tools, or Proving Grounds boxes..."
                  className="grow"
                />
                {query.length > 0 && (
                  <button
                    type="button"
                    aria-label="Clear search query"
                    onClick={() => setQuery('')}
                    className="btn btn-xs btn-ghost btn-square"
                  >
                    <X className="size-3" aria-hidden="true" />
                  </button>
                )}
              </label>
            </div>
          </div>

          {/* Active Filter Criteria Strip */}
          {hasActiveCriteria && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-base-300 pt-3 font-mono text-xs">
              <span className="text-base-content/70">Active criteria:</span>
              {activeTrack !== 'all' && (
                <button
                  type="button"
                  onClick={() => handleSelectTrack('all')}
                  className="badge badge-sm badge-soft gap-1.5 font-mono"
                >
                  <span>Track: {activeTrackOption.label}</span>
                  <X className="size-3" aria-hidden="true" />
                </button>
              )}
              {query.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="badge badge-sm badge-soft gap-1.5 font-mono"
                >
                  <span>Query: &ldquo;{query.trim()}&rdquo;</span>
                  <X className="size-3" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Empty State Alert when no modules match */}
        {filteredPhases.length === 0 ? (
          <div className="mt-6">
            <div
              role="alert"
              className="alert alert-warning alert-vertical border border-base-300 sm:alert-horizontal"
            >
              <AlertTriangle className="size-5 shrink-0" aria-hidden="true" />
              <div className="space-y-1">
                <h3 className="font-mono text-sm font-semibold">
                  No syllabus modules match your current filter
                </h3>
                <p className="font-sans text-sm">
                  Zero matches found for{' '}
                  <span className="font-mono font-semibold">
                    {query.trim() ? `"${query.trim()}"` : 'current query'}
                  </span>{' '}
                  under track{' '}
                  <span className="font-mono font-semibold">{activeTrackOption.label}</span>. Try
                  searching for <span className="font-mono">ligolo</span>,{' '}
                  <span className="font-mono">nmap</span>,{' '}
                  <span className="font-mono">pspy64</span>, or reset filters to view all 5 OSCP
                  phases.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetFilters}
                className="btn btn-sm font-mono"
              >
                <X className="size-3.5" aria-hidden="true" />
                <span>Reset Filters</span>
              </button>
            </div>
          </div>
        ) : (
          /* Module Inspector Stack */
          <div className="mt-6 space-y-4">
            {filteredPhases.map((phase) => {
              const isExpanded = Boolean(expandedIds[phase.id]);
              const TrackIcon = getTrackIcon(phase.focusArea);
              const mentorMeta = getMentorMeta(phase.mentorLead);
              const isCopied = copiedId === phase.id;

              return (
                <article
                  key={phase.id}
                  className="border border-base-300 bg-base-200 transition-colors hover:border-base-content/35"
                >
                  {/* DaisyUI checkbox-driven collapse for clean keyboard + click toggling */}
                  <div className="collapse collapse-arrow">
                    <input
                      type="checkbox"
                      aria-label={`Toggle details for ${phase.code} ${phase.title}`}
                      checked={isExpanded}
                      onChange={() => toggleModule(phase.id)}
                    />
                    <div className="collapse-title p-4 pr-12 sm:p-5 sm:pr-14">
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div className="min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 border border-base-300 bg-base-100 px-2 py-0.5 font-mono text-xs font-semibold text-base-content tabular-nums">
                              <TrackIcon className="size-3.5 text-base-content/80" aria-hidden="true" />
                              <span>{phase.code}</span>
                            </span>
                            <span className={getTrackBadgeClass(phase.focusArea)}>
                              {getTrackLabel(phase.focusArea)}
                            </span>
                            <span className="font-mono text-xs text-base-content/70 tabular-nums">
                              {phase.hours}
                            </span>
                          </div>

                          <h3 className="font-display text-lg text-base-content sm:text-xl">
                            {phase.title}
                          </h3>

                          <p className="max-w-3xl font-sans text-sm leading-relaxed text-base-content/80">
                            {phase.summary}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 border-t border-base-300 pt-3 font-mono text-xs lg:shrink-0 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
                          <div className="inline-flex items-center gap-1.5 text-base-content">
                            <Users className="size-3.5 text-base-content/75" aria-hidden="true" />
                            <span>Lead: {phase.mentorLead}</span>
                          </div>
                          <div className="inline-flex items-center gap-1.5 border border-base-300 bg-base-100 px-2 py-0.5 text-base-content/85 tabular-nums">
                            <Crosshair className="size-3.5 text-base-content/75" aria-hidden="true" />
                            <span>{phase.examWeight}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="collapse-content border-t border-base-300 bg-base-100 px-4 pb-5 pt-4 sm:px-5">
                      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        {/* Left Column: Deliverables + Practice Targets */}
                        <div className="min-w-0 space-y-5 lg:col-span-6">
                          <div>
                            <div className="mb-2.5 flex items-center gap-2 font-mono text-xs font-semibold uppercase text-base-content/80">
                              <CheckCircle2 className="size-4 text-success" aria-hidden="true" />
                              <span>Module Deliverables Checklist</span>
                            </div>
                            <ul className="space-y-2 border border-base-300 bg-base-200/70 p-3.5">
                              {phase.deliverables.map((item) => (
                                <li
                                  key={item}
                                  className="flex items-start gap-2.5 font-sans text-sm text-base-content/90"
                                >
                                  <Check
                                    className="mt-0.5 size-4 shrink-0 text-success"
                                    aria-hidden="true"
                                  />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <div className="mb-2.5 flex items-center gap-2 font-mono text-xs font-semibold uppercase text-base-content/80">
                              <Server className="size-4 text-base-content/75" aria-hidden="true" />
                              <span>Curated Practice Targets</span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {phase.practiceTargets.map((target) => (
                                <span
                                  key={target}
                                  className="badge badge-sm badge-outline border-base-300 bg-base-200 px-2.5 py-3 font-mono text-xs text-base-content"
                                >
                                  {target}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Mentor Lead Strip */}
                          <div className="flex flex-wrap items-center justify-between gap-2 border border-base-300 bg-base-200/50 px-3 py-2 font-mono text-xs">
                            <span className="text-base-content/75">
                              Mentor Console: <strong className="text-base-content">{mentorMeta.handles}</strong>
                            </span>
                            <span className="text-base-content/80">{mentorMeta.workstation}</span>
                          </div>
                        </div>

                        {/* Right Column: Live Command Playbook Terminal Mockup */}
                        <div className="min-w-0 space-y-3 lg:col-span-6">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase text-base-content/80">
                              <Terminal className="size-4 text-base-content" aria-hidden="true" />
                              <span>Bench Command Playbook</span>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleCopyCommands(phase)}
                              className={
                                isCopied
                                  ? 'btn btn-xs btn-success font-mono'
                                  : 'btn btn-xs btn-outline font-mono'
                              }
                            >
                              {isCopied ? (
                                <>
                                  <Check className="size-3.5" aria-hidden="true" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="size-3.5" aria-hidden="true" />
                                  <span>Copy Commands</span>
                                </>
                              )}
                            </button>
                          </div>

                          <div className="max-w-full overflow-x-auto border border-base-300">
                            <div className="mockup-code w-full min-w-0 text-xs font-mono">
                              <pre data-prefix="#" className="opacity-65">
                                <code>
                                  {phase.code} // {phase.mentorLead} — live pairing drill snippet
                                </code>
                              </pre>
                              {phase.commandSample.map((cmd, index) => (
                                <pre key={cmd} data-prefix={index === 0 ? '$' : '>'}>
                                  <code>{cmd}</code>
                                </pre>
                              ))}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 font-mono text-xs text-base-content/70">
                            <span>All commands practiced live without copy-paste crutches.</span>
                            <Link
                              to="/book"
                              className="link link-hover inline-flex items-center gap-1 text-base-content"
                            >
                              <span>Drill {phase.code} on diagnostic call</span>
                              <ChevronRight className="size-3.5" aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Lab Box Prep Matrix Table Section */}
      <section
        id="lab-prep-matrix"
        className="border-t border-base-300 bg-base-200/50 py-12 lg:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-2xl text-base-content sm:text-3xl">
                  Lab Box Prep Matrix
                </h2>
                <span className="badge badge-sm badge-ghost font-mono tabular-nums">
                  {filteredLabs.length} BENCHMARK TARGETS
                </span>
              </div>
              <p className="max-w-2xl font-sans text-sm leading-relaxed text-base-content/80 sm:text-base">
                Timed lab benchmarks across Proving Grounds Practice, Hack The Box, and OffSec
                Challenge Labs. Mentors grade your enumeration loop against each target clear time
                so exam pacing becomes automatic.
              </p>
            </div>

            {/* OS Filter Control for Table */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-mono text-xs text-base-content/70">TARGET OS:</span>
              {OS_FILTER_OPTIONS.map((os) => {
                const isSelected = osFilter === os;
                return (
                  <button
                    key={os}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setOsFilter(os)}
                    className={
                      isSelected
                        ? 'btn btn-xs btn-secondary font-mono'
                        : 'btn btn-xs btn-ghost border border-base-300 bg-base-100 font-mono'
                    }
                  >
                    {os === 'all' ? 'All OS' : os}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Responsive Table Wrapper */}
          <div className="mt-6 min-w-0 border border-base-300 bg-base-100">
            <div className="max-w-full overflow-x-auto">
              <table className="table table-sm w-full">
                <thead>
                  <tr className="border-b border-base-300 bg-base-200 font-mono text-xs uppercase text-base-content">
                    <th scope="col">Lab Target</th>
                    <th scope="col">Target OS</th>
                    <th scope="col">Primary Skill Tested</th>
                    <th scope="col">Mentor Drill Focus</th>
                    <th scope="col" className="text-right">
                      Target Clear Time
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLabs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center font-mono text-xs text-base-content/70">
                        No lab targets match the current OS and track filter.{' '}
                        <button
                          type="button"
                          onClick={() => {
                            setOsFilter('all');
                            handleResetFilters();
                          }}
                          className="link text-base-content"
                        >
                          Show all 6 benchmark labs
                        </button>
                      </td>
                    </tr>
                  ) : (
                    filteredLabs.map((lab) => (
                      <tr
                        key={lab.id}
                        className="border-b border-base-300/70 transition-colors hover:bg-base-200/80"
                      >
                        <th scope="row" className="font-normal">
                          <div className="flex flex-col gap-1">
                            <span className="font-mono text-sm font-semibold text-base-content">
                              {lab.name}
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="badge badge-xs badge-ghost font-mono">
                                {lab.platform}
                              </span>
                              <span className="font-mono text-xs text-base-content/60 tabular-nums">
                                {lab.moduleCode}
                              </span>
                            </div>
                          </div>
                        </th>
                        <td>
                          <span className="badge badge-sm badge-outline border-base-300 font-mono text-xs">
                            {lab.targetOs}
                          </span>
                        </td>
                        <td className="max-w-xs font-sans text-sm text-base-content/90">
                          {lab.primarySkill}
                        </td>
                        <td className="max-w-xs">
                          <div className="font-sans text-sm text-base-content/85">
                            {lab.mentorFocus}
                          </div>
                          <div className="mt-1 font-mono text-xs text-base-content/65">
                            Lead: {lab.mentorLead}
                          </div>
                        </td>
                        <td className="text-right font-mono text-sm font-semibold text-base-content tabular-nums">
                          {lab.targetClearTime}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-base-300 bg-base-200/60 px-4 py-2.5 font-mono text-xs text-base-content/70">
              <span>
                Sample benchmark pacing targets used during live pairing drills (external lab
                subscriptions sold separately by OffSec / HTB).
              </span>
              <span className="tabular-nums">SCORING GOAL: 70+ PTS</span>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Transition Panel: Mentors & Pricing */}
      <section className="border-t border-base-300 bg-base-100 py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="card card-border border-base-300 bg-base-200">
              <div className="card-body justify-between gap-5 p-6">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="card-title font-display text-xl text-base-content">
                      See Who Teaches Each Module
                    </h2>
                    <Users className="size-5 shrink-0 text-base-content/75" aria-hidden="true" />
                  </div>
                  <p className="font-sans text-sm leading-relaxed text-base-content/80">
                    Read Devon Park&apos;s Active Directory retake turnaround and Tomas
                    Herrera&apos;s 118-box web and Linux methodology—including exact exam scores,
                    tool stacks, and timezone windows.
                  </p>
                </div>

                <div className="card-actions items-center justify-between border-t border-base-300 pt-4">
                  <span className="font-mono text-xs text-base-content/70 tabular-nums">
                    UTC-5 &amp; UTC+1 COVERAGE
                  </span>
                  <Link to="/mentors" className="btn btn-sm btn-outline font-mono">
                    <span>Meet Devon &amp; Tomas</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="card card-border border-base-300 bg-base-200">
              <div className="card-body justify-between gap-5 p-6">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="card-title font-display text-xl text-base-content">
                      Pick a Coaching Track
                    </h2>
                    <Layers className="size-5 shrink-0 text-base-content/75" aria-hidden="true" />
                  </div>
                  <p className="font-sans text-sm leading-relaxed text-base-content/80">
                    Start with a single 90-minute box pairing session or commit to the 4-Week Exam
                    Sprint or 8-Week Full Mentorship with graded mock reports.
                  </p>
                </div>

                <div className="card-actions items-center justify-between border-t border-base-300 pt-4">
                  <span className="font-mono text-xs text-base-content/70 tabular-nums">
                    FROM $85 / SESSION · NO SUBSCRIPTIONS
                  </span>
                  <Link to="/pricing" className="btn btn-sm btn-primary font-mono">
                    <span>Compare Tutoring Packages</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
