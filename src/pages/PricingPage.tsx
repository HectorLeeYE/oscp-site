import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Crosshair,
  FileText,
  HelpCircle,
  Lock,
  Network,
  ShieldCheck,
  SlidersHorizontal,
  Terminal,
  Users,
} from 'lucide-react';
import { TUTORING_PACKAGES } from '../data/siteData';

interface AddOnOption {
  id: 'mock' | 'report';
  label: string;
  code: string;
  priceUsd: number;
  summary: string;
  deliverableNote: string;
}

const OPTIONAL_ADDONS: AddOnOption[] = [
  {
    id: 'mock',
    label: 'Add Timed 6-Hour Mock Exam + Live Debrief',
    code: 'OPT-MOCK-6H',
    priceUsd: 110,
    summary:
      'Custom 4-host bench (1 Active Directory chain + 1 standalone), strict exam-clock pacing check, and a 45-minute rubric debrief.',
    deliverableNote: 'Adds +1 standalone 6-hour timed mock exam',
  },
  {
    id: 'report',
    label: 'Add Standalone OSCP Report Red-Pen Audit',
    code: 'OPT-RPT-QA',
    priceUsd: 65,
    summary:
      'Line-by-line review of your Markdown/PDF proofs, single-frame IP screenshots, and remediation writeups delivered within 48 hours.',
    deliverableNote: 'Adds +1 standalone Markdown/PDF red-pen audit',
  },
];

const PACKAGE_HOURS: Record<string, { liveHours: number; ctaLabel: string }> = {
  'single-bench': {
    liveHours: 1.5,
    ctaLabel: 'Book Single Pairing',
  },
  'exam-sprint': {
    liveHours: 12,
    ctaLabel: 'Reserve 4-Week Sprint',
  },
  'zero-to-pass': {
    liveHours: 24,
    ctaLabel: 'Start 8-Week Mentorship',
  },
};

interface ComparisonRow {
  id: string;
  criterion: string;
  icon: 'clock' | 'users' | 'network' | 'crosshair' | 'file' | 'terminal' | 'calendar';
  singleBench: { text: string; included: boolean };
  examSprint: { text: string; included: boolean };
  zeroToPass: { text: string; included: boolean };
}

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    id: 'hours',
    criterion: 'Live 1-on-1 Hours',
    icon: 'clock',
    singleBench: { text: '1.5 hrs (1 × 90-min)', included: true },
    examSprint: { text: '12 hrs (8 × 90-min)', included: true },
    zeroToPass: { text: '24 hrs (16 × 90-min)', included: true },
  },
  {
    id: 'mentors',
    criterion: 'Mentor Coverage',
    icon: 'users',
    singleBench: { text: 'Choose Devon or Tomas', included: true },
    examSprint: { text: 'Both Devon & Tomas by topic', included: true },
    zeroToPass: { text: 'Both mentors + exam-week standby', included: true },
  },
  {
    id: 'ad-drills',
    criterion: 'Active Directory Pivot Drills',
    icon: 'network',
    singleBench: { text: 'Single-topic on request', included: true },
    examSprint: { text: 'Ligolo-ng + full 40-pt AD chain', included: true },
    zeroToPass: { text: 'Full AD lab chain + retake drill', included: true },
  },
  {
    id: 'mock-exam',
    criterion: 'Timed Mock Exam',
    icon: 'crosshair',
    singleBench: { text: 'Optional add-on (+$110)', included: false },
    examSprint: { text: '1 × 4-host timed mini-mock', included: true },
    zeroToPass: { text: '2 × graded timed mock exams', included: true },
  },
  {
    id: 'report-audit',
    criterion: 'Report Red-Pen Review',
    icon: 'file',
    singleBench: { text: 'Optional add-on (+$65)', included: false },
    examSprint: { text: '1 × full template red-pen audit', included: true },
    zeroToPass: { text: 'Unlimited revisions until zero errors', included: true },
  },
  {
    id: 'discord-sla',
    criterion: 'Async Discord SLA',
    icon: 'terminal',
    singleBench: { text: '48h post-session follow-up', included: true },
    examSprint: { text: '24h SLA with both mentors', included: true },
    zeroToPass: { text: '24h SLA + 48h pre-exam check', included: true },
  },
  {
    id: 'reschedule',
    criterion: 'Free Reschedule Window',
    icon: 'calendar',
    singleBench: { text: '24h advance notice', included: true },
    examSprint: { text: '24h advance notice', included: true },
    zeroToPass: { text: '24h notice + exam-shift buffer', included: true },
  },
];

interface FaqItem {
  id: string;
  code: string;
  question: string;
  answer: string;
  emphasisBadge?: string;
}

const PRICING_FAQS: FaqItem[] = [
  {
    id: 'faq-pen200',
    code: 'Q-01',
    question: 'Do I need PEN-200 active first?',
    answer:
      'No. You can begin training with a Proving Grounds Practice subscription ($19/mo) or Hack The Box VIP while preparing for your PEN-200 lab window. If you already have active OffSec Challenge Labs (Medtech, Relia, Skylark, or OSCP A/B/C), we pair directly on your practice workflow—never on live exam hosts.',
  },
  {
    id: 'faq-diagnostic',
    code: 'Q-02',
    question: 'What happens in the free 20-min call?',
    answer:
      'You hop on Discord or Jitsi with Devon or Tomas with no payment method required and zero sales pressure. We review your recent box count, inspect where you stall (recon, web foothold, PrivEsc, or AD pivoting), and recommend either a single pairing session, a multi-week track, or booking the exam solo if you are already ready.',
  },
  {
    id: 'faq-split',
    code: 'Q-03',
    question: 'Can I split sessions between Devon and Tomas?',
    answer:
      'Yes. Both the 4-Week Exam Sprint and 8-Week Full Mentorship split sessions intentionally across our strengths: Tomas leads web footholds, exploit debugging, Linux privilege escalation, and Pandoc PDF reporting; Devon leads Windows internals, BloodHound triage, and Ligolo-ng Active Directory chains. For Single Box Pairing, you choose the mentor who fits your blocker.',
  },
  {
    id: 'faq-exam-help',
    code: 'Q-04',
    question: 'Do you help during the actual 24-hour exam?',
    emphasisBadge: 'EXPLICIT NO · OFFSEC INTEGRITY',
    answer:
      'No — strictly and without exception. Neither Devon nor Tomas will answer Discord messages, debug tunnels, review screenshots, or touch your report during an active 24-hour OSCP exam or its 24-hour reporting window. We abide fully by OffSec Academic Policy; our coaching prepares you to execute independently before your proctored clock starts.',
  },
  {
    id: 'faq-reschedule',
    code: 'Q-05',
    question: 'What if I need to reschedule?',
    answer:
      'Move any booked session free of charge with at least 24 hours advance notice via Discord or your booking confirmation link. Because Devon covers UTC-5 evenings and Tomas covers UTC+1 evenings, replacement slots are straightforward to arrange. Unused sessions remain valid for 6 months from invoice date.',
  },
  {
    id: 'faq-payments',
    code: 'Q-06',
    question: 'How are payments handled?',
    answer:
      'Nothing is charged when you schedule the free 20-minute diagnostic call. Once we agree on your scope, we email a plain USD invoice payable by card or bank transfer—no auto-renewing subscriptions and no hidden platform fees. For the 8-Week Full Mentorship ($890), you may split payment into two equal $445 installments (Week 1 and Week 5).',
  },
];

function renderMatrixIcon(icon: ComparisonRow['icon']) {
  switch (icon) {
    case 'clock':
      return <Clock className="size-3.5 shrink-0 text-base-content/70" aria-hidden="true" />;
    case 'users':
      return <Users className="size-3.5 shrink-0 text-base-content/70" aria-hidden="true" />;
    case 'network':
      return <Network className="size-3.5 shrink-0 text-base-content/70" aria-hidden="true" />;
    case 'crosshair':
      return <Crosshair className="size-3.5 shrink-0 text-base-content/70" aria-hidden="true" />;
    case 'file':
      return <FileText className="size-3.5 shrink-0 text-base-content/70" aria-hidden="true" />;
    case 'terminal':
      return <Terminal className="size-3.5 shrink-0 text-base-content/70" aria-hidden="true" />;
    case 'calendar':
      return <Calendar className="size-3.5 shrink-0 text-base-content/70" aria-hidden="true" />;
  }
}

export function PricingPage() {
  const [selectedAddOns, setSelectedAddOns] = useState<Record<'mock' | 'report', boolean>>({
    mock: false,
    report: false,
  });

  const addOnTotal = OPTIONAL_ADDONS.reduce(
    (sum, item) => (selectedAddOns[item.id] ? sum + item.priceUsd : sum),
    0,
  );
  const activeAddOnCount = (selectedAddOns.mock ? 1 : 0) + (selectedAddOns.report ? 1 : 0);

  const toggleAddOn = (id: 'mock' | 'report') => {
    setSelectedAddOns((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const resetAddOns = () => {
    setSelectedAddOns({ mock: false, report: false });
  };

  const buildBookingHref = (packageId: string) => {
    const activeIds: string[] = [];
    if (selectedAddOns.mock) activeIds.push('mock');
    if (selectedAddOns.report) activeIds.push('report');
    if (activeIds.length === 0) {
      return `/book?package=${packageId}`;
    }
    return `/book?package=${packageId}&addons=${activeIds.join(',')}`;
  };

  return (
    <div className="bg-base-100 text-base-content">
      {/* Section 1: Compact Scope Ledger Hero */}
      <section className="border-b border-base-300 bg-[radial-gradient(var(--color-base-300)_1px,transparent_1px)] [background-size:20px_20px]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="min-w-0 space-y-4 border border-base-300 bg-base-100 p-5 sm:p-8 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-base-300 pb-4">
                <h1 className="min-w-0 max-w-full font-display text-lg leading-snug tracking-tight text-base-content break-words sm:text-3xl lg:text-4xl">
                  Transparent OSCP Tutoring Fees
                </h1>
                <span className="badge badge-sm badge-ghost font-mono">USD · FLAT SCOPE</span>
              </div>

              <p className="max-w-2xl text-base leading-relaxed text-base-content/85">
                Three fixed coaching tracks run directly by Devon Park and Tomas Herrera—never
                outsourced to junior tutors. Every live session happens over screen share while you
                drive the Kali VM, and you always start with a free 20-minute diagnostic call before
                paying anything.
              </p>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 font-mono text-xs text-base-content/75">
                <span className="inline-flex items-center gap-2">
                  <span className="status status-success status-sm" aria-hidden="true" />
                  <span>No recurring subscriptions</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="size-3.5 text-base-content/70" aria-hidden="true" />
                  <span>24h free reschedule</span>
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Clock className="size-3.5 text-base-content/70" aria-hidden="true" />
                  <span>Rates verified Q4 2026 (USD, tax excluded)</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a href="#workbench" className="btn btn-sm font-mono">
                  <SlidersHorizontal className="size-3.5" aria-hidden="true" />
                  <span>Configure Scope &amp; Add-Ons</span>
                </a>
                <a href="#comparison" className="btn btn-sm btn-ghost font-mono">
                  <span>Compare All 7 Specs</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-5">
              <div className="stats stats-vertical sm:stats-horizontal lg:stats-vertical w-full border border-base-300 bg-base-200">
                <div className="stat">
                  <div className="stat-figure text-base-content/70">
                    <Terminal className="size-5" aria-hidden="true" />
                  </div>
                  <div className="stat-title font-mono text-xs uppercase">Entry Pairing Rate</div>
                  <div className="stat-value font-display text-2xl tabular-nums text-base-content sm:text-3xl">
                    $85
                  </div>
                  <div className="stat-desc font-mono text-xs tabular-nums">
                    90-min live box pairing · ~$57/hr
                  </div>
                </div>

                <div className="stat">
                  <div className="stat-figure text-success">
                    <ShieldCheck className="size-5" aria-hidden="true" />
                  </div>
                  <div className="stat-title font-mono text-xs uppercase">Diagnostic Scope Call</div>
                  <div className="stat-value font-display text-2xl tabular-nums text-success sm:text-3xl">
                    $0
                  </div>
                  <div className="stat-desc font-mono text-xs">
                    20-min readiness review · no card needed
                  </div>
                </div>

                <div className="stat">
                  <div className="stat-figure text-base-content/70">
                    <Users className="size-5" aria-hidden="true" />
                  </div>
                  <div className="stat-title font-mono text-xs uppercase">Active Cohort Capacity</div>
                  <div className="stat-value font-display text-2xl tabular-nums text-base-content sm:text-3xl">
                    2 / 6
                  </div>
                  <div className="stat-desc font-mono text-xs">
                    Open seats across Devon (UTC-5) &amp; Tomas (UTC+1)
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Add-On & Estimate Workbench */}
      <section id="workbench" className="scroll-mt-20 border-b border-base-300">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-xl tracking-tight text-base-content sm:text-2xl">
                  Coaching Tracks &amp; Estimate Workbench
                </h2>
                <span className="badge badge-sm badge-ghost font-mono tabular-nums">
                  {activeAddOnCount === 0
                    ? 'BASE TRACKS ONLY'
                    : `${activeAddOnCount} ADD-ON${activeAddOnCount > 1 ? 'S' : ''} (+$${addOnTotal})`}
                </span>
              </div>
              <p className="max-w-2xl text-sm text-base-content/80">
                Toggle optional exam drills below to recalculate live USD totals across all three
                packages. Your chosen track and add-ons carry straight into the booking form.
              </p>
            </div>
          </div>

          {/* Interactive Optional Add-Ons Bar */}
          <div className="mb-8 border border-base-300 bg-base-200 p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-base-300 pb-3">
              <div className="flex items-center gap-2 font-mono text-xs text-base-content">
                <SlidersHorizontal className="size-4 text-base-content/75" aria-hidden="true" />
                <span>OPTIONAL EXAM DRILL ADD-ONS (LIVE RECALCULATION)</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs tabular-nums text-base-content/80">
                  Selected delta: <strong className="text-base-content">+${addOnTotal} USD</strong>
                </span>
                <button
                  type="button"
                  onClick={resetAddOns}
                  disabled={activeAddOnCount === 0}
                  className="btn btn-xs btn-ghost font-mono"
                >
                  Reset add-ons
                </button>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {OPTIONAL_ADDONS.map((addon) => {
                const checked = selectedAddOns[addon.id];
                return (
                  <label
                    key={addon.id}
                    htmlFor={`addon-${addon.id}`}
                    className={
                      checked
                        ? 'flex cursor-pointer items-start gap-3.5 border border-base-content/60 bg-base-100 p-3.5 transition-colors'
                        : 'flex cursor-pointer items-start gap-3.5 border border-base-300 bg-base-100/70 p-3.5 transition-colors hover:border-base-content/40'
                    }
                  >
                    <input
                      id={`addon-${addon.id}`}
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAddOn(addon.id)}
                      className="checkbox checkbox-sm mt-0.5 shrink-0"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-base-content">
                          {addon.label}
                        </span>
                        <span className="badge badge-sm badge-outline font-mono tabular-nums">
                          +${addon.priceUsd}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-base-content/75">
                        {addon.summary}
                      </p>
                      <div className="flex items-center gap-2 pt-0.5 font-mono text-[11px] text-base-content/60">
                        <span>{addon.code}</span>
                        <span aria-hidden="true">·</span>
                        <span>{checked ? 'ACTIVE IN ESTIMATES' : 'CLICK TO INCLUDE'}</span>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* 3 Transparent Coaching Track Cards */}
          <div className="grid items-stretch gap-5 lg:grid-cols-3">
            {TUTORING_PACKAGES.map((pkg) => {
              const isRecommended = Boolean(pkg.recommended);
              const meta = PACKAGE_HOURS[pkg.id] ?? { liveHours: 1.5, ctaLabel: 'Select Track' };
              const estimatedTotal = pkg.priceUsd + addOnTotal;
              const hourlyRate = Math.round(pkg.priceUsd / meta.liveHours);

              return (
                <div
                  key={pkg.id}
                  className={
                    isRecommended
                      ? 'border-2 border-primary bg-base-200'
                      : 'border border-base-300 bg-base-100'
                  }
                >
                  <article className="card h-full">
                    <div className="card-body flex h-full flex-col justify-between gap-5 p-5 sm:p-6">
                    <div className="space-y-4">
                      {/* Card Header */}
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h3 className="card-title font-display text-lg text-base-content">
                            {pkg.name}
                          </h3>
                          {isRecommended ? (
                            <span className="badge badge-sm badge-soft font-mono">
                              {pkg.tag}
                            </span>
                          ) : (
                            <span className="badge badge-sm badge-outline font-mono">
                              {pkg.tag}
                            </span>
                          )}
                        </div>
                        <p className="text-sm leading-relaxed text-base-content/80">
                          {pkg.bestFor}
                        </p>
                      </div>

                      {/* Live Recalculated Price Readout */}
                      <div className="border border-base-300 bg-base-100 p-4">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div className="flex items-baseline gap-1.5">
                            <span className="font-display text-3xl tabular-nums text-base-content sm:text-4xl">
                              ${estimatedTotal}
                            </span>
                            <span className="font-mono text-xs text-base-content/65">USD</span>
                          </div>
                          <span className="font-mono text-xs text-base-content/75">
                            {pkg.billingLabel}
                          </span>
                        </div>
                        <p
                          className={
                            addOnTotal > 0
                              ? 'mt-2 font-mono text-xs tabular-nums text-base-content'
                              : 'mt-2 font-mono text-xs tabular-nums text-base-content/70'
                          }
                        >
                          {addOnTotal > 0
                            ? `$${pkg.priceUsd} base track + $${addOnTotal} selected add-ons`
                            : `Base rate $${pkg.priceUsd} · ~$${hourlyRate}/live hr (${meta.liveHours} hrs)`}
                        </p>
                      </div>

                      {/* Cadence & Mentor Assignment */}
                      <div className="space-y-2 border-y border-base-300 py-3 font-mono text-xs">
                        <div className="flex items-center gap-2 text-base-content">
                          <Clock className="size-3.5 shrink-0 text-base-content/75" aria-hidden="true" />
                          <span>{pkg.cadence}</span>
                        </div>
                        <div className="flex items-center gap-2 text-base-content/80">
                          <Users className="size-3.5 shrink-0 text-base-content/70" aria-hidden="true" />
                          <span>{pkg.mentorsIncluded}</span>
                        </div>
                      </div>

                      {/* Included Scope Checklist */}
                      <ul className="space-y-2.5 text-sm text-base-content/90">
                        {pkg.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-2.5">
                            <Check
                              className="mt-0.5 size-4 shrink-0 text-success"
                              aria-hidden="true"
                            />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>

                      {/* Active Add-Ons Included Note */}
                      {activeAddOnCount > 0 && (
                        <div className="border border-base-content/40 bg-base-100 p-3 font-mono text-xs text-base-content">
                          <div className="font-semibold">Included in live estimate:</div>
                          <ul className="mt-1 space-y-1 text-base-content/85">
                            {selectedAddOns.mock && (
                              <li>+ Timed 6-Hour Mock Exam + Debrief (+$110)</li>
                            )}
                            {selectedAddOns.report && (
                              <li>+ Standalone OSCP Report Red-Pen Audit (+$65)</li>
                            )}
                          </ul>
                        </div>
                      )}

                      {/* Deliverables Strip */}
                      <div className="space-y-1.5 pt-1">
                        <div className="font-mono text-[11px] uppercase text-base-content/60">
                          Hand-Off Artifacts
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {pkg.deliverables.map((artifact) => (
                            <span
                              key={artifact}
                              className="badge badge-sm badge-ghost font-mono text-[11px]"
                            >
                              {artifact}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Action Area */}
                    <div className="card-actions flex-col gap-2 pt-2">
                      <Link
                        to={buildBookingHref(pkg.id)}
                        className={
                          isRecommended
                            ? 'btn btn-primary btn-block font-mono tabular-nums'
                            : 'btn btn-outline btn-block font-mono tabular-nums'
                        }
                      >
                        <span>
                          {meta.ctaLabel} (${estimatedTotal})
                        </span>
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                      <p className="w-full text-center font-mono text-[11px] text-base-content/65">
                        Starts with free 20-min diagnostic · $0 due today
                      </p>
                    </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 3: Full Tier Comparison Matrix */}
      <section id="comparison" className="scroll-mt-20 border-b border-base-300 bg-base-200/40">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-xl tracking-tight text-base-content sm:text-2xl">
                  Full Tier Comparison Matrix
                </h2>
                <span className="badge badge-sm badge-ghost font-mono">7 CORE BENCHMARKS</span>
              </div>
              <p className="max-w-2xl text-sm text-base-content/80">
                Compare live pairing volume, mentor coverage, Active Directory drill depth, mock
                exam checks, and async response SLAs across all three tracks.
              </p>
            </div>
            <Link to="/curriculum" className="link link-hover font-mono text-xs text-base-content/80">
              Inspect the 5-phase syllabus →
            </Link>
          </div>

          <div className="min-w-0">
            <div className="max-w-full overflow-x-auto border border-base-300 bg-base-100">
              <table className="table table-sm">
                <thead>
                  <tr className="border-b border-base-300 bg-base-200 font-mono text-xs text-base-content">
                    <th className="min-w-48 py-3">Operational Scope</th>
                    <th className="min-w-44 py-3 tabular-nums">
                      Single Box Pairing
                      <span className="mt-0.5 block font-normal text-base-content/65">
                        $85 / 90-min
                      </span>
                    </th>
                    <th className="min-w-48 border-x border-base-300 bg-base-300/60 py-3 text-base-content tabular-nums">
                      <div className="flex flex-wrap items-center gap-2">
                        <span>4-Week Exam Sprint</span>
                        <span className="badge badge-xs badge-outline">MOST BOOKED</span>
                      </div>
                      <span className="mt-0.5 block font-normal text-base-content/75">
                        $490 total
                      </span>
                    </th>
                    <th className="min-w-48 py-3 tabular-nums">
                      8-Week Full Mentorship
                      <span className="mt-0.5 block font-normal text-base-content/65">
                        $890 total
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.id} className="border-b border-base-300 hover:bg-base-200/50">
                      <th className="py-3.5 font-medium text-base-content">
                        <div className="flex items-center gap-2.5">
                          {renderMatrixIcon(row.icon)}
                          <span>{row.criterion}</span>
                        </div>
                      </th>
                      <td className="py-3.5 text-sm text-base-content/85">
                        <div className="flex items-start gap-2">
                          {row.singleBench.included ? (
                            <CheckCircle2
                              className="mt-0.5 size-4 shrink-0 text-success"
                              aria-hidden="true"
                            />
                          ) : (
                            <SlidersHorizontal
                              className="mt-0.5 size-4 shrink-0 text-base-content/50"
                              aria-hidden="true"
                            />
                          )}
                          <span className="tabular-nums">{row.singleBench.text}</span>
                        </div>
                      </td>
                      <td className="border-x border-base-300 bg-base-200/55 py-3.5 text-sm font-medium text-base-content">
                        <div className="flex items-start gap-2">
                          <CheckCircle2
                            className="mt-0.5 size-4 shrink-0 text-success"
                            aria-hidden="true"
                          />
                          <span className="tabular-nums">{row.examSprint.text}</span>
                        </div>
                      </td>
                      <td className="py-3.5 text-sm text-base-content/85">
                        <div className="flex items-start gap-2">
                          <CheckCircle2
                            className="mt-0.5 size-4 shrink-0 text-success"
                            aria-hidden="true"
                          />
                          <span className="tabular-nums">{row.zeroToPass.text}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-base-200/40">
                    <th className="py-3.5 font-mono text-xs uppercase text-base-content/70">
                      Direct Booking Handoff
                    </th>
                    <td className="py-3.5">
                      <Link
                        to={buildBookingHref('single-bench')}
                        className="btn btn-xs btn-outline whitespace-nowrap font-mono"
                      >
                        Choose Single Pairing
                      </Link>
                    </td>
                    <td className="border-x border-base-300 bg-base-200/75 py-3.5">
                      <Link
                        to={buildBookingHref('exam-sprint')}
                        className="btn btn-xs whitespace-nowrap font-mono"
                      >
                        Choose 4-Week Sprint
                      </Link>
                    </td>
                    <td className="py-3.5">
                      <Link
                        to={buildBookingHref('zero-to-pass')}
                        className="btn btn-xs btn-outline whitespace-nowrap font-mono"
                      >
                        Choose 8-Week Track
                      </Link>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Zero-Surprises Policy Strip */}
      <section id="policies" className="scroll-mt-20 border-b border-base-300">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <h2 className="font-display text-xl tracking-tight text-base-content sm:text-2xl">
              Zero-Surprises Policy Strip
            </h2>
            <span className="badge badge-sm badge-ghost font-mono">PLAIN TERMS · NO LOCK-IN</span>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="border border-base-300 bg-base-200 p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="font-mono text-sm font-semibold text-base-content">
                  01 · Free 20-Min Diagnostic Call
                </h3>
                <ShieldCheck className="size-4 shrink-0 text-success" aria-hidden="true" />
              </div>
              <p className="text-sm leading-relaxed text-base-content/80">
                No credit card is collected when you book an intro call. Devon or Tomas reviews your
                current PG/HTB box count, exam target date, and weakest kill-chain phase before any
                invoice is sent.
              </p>
            </div>

            <div className="border border-base-300 bg-base-200 p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="font-mono text-sm font-semibold text-base-content">
                  02 · 24-Hour Free Reschedule
                </h3>
                <Calendar className="size-4 shrink-0 text-base-content/75" aria-hidden="true" />
              </div>
              <p className="text-sm leading-relaxed text-base-content/80">
                Shift any live pairing slot at zero cost with 24 hours advance notice. Dual-timezone
                coverage across UTC-5 and UTC+1 keeps evening and weekend replacements practical.
              </p>
            </div>

            <div className="border border-base-300 bg-base-200 p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="font-mono text-sm font-semibold text-base-content">
                  03 · Flat USD Billing Only
                </h3>
                <Lock className="size-4 shrink-0 text-base-content/80" aria-hidden="true" />
              </div>
              <p className="text-sm leading-relaxed text-base-content/80">
                Pay per track or per session via plain invoice—no auto-renewing memberships and no
                surprise lab surcharges. Two-part split billing ($445 × 2) is available on the
                8-Week Full Mentorship.
              </p>
            </div>
          </div>

          <div
            role="alert"
            className="alert alert-vertical sm:alert-horizontal mt-5 border border-warning/40 bg-base-200 text-base-content"
          >
            <AlertTriangle className="size-5 shrink-0 text-warning" aria-hidden="true" />
            <div className="space-y-1">
              <h3 className="font-mono text-sm font-semibold text-base-content">
                Strict OffSec Exam-Integrity Policy (Non-Negotiable)
              </h3>
              <p className="text-sm leading-relaxed text-base-content/85">
                Bench &amp; Shell is independent exam preparation and is not affiliated with OffSec.
                We never communicate, review screenshots, debug tunnels, or answer questions during
                an active 24-hour OSCP exam or its 24-hour reporting window. All coaching is strictly
                methodology training on public practice environments prior to your exam slot.
              </p>
            </div>
            <Link to="/book" className="btn btn-sm btn-outline shrink-0 font-mono">
              Book Free Call
            </Link>
          </div>
        </div>
      </section>

      {/* Section 5: OSCP Tutoring FAQ */}
      <section id="faq" className="scroll-mt-20">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="space-y-4 lg:sticky lg:top-24 lg:col-span-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-xl tracking-tight text-base-content sm:text-2xl">
                  OSCP Tutoring FAQ
                </h2>
                <span className="badge badge-sm badge-ghost font-mono">6 ANSWERS</span>
              </div>

              <p className="text-sm leading-relaxed text-base-content/80">
                Direct answers on PEN-200 prerequisites, how Devon and Tomas split sessions,
                rescheduling windows, invoicing, and our hard line on exam-day integrity.
              </p>

              <div className="space-y-3 border border-base-300 bg-base-200 p-5">
                <div className="flex items-center gap-2 font-mono text-xs text-base-content">
                  <HelpCircle className="size-4 text-base-content/75" aria-hidden="true" />
                  <span>NOT SURE WHICH TRACK FITS YOUR EXAM DATE?</span>
                </div>
                <p className="text-sm text-base-content/80">
                  Bring your recent box list and target exam window to a 20-minute readiness call.
                  We will map out a realistic week-by-week plan—free of charge.
                </p>
                <div className="flex flex-col gap-2 pt-1">
                  <Link to="/book" className="btn btn-sm btn-block font-mono">
                    <span>Book Free 20-Min Diagnostic</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/mentors"
                    className="link link-hover inline-flex items-center gap-1.5 pt-1 font-mono text-xs text-base-content/75"
                  >
                    <span>Read Devon &amp; Tomas&apos;s exam pass breakdown</span>
                    <ArrowRight className="size-3" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 lg:col-span-8">
              {PRICING_FAQS.map((item, index) => (
                <div
                  key={item.id}
                  className="collapse collapse-plus border border-base-300 bg-base-100"
                >
                  <input
                    type="radio"
                    name="oscp-pricing-faq"
                    aria-label={item.question}
                    defaultChecked={index === 0}
                  />
                  <div className="collapse-title flex flex-wrap items-center gap-2.5 pr-10 text-base font-semibold text-base-content">
                    <span className="font-mono text-xs text-base-content/55">{item.code}</span>
                    <span>{item.question}</span>
                    {item.emphasisBadge && (
                      <span className="badge badge-xs badge-error font-mono">
                        {item.emphasisBadge}
                      </span>
                    )}
                  </div>
                  <div className="collapse-content text-sm leading-relaxed text-base-content/85">
                    <p className="border-t border-base-300 pt-3">{item.answer}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
