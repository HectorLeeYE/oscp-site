import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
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
  Copy,
  FileText,
  Layers,
  Send,
  ShieldCheck,
  Target,
  Terminal,
  Users,
  Wrench,
} from 'lucide-react';
import { MENTORS, TUTORING_PACKAGES } from '../data/siteData';

type TrackId = 'diagnostic' | 'single-bench' | 'exam-sprint' | 'zero-to-pass';
type MentorPreference = 'any' | 'devon' | 'tomas';

interface BookingTrackOption {
  id: TrackId;
  name: string;
  tag: string;
  priceUsd: number;
  billingLabel: string;
  cadence: string;
  summary: string;
}

interface SampleTimeSlot {
  id: string;
  mentorId: 'devon' | 'tomas';
  mentorName: string;
  dayLabel: string;
  dateLabel: string;
  timeRange: string;
  timezone: string;
  seatNote: string;
}

interface ValidationErrors {
  slot?: string;
  fullName?: string;
  email?: string;
  boxesCompleted?: string;
  blockers?: string;
}

interface ConfirmedReceipt {
  referenceId: string;
  submittedAt: string;
  track: BookingTrackOption;
  mentorLabel: string;
  mentorWindow: string;
  slot: SampleTimeSlot;
  fullName: string;
  email: string;
  examWindow: string;
  boxesCompleted: number;
  blockers: string[];
  labNotes: string;
}

const SAMPLE_SLOTS: SampleTimeSlot[] = [
  {
    id: 'slot-devon-1',
    mentorId: 'devon',
    mentorName: 'Devon Park',
    dayLabel: 'TUE',
    dateLabel: '12 May 2026',
    timeRange: '18:30 – 18:50',
    timezone: 'UTC-5',
    seatNote: 'AD & Windows focus',
  },
  {
    id: 'slot-tomas-1',
    mentorId: 'tomas',
    mentorName: 'Tomas Herrera',
    dayLabel: 'WED',
    dateLabel: '13 May 2026',
    timeRange: '18:00 – 18:20',
    timezone: 'UTC+1',
    seatNote: 'Web & Linux focus',
  },
  {
    id: 'slot-devon-2',
    mentorId: 'devon',
    mentorName: 'Devon Park',
    dayLabel: 'THU',
    dateLabel: '14 May 2026',
    timeRange: '19:30 – 19:50',
    timezone: 'UTC-5',
    seatNote: 'Evening US East slot',
  },
  {
    id: 'slot-tomas-2',
    mentorId: 'tomas',
    mentorName: 'Tomas Herrera',
    dayLabel: 'FRI',
    dateLabel: '15 May 2026',
    timeRange: '17:30 – 17:50',
    timezone: 'UTC+1',
    seatNote: 'Report & PrivEsc triage',
  },
  {
    id: 'slot-devon-3',
    mentorId: 'devon',
    mentorName: 'Devon Park',
    dayLabel: 'SAT',
    dateLabel: '16 May 2026',
    timeRange: '14:00 – 14:20',
    timezone: 'UTC-5',
    seatNote: 'Weekend diagnostic',
  },
  {
    id: 'slot-tomas-3',
    mentorId: 'tomas',
    mentorName: 'Tomas Herrera',
    dayLabel: 'SUN',
    dateLabel: '17 May 2026',
    timeRange: '19:00 – 19:20',
    timezone: 'UTC+1',
    seatNote: 'Weekend EU evening',
  },
];

const EXAM_WINDOW_OPTIONS = [
  'Within 30 days (Exam date booked)',
  '30–60 days (Scheduling soon)',
  '60–90 days (Building lab reps)',
  '90+ days / Retake planning',
  'Not scheduled yet — gauging readiness',
] as const;

const BLOCKER_OPTIONS = [
  {
    id: 'Active Directory Pivoting',
    label: 'Active Directory Pivoting',
    detail: 'Ligolo-ng tunnels, BloodHound triage, lateral hashes',
  },
  {
    id: 'Windows PrivEsc',
    label: 'Windows PrivEsc',
    detail: 'Service binaries, token abuse, WinPEAS signal filtering',
  },
  {
    id: 'Linux PrivEsc',
    label: 'Linux PrivEsc',
    detail: 'Capabilities, cron jobs, SUID, pspy process tracing',
  },
  {
    id: 'Web Footholds',
    label: 'Web Footholds',
    detail: 'Manual fuzzing, Burp workflows, exploit script fixes',
  },
  {
    id: '24h Pacing / Report',
    label: '24h Pacing / Report',
    detail: 'Exam clock blocks, rabbit-hole resets, proof screenshots',
  },
] as const;

const DIAGNOSTIC_CALL_AGENDA = [
  {
    step: '01',
    title: '5-minute lab history & note audit',
    detail: 'Walk through your recent Proving Grounds or HTB boxes and how you track loot.',
  },
  {
    step: '02',
    title: 'Pinpoint your highest-leverage exam gap',
    detail: 'Identify whether AD pivoting, PrivEsc triage, or foothold speed costs you points.',
  },
  {
    step: '03',
    title: 'Map a realistic target schedule',
    detail: 'Align weekly study blocks to your booked or target OSCP exam date.',
  },
  {
    step: '04',
    title: 'Direct fit recommendation — zero hard sell',
    detail: 'Leave with 3 curated practice boxes even if you decide to self-study.',
  },
] as const;

function resolveInitialTrack(param: string | null): TrackId {
  const normalized = (param ?? '').trim().toLowerCase();
  if (normalized === 'single-bench' || normalized === 'single' || normalized === 'pairing') {
    return 'single-bench';
  }
  if (normalized === 'exam-sprint' || normalized === 'sprint' || normalized === '4-week') {
    return 'exam-sprint';
  }
  if (normalized === 'zero-to-pass' || normalized === 'full' || normalized === '8-week') {
    return 'zero-to-pass';
  }
  return 'diagnostic';
}

function resolveInitialMentor(param: string | null): MentorPreference {
  const normalized = (param ?? '').trim().toLowerCase();
  if (normalized === 'devon' || normalized === 'devon-park') {
    return 'devon';
  }
  if (normalized === 'tomas' || normalized === 'tomas-herrera') {
    return 'tomas';
  }
  return 'any';
}

function generateBookingReference(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `BS-2026-${suffix}`;
}

export function BookingPage() {
  const [searchParams] = useSearchParams();
  const packageParam = searchParams.get('package');
  const mentorParam = searchParams.get('mentor');

  const trackOptions = useMemo<BookingTrackOption[]>(() => {
    const diagnosticOption: BookingTrackOption = {
      id: 'diagnostic',
      name: 'Free 20-Min Readiness Diagnostic',
      tag: 'START HERE · $0',
      priceUsd: 0,
      billingLabel: '20-min live intake',
      cadence: '1 live 20-min screen-share gap check',
      summary: 'Review your current lab reps, exam window, and top blocker before choosing any paid track.',
    };

    const packageOptions: BookingTrackOption[] = TUTORING_PACKAGES.map((pkg) => ({
      id: pkg.id as TrackId,
      name: pkg.name,
      tag: pkg.tag,
      priceUsd: pkg.priceUsd,
      billingLabel: pkg.billingLabel,
      cadence: pkg.cadence,
      summary: pkg.bestFor,
    }));

    return [diagnosticOption, ...packageOptions];
  }, []);

  const devon = MENTORS.find((m) => m.id === 'devon') ?? MENTORS[0];
  const tomas = MENTORS.find((m) => m.id === 'tomas') ?? MENTORS[1];

  const [selectedTrackId, setSelectedTrackId] = useState<TrackId>(() =>
    resolveInitialTrack(packageParam)
  );
  const [mentorPreference, setMentorPreference] = useState<MentorPreference>(() =>
    resolveInitialMentor(mentorParam)
  );
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [slotResetNotice, setSlotResetNotice] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [examWindow, setExamWindow] = useState<string>(EXAM_WINDOW_OPTIONS[1]);
  const [boxesCompleted, setBoxesCompleted] = useState<string>('25');
  const [selectedBlockers, setSelectedBlockers] = useState<string[]>([
    'Active Directory Pivoting',
  ]);
  const [labNotes, setLabNotes] = useState('');

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [hasSubmittedOnce, setHasSubmittedOnce] = useState(false);
  const [confirmedReceipt, setConfirmedReceipt] = useState<ConfirmedReceipt | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const errorSummaryRef = useRef<HTMLDivElement | null>(null);

  // Sync URL query params if user navigates directly from /pricing or /mentors
  useEffect(() => {
    if (packageParam) {
      setSelectedTrackId(resolveInitialTrack(packageParam));
    }
  }, [packageParam]);

  useEffect(() => {
    if (mentorParam) {
      const nextMentor = resolveInitialMentor(mentorParam);
      setMentorPreference(nextMentor);
    }
  }, [mentorParam]);

  const filteredSlots = useMemo(() => {
    if (mentorPreference === 'any') {
      return SAMPLE_SLOTS;
    }
    return SAMPLE_SLOTS.filter((slot) => slot.mentorId === mentorPreference);
  }, [mentorPreference]);

  const selectedTrack =
    trackOptions.find((t) => t.id === selectedTrackId) ?? trackOptions[0];

  const selectedSlot = filteredSlots.find((s) => s.id === selectedSlotId) ?? null;

  const mentorMeta = useMemo(() => {
    if (mentorPreference === 'devon') {
      return {
        label: `${devon.name} — AD & Windows`,
        window: `${devon.timezone} · Evenings 18:00–22:30`,
      };
    }
    if (mentorPreference === 'tomas') {
      return {
        label: `${tomas.name} — Web, Linux & Report`,
        window: `${tomas.timezone} · Evenings 17:00–21:30`,
      };
    }
    return {
      label: 'First Available (Devon or Tomas)',
      window: `${devon.timezone} & ${tomas.timezone} windows`,
    };
  }, [devon.name, devon.timezone, mentorPreference, tomas.name, tomas.timezone]);

  const handleMentorChange = (nextMentor: MentorPreference) => {
    setMentorPreference(nextMentor);
    if (selectedSlotId) {
      const currentSlot = SAMPLE_SLOTS.find((s) => s.id === selectedSlotId);
      if (currentSlot && nextMentor !== 'any' && currentSlot.mentorId !== nextMentor) {
        setSelectedSlotId('');
        const targetMentorName = nextMentor === 'devon' ? devon.name : tomas.name;
        setSlotResetNotice(
          `Previous slot (${currentSlot.dateLabel} with ${currentSlot.mentorName}) was cleared because you switched to ${targetMentorName}. Select an open window below.`
        );
        return;
      }
    }
    setSlotResetNotice(null);
  };

  const handleSlotSelect = (slotId: string) => {
    setSelectedSlotId(slotId);
    setSlotResetNotice(null);
    if (errors.slot) {
      setErrors((prev) => ({ ...prev, slot: undefined }));
    }
  };

  const toggleBlocker = (blockerId: string) => {
    setSelectedBlockers((prev) => {
      const next = prev.includes(blockerId)
        ? prev.filter((item) => item !== blockerId)
        : [...prev, blockerId];
      if (next.length > 0 && errors.blockers) {
        setErrors((curr) => ({ ...curr, blockers: undefined }));
      }
      return next;
    });
  };

  const validateForm = (): ValidationErrors => {
    const nextErrors: ValidationErrors = {};

    if (!selectedSlot) {
      nextErrors.slot = 'Select one available sample time slot to hold for your intake call.';
    }
    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Enter your full name (at least 2 characters).';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address so we know where to send session notes.';
    }
    const parsedBoxes = Number(boxesCompleted);
    if (
      boxesCompleted.trim() === '' ||
      Number.isNaN(parsedBoxes) ||
      !Number.isInteger(parsedBoxes) ||
      parsedBoxes < 0 ||
      parsedBoxes > 999
    ) {
      nextErrors.boxesCompleted = 'Enter a whole number between 0 and 999 practice boxes.';
    }
    if (selectedBlockers.length === 0) {
      nextErrors.blockers = 'Select at least one OSCP blocker so your mentor can prep relevant drills.';
    }

    return nextErrors;
  };

  // Live readiness metrics for Steps + Dossier Progress bar
  const step1Complete = Boolean(selectedTrack && mentorPreference);
  const step2Complete = Boolean(selectedSlot);
  const isProfileValidNow =
    fullName.trim().length >= 2 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
    selectedBlockers.length >= 1 &&
    boxesCompleted.trim() !== '' &&
    !Number.isNaN(Number(boxesCompleted)) &&
    Number(boxesCompleted) >= 0;

  const readinessCheckCount =
    (step1Complete ? 1 : 0) +
    (step2Complete ? 1 : 0) +
    (fullName.trim().length >= 2 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? 1 : 0) +
    (selectedBlockers.length >= 1 ? 1 : 0);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmittedOnce(true);

    const validationResult = validateForm();
    setErrors(validationResult);

    if (Object.keys(validationResult).length > 0 || !selectedSlot) {
      requestAnimationFrame(() => {
        errorSummaryRef.current?.focus();
      });
      return;
    }

    const receipt: ConfirmedReceipt = {
      referenceId: generateBookingReference(),
      submittedAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      track: selectedTrack,
      mentorLabel: mentorMeta.label,
      mentorWindow: mentorMeta.window,
      slot: selectedSlot,
      fullName: fullName.trim(),
      email: email.trim(),
      examWindow,
      boxesCompleted: Number(boxesCompleted),
      blockers: [...selectedBlockers],
      labNotes: labNotes.trim(),
    };

    setConfirmedReceipt(receipt);
    setCopiedRef(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetForm = () => {
    setSelectedTrackId('diagnostic');
    setMentorPreference('any');
    setSelectedSlotId('');
    setSlotResetNotice(null);
    setFullName('');
    setEmail('');
    setExamWindow(EXAM_WINDOW_OPTIONS[1]);
    setBoxesCompleted('25');
    setSelectedBlockers(['Active Directory Pivoting']);
    setLabNotes('');
    setErrors({});
    setHasSubmittedOnce(false);
  };

  const handleCopyReference = async () => {
    if (!confirmedReceipt) return;
    try {
      await navigator.clipboard.writeText(confirmedReceipt.referenceId);
      setCopiedRef(true);
    } catch {
      setCopiedRef(true);
    }
  };

  const errorEntries = Object.entries(errors).filter(
    (entry): entry is [keyof ValidationErrors, string] => Boolean(entry[1])
  );

  // Confirmation Receipt State
  if (confirmedReceipt) {
    return (
      <div className="bg-base-100 text-base-content">
        {/* Top Utility Breadcrumb Strip */}
        <div className="border-b border-base-300 bg-base-200/70">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <div className="breadcrumbs py-0 font-mono text-xs text-base-content/75">
              <ul>
                <li>
                  <Link to="/">Overview</Link>
                </li>
                <li>
                  <button
                    type="button"
                    className="link link-hover"
                    onClick={() => setConfirmedReceipt(null)}
                  >
                    Booking Workbench
                  </button>
                </li>
                <li className="text-base-content">Receipt {confirmedReceipt.referenceId}</li>
              </ul>
            </div>
            <span className="badge badge-sm badge-soft badge-success font-mono">
              PREVIEW RESERVED
            </span>
          </div>
        </div>

        <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
          {/* Header Row */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-base-300 pb-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-display text-2xl tracking-tight text-base-content sm:text-3xl">
                  BOOKING RECEIPT CONFIRMED
                </h1>
                <span className="badge badge-sm badge-soft badge-success font-mono tabular-nums">
                  REF: {confirmedReceipt.referenceId}
                </span>
              </div>
              <p className="max-w-2xl text-sm leading-relaxed text-base-content/80">
                Your readiness intake dossier has been logged in this frontend booking preview.
                Review your reserved sample slot and pre-call checklist below, or reopen the form to
                adjust any field without losing your entries.
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyReference}
              className="btn btn-sm btn-outline font-mono"
            >
              {copiedRef ? (
                <>
                  <Check className="size-3.5 text-success" aria-hidden="true" />
                  <span>Copied {confirmedReceipt.referenceId}</span>
                </>
              ) : (
                <>
                  <Copy className="size-3.5" aria-hidden="true" />
                  <span>Copy Ref ID</span>
                </>
              )}
            </button>
          </div>

          {/* Preview & Zero-Charge Notice */}
          <div className="mt-6 space-y-3">
            <div role="alert" className="alert alert-success alert-soft border border-success/40">
              <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
              <div className="space-y-0.5 text-sm">
                <p className="font-semibold">
                  Sample slot held for {confirmedReceipt.slot.dayLabel},{' '}
                  {confirmedReceipt.slot.dateLabel} at {confirmedReceipt.slot.timeRange}{' '}
                  {confirmedReceipt.slot.timezone} with {confirmedReceipt.slot.mentorName}.
                </p>
                <p className="font-mono text-xs opacity-85">
                  Logged at {confirmedReceipt.submittedAt} · Reference{' '}
                  <span className="tabular-nums">{confirmedReceipt.referenceId}</span>
                </p>
              </div>
            </div>

            <div role="alert" className="alert alert-info alert-soft border border-info/40">
              <ShieldCheck className="size-5 shrink-0" aria-hidden="true" />
              <div className="text-sm">
                <span className="font-semibold">Frontend booking preview:</span> No payment has
                been charged and no automated email or calendar invite was dispatched. Paid
                mentorship packages are only invoiced after your free 20-minute diagnostic call.
              </div>
            </div>
          </div>

          {/* Structured Receipt Grid */}
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left 7: Dossier Breakdown */}
            <div className="card card-border border-base-300 bg-base-200 lg:col-span-7">
              <div className="card-body gap-5 p-6">
                <div className="flex items-center justify-between border-b border-base-300 pb-3">
                  <h2 className="card-title font-display text-base tracking-tight">
                    WORKSTATION INTAKE SUMMARY
                  </h2>
                  <span className="font-mono text-xs text-base-content/70 tabular-nums">
                    {confirmedReceipt.referenceId}
                  </span>
                </div>

                <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                  <div className="border border-base-300 bg-base-100 p-3.5">
                    <dt className="font-mono text-xs text-base-content/65">SELECTED TRACK</dt>
                    <dd className="mt-1 font-semibold text-base-content">
                      {confirmedReceipt.track.name}
                    </dd>
                    <dd className="mt-0.5 font-mono text-xs text-base-content/70">
                      {confirmedReceipt.track.cadence}
                    </dd>
                  </div>

                  <div className="border border-base-300 bg-base-100 p-3.5">
                    <dt className="font-mono text-xs text-base-content/65">ESTIMATED FEE</dt>
                    <dd className="mt-1 font-display text-xl text-base-content tabular-nums">
                      ${confirmedReceipt.track.priceUsd}
                      <span className="ml-2 font-mono text-xs text-base-content/70">
                        USD ({confirmedReceipt.track.billingLabel})
                      </span>
                    </dd>
                    <dd className="mt-0.5 font-mono text-xs text-success">
                      Due today: $0 (diagnostic first)
                    </dd>
                  </div>

                  <div className="border border-base-300 bg-base-100 p-3.5">
                    <dt className="font-mono text-xs text-base-content/65">ASSIGNED MENTOR</dt>
                    <dd className="mt-1 font-semibold text-base-content">
                      {confirmedReceipt.slot.mentorName}
                    </dd>
                    <dd className="mt-0.5 font-mono text-xs text-base-content/70">
                      Preference: {confirmedReceipt.mentorLabel}
                    </dd>
                  </div>

                  <div className="border border-base-300 bg-base-100 p-3.5">
                    <dt className="font-mono text-xs text-base-content/65">SAMPLE TIME SLOT</dt>
                    <dd className="mt-1 font-semibold text-base-content tabular-nums">
                      {confirmedReceipt.slot.dayLabel}, {confirmedReceipt.slot.dateLabel}
                    </dd>
                    <dd className="mt-0.5 font-mono text-xs text-base-content/80 tabular-nums">
                      {confirmedReceipt.slot.timeRange} ({confirmedReceipt.slot.timezone})
                    </dd>
                  </div>
                </dl>

                <div className="divider my-0 font-mono text-xs text-base-content/60">
                  CANDIDATE PROFILE
                </div>

                <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="font-mono text-xs text-base-content/65">CANDIDATE</dt>
                    <dd className="mt-0.5 font-medium text-base-content">
                      {confirmedReceipt.fullName}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-xs text-base-content/65">CONTACT EMAIL</dt>
                    <dd className="mt-0.5 font-mono text-xs text-base-content">
                      {confirmedReceipt.email}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-xs text-base-content/65">TARGET EXAM WINDOW</dt>
                    <dd className="mt-0.5 text-base-content">{confirmedReceipt.examWindow}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-xs text-base-content/65">
                      PRACTICE BOXES LOGGED
                    </dt>
                    <dd className="mt-0.5 font-mono text-sm text-base-content tabular-nums">
                      {confirmedReceipt.boxesCompleted} boxes (PG / HTB / Challenge Labs)
                    </dd>
                  </div>
                </dl>

                <div>
                  <div className="font-mono text-xs text-base-content/65">REPORTED BLOCKERS</div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {confirmedReceipt.blockers.map((blocker) => (
                      <span
                        key={blocker}
                        className="badge badge-sm badge-ghost border border-base-300 font-mono"
                      >
                        {blocker}
                      </span>
                    ))}
                  </div>
                </div>

                {confirmedReceipt.labNotes ? (
                  <div className="border border-base-300 bg-base-100 p-3.5">
                    <div className="font-mono text-xs text-base-content/65">LAB NOTES</div>
                    <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-base-content/85">
                      {confirmedReceipt.labNotes}
                    </p>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Right 5: Pre-call Prep & Next Routes */}
            <div className="space-y-6 lg:col-span-5">
              <div className="card card-border border-base-300 bg-base-200">
                <div className="card-body gap-4 p-6">
                  <h2 className="card-title font-display text-base tracking-tight">
                    BEFORE YOUR 20-MIN CALL
                  </h2>
                  <ul className="space-y-3 text-sm text-base-content/85">
                    <li className="flex items-start gap-2.5">
                      <Terminal
                        className="mt-0.5 size-4 shrink-0 text-base-content/75"
                        aria-hidden="true"
                      />
                      <span>
                        Keep 1 recent Proving Grounds or HTB box in mind where you stalled past 45
                        minutes.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <FileText
                        className="mt-0.5 size-4 shrink-0 text-base-content/75"
                        aria-hidden="true"
                      />
                      <span>
                        Have your current note vault (Obsidian, CherryTree, or Markdown) open if you
                        want quick feedback on proof hygiene.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Clock className="mt-0.5 size-4 shrink-0 text-base-content/75" aria-hidden="true" />
                      <span>
                        Need to switch windows? Rescheduling is free up to 12 hours before the
                        session.
                      </span>
                    </li>
                  </ul>

                  <div className="divider my-1" />

                  <div className="flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => setConfirmedReceipt(null)}
                      className="btn btn-primary w-full font-mono"
                    >
                      <Wrench className="size-4" aria-hidden="true" />
                      <span>Edit Booking Details</span>
                    </button>

                    <Link to="/curriculum" className="btn btn-sm btn-outline w-full font-mono">
                      <BookOpen className="size-3.5" aria-hidden="true" />
                      <span>Review 5-Phase Curriculum</span>
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>

                    <Link to="/" className="btn btn-sm btn-ghost w-full font-mono">
                      <span>Return to Overview</span>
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

  return (
    <div className="bg-base-100 text-base-content">
      {/* Top Workstation Breadcrumb & Telemetry Bar */}
      <div className="border-b border-base-300 bg-base-200/70">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="breadcrumbs py-0 font-mono text-xs text-base-content/75">
            <ul>
              <li>
                <Link to="/">Overview</Link>
              </li>
              <li>
                <Link to="/pricing">Packages</Link>
              </li>
              <li className="text-base-content">Readiness Intake &amp; Booking</li>
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-base-content/75">
            <span className="status status-success status-sm" aria-hidden="true" />
            <span className="tabular-nums">6 SAMPLE SLOTS OPEN</span>
            <span aria-hidden="true">·</span>
            <span>$0 DUE TODAY</span>
          </div>
        </div>
      </div>

      {/* Page Header Band — Retro Computing Subtle Grid Texture */}
      <section className="border-b border-base-300 bg-base-200/40 bg-[radial-gradient(color-mix(in_oklab,var(--color-base-content)_10%,transparent)_1px,transparent_1px)] bg-[length:16px_16px]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-display text-2xl leading-tight tracking-tight text-base-content sm:text-3xl lg:text-4xl">
                  BOOK YOUR OSCP READINESS BENCH
                </h1>
                <span className="badge badge-sm badge-ghost border border-base-300 font-mono">
                  ROUTE 05 · INTAKE
                </span>
              </div>
              <p className="text-sm leading-relaxed text-base-content/80 sm:text-base">
                Every student starts with a free 20-minute screen-share diagnostic with Devon Park
                or Tomas Herrera. Pick your target track, choose an open mentor timezone window, and
                flag the exam blockers slowing your lab reps.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 border border-base-300 bg-base-100 px-4 py-3 font-mono text-xs">
              <div className="flex items-center gap-2">
                <Clock className="size-4 text-base-content/75" aria-hidden="true" />
                <div>
                  <div className="text-base-content">DEVON · UTC-5</div>
                  <div className="text-base-content/65">AD &amp; Windows</div>
                </div>
              </div>
              <div className="divider divider-horizontal mx-0" />
              <div className="flex items-center gap-2">
                <Clock className="size-4 text-base-content/75" aria-hidden="true" />
                <div>
                  <div className="text-base-content">TOMAS · UTC+1</div>
                  <div className="text-base-content/65">Web, Linux &amp; Report</div>
                </div>
              </div>
            </div>
          </div>

          {/* 3-Stage Workstation Progress Steps */}
          <div className="mt-6 border border-base-300 bg-base-100 p-4">
            <ul
              aria-label="Booking progress stages"
              className="steps steps-vertical sm:steps-horizontal w-full font-mono text-xs"
            >
              <li
                data-content={step1Complete ? '✓' : '01'}
                className={step1Complete ? 'step step-secondary' : 'step'}
              >
                01 Track &amp; Mentor
              </li>
              <li
                data-content={step2Complete ? '✓' : '02'}
                className={step2Complete ? 'step step-secondary' : 'step'}
              >
                02 Time Slot
              </li>
              <li
                data-content={isProfileValidNow ? '✓' : '03'}
                className={isProfileValidNow ? 'step step-success' : 'step'}
              >
                03 Lab Profile
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Main Asymmetric 12-Column Booking Workstation */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* LEFT 7 COLUMNS: Structured Multi-Section Intake Form */}
          <form
            noValidate
            onSubmit={handleSubmit}
            className="min-w-0 space-y-8 lg:col-span-7"
            aria-label="OSCP tutoring booking and readiness intake form"
          >
            {/* Accessible Validation Error Summary */}
            {hasSubmittedOnce && errorEntries.length > 0 ? (
              <div
                ref={errorSummaryRef}
                tabIndex={-1}
                role="alert"
                className="alert alert-error alert-soft border border-error/50 focus:outline-2 focus:outline-offset-2 focus:outline-error"
              >
                <AlertTriangle className="size-5 shrink-0" aria-hidden="true" />
                <div className="w-full space-y-2">
                  <div className="font-mono text-xs font-semibold uppercase tracking-wide">
                    Intake incomplete — resolve {errorEntries.length}{' '}
                    {errorEntries.length === 1 ? 'field' : 'fields'} to confirm preview
                  </div>
                  <ul className="space-y-1 text-sm">
                    {errorEntries.map(([fieldKey, message]) => (
                      <li key={fieldKey} className="flex items-start gap-1.5">
                        <ChevronRight className="mt-1 size-3.5 shrink-0" aria-hidden="true" />
                        <span>{message}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}

            {/* STAGE 01: Track Selection & Mentor Preference */}
            <div className="space-y-6 border border-base-300 bg-base-200 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 pb-4">
                <h2 className="flex items-center gap-2.5 font-display text-lg tracking-tight text-base-content">
                  <Layers className="size-4 text-base-content/80" aria-hidden="true" />
                  <span>01 · SELECT TRACK &amp; MENTOR</span>
                </h2>
                <span className="badge badge-sm badge-ghost border border-base-300 font-mono">
                  STEP 1 OF 3
                </span>
              </div>

              {/* Track Selection Radio Fieldset */}
              <fieldset className="fieldset grid-cols-1 min-w-0 w-full gap-3 p-0">
                <legend className="fieldset-legend max-w-full whitespace-normal font-mono text-xs uppercase tracking-wide text-base-content">
                  Mentorship Track (Diagnostic Call Is Always Free First)
                </legend>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {trackOptions.map((track) => {
                    const isSelected = selectedTrackId === track.id;
                    return (
                      <label
                        key={track.id}
                        htmlFor={`track-${track.id}`}
                        className={
                          isSelected
                            ? 'flex cursor-pointer flex-col justify-between gap-3 border border-base-content bg-base-100 p-4 transition-colors'
                            : 'flex cursor-pointer flex-col justify-between gap-3 border border-base-300 bg-base-100/60 p-4 transition-colors hover:border-base-content/40'
                        }
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <input
                                id={`track-${track.id}`}
                                type="radio"
                                name="booking-track"
                                value={track.id}
                                checked={isSelected}
                                onChange={() => setSelectedTrackId(track.id)}
                                className="radio radio-sm"
                              />
                              <span className="font-semibold text-sm text-base-content">
                                {track.name}
                              </span>
                            </div>
                          </div>
                          <p className="text-xs leading-relaxed text-base-content/75">
                            {track.summary}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-base-300 pt-2.5">
                          <div className="flex items-baseline gap-1.5">
                            <span className="font-display text-lg text-base-content tabular-nums">
                              ${track.priceUsd}
                            </span>
                            <span className="font-mono text-xs text-base-content/65">
                              {track.billingLabel}
                            </span>
                          </div>
                          {isSelected ? (
                            <span className="badge badge-sm badge-soft font-mono">
                              <Check className="size-3" aria-hidden="true" />
                              Selected
                            </span>
                          ) : (
                            <span className="badge badge-sm badge-ghost font-mono">
                              {track.tag}
                            </span>
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="divider my-1" />

              {/* Mentor Preference Radio Fieldset */}
              <fieldset className="fieldset grid-cols-1 min-w-0 w-full gap-3 p-0">
                <legend className="fieldset-legend max-w-full whitespace-normal font-mono text-xs uppercase tracking-wide text-base-content">
                  Mentor Preference &amp; Timezone Window
                </legend>
                <div className="grid grid-cols-1 gap-3">
                  {[
                    {
                      id: 'any' as MentorPreference,
                      title: 'First Available (Devon or Tomas)',
                      meta: 'All 6 open windows · UTC-5 & UTC+1',
                      detail:
                        'Fastest diagnostic slot — we still split paid sprints across both mentors by specialty.',
                    },
                    {
                      id: 'devon' as MentorPreference,
                      title: `${devon.name} — AD & Windows (${devon.timezone})`,
                      meta: `${devon.examScore} · ${devon.workstationTag}`,
                      detail:
                        'Best if Active Directory 40-pt chains, Ligolo-ng pivoting, or Windows PrivEsc is your main blocker.',
                    },
                    {
                      id: 'tomas' as MentorPreference,
                      title: `${tomas.name} — Web, Linux & Report (${tomas.timezone})`,
                      meta: `${tomas.examScore} · ${tomas.workstationTag}`,
                      detail:
                        'Best if web footholds, exploit modification, Linux PrivEsc, or report hygiene is holding you back.',
                    },
                  ].map((option) => {
                    const isSelected = mentorPreference === option.id;
                    return (
                      <label
                        key={option.id}
                        htmlFor={`mentor-${option.id}`}
                        className={
                          isSelected
                            ? 'flex cursor-pointer items-start gap-3 border border-base-content bg-base-100 p-3.5 transition-colors'
                            : 'flex cursor-pointer items-start gap-3 border border-base-300 bg-base-100/60 p-3.5 transition-colors hover:border-base-content/40'
                        }
                      >
                        <input
                          id={`mentor-${option.id}`}
                          type="radio"
                          name="mentor-preference"
                          value={option.id}
                          checked={isSelected}
                          onChange={() => handleMentorChange(option.id)}
                          className="radio radio-sm mt-0.5"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-base-content">
                              {option.title}
                            </span>
                            {isSelected ? (
                              <span className="badge badge-sm badge-soft font-mono">
                                <Check className="size-3" aria-hidden="true" />
                                Active
                              </span>
                            ) : null}
                          </div>
                          <div className="font-mono text-xs text-base-content/70">
                            {option.meta}
                          </div>
                          <p className="text-xs leading-relaxed text-base-content/75">
                            {option.detail}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </div>

            {/* STAGE 02: Interactive Sample Slot Picker */}
            <div className="space-y-5 border border-base-300 bg-base-200 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 pb-4">
                <h2 className="flex items-center gap-2.5 font-display text-lg tracking-tight text-base-content">
                  <Calendar className="size-4 text-base-content/80" aria-hidden="true" />
                  <span>02 · CHOOSE SAMPLE TIME SLOT</span>
                </h2>
                <span className="badge badge-sm badge-ghost border border-base-300 font-mono tabular-nums">
                  {filteredSlots.length} {filteredSlots.length === 1 ? 'SLOT' : 'SLOTS'} MATCHED
                </span>
              </div>

              {slotResetNotice ? (
                <div role="status" className="alert alert-warning alert-soft border border-warning/40 text-xs">
                  <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
                  <span>{slotResetNotice}</span>
                </div>
              ) : null}

              <fieldset className="fieldset grid-cols-1 min-w-0 w-full gap-3 p-0" aria-describedby={errors.slot ? 'slot-error' : undefined}>
                <legend className="fieldset-legend max-w-full whitespace-normal font-mono text-xs uppercase tracking-wide text-base-content">
                  Upcoming 20-Min Sample Slots (Filtered by Mentor Timezone)
                </legend>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {filteredSlots.map((slot) => {
                    const isSelected = selectedSlotId === slot.id;
                    return (
                      <label
                        key={slot.id}
                        htmlFor={`slot-${slot.id}`}
                        className={
                          isSelected
                            ? 'flex cursor-pointer flex-col justify-between gap-2.5 border border-base-content bg-base-100 p-3.5 transition-colors'
                            : 'flex cursor-pointer flex-col justify-between gap-2.5 border border-base-300 bg-base-100/60 p-3.5 transition-colors hover:border-base-content/40'
                        }
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <input
                              id={`slot-${slot.id}`}
                              type="radio"
                              name="booking-slot"
                              value={slot.id}
                              checked={isSelected}
                              onChange={() => handleSlotSelect(slot.id)}
                              className="radio radio-sm"
                            />
                            <div>
                              <div className="font-mono text-xs font-semibold text-base-content tabular-nums">
                                {slot.dayLabel} · {slot.dateLabel}
                              </div>
                              <div className="font-mono text-sm font-semibold text-base-content tabular-nums">
                                {slot.timeRange}{' '}
                                <span className="text-xs text-base-content/75">{slot.timezone}</span>
                              </div>
                            </div>
                          </div>

                          {isSelected ? (
                            <span className="badge badge-sm badge-soft font-mono">
                              <Check className="size-3" aria-hidden="true" />
                              Held
                            </span>
                          ) : (
                            <span className="badge badge-sm badge-ghost font-mono">Open</span>
                          )}
                        </div>

                        <div className="flex items-center justify-between border-t border-base-300 pt-2 font-mono text-xs text-base-content/70">
                          <span className="flex items-center gap-1.5">
                            <Users className="size-3" aria-hidden="true" />
                            {slot.mentorName}
                          </span>
                          <span>{slot.seatNote}</span>
                        </div>
                      </label>
                    );
                  })}
                </div>

                {errors.slot ? (
                  <p id="slot-error" className="mt-1 flex items-center gap-1.5 font-mono text-xs text-error">
                    <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.slot}</span>
                  </p>
                ) : (
                  <p className="label whitespace-normal font-mono text-xs text-base-content/65">
                    Sample schedule slots shown for interactive booking preview.
                  </p>
                )}
              </fieldset>
            </div>

            {/* STAGE 03: Candidate Readiness Profile */}
            <div className="space-y-5 border border-base-300 bg-base-200 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 pb-4">
                <h2 className="flex items-center gap-2.5 font-display text-lg tracking-tight text-base-content">
                  <Target className="size-4 text-base-content/80" aria-hidden="true" />
                  <span>03 · CANDIDATE READINESS PROFILE</span>
                </h2>
                <span className="badge badge-sm badge-ghost border border-base-300 font-mono">
                  STEP 3 OF 3
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Full Name */}
                <fieldset className="fieldset grid-cols-1 min-w-0 w-full p-0">
                  <label className="label whitespace-normal font-mono text-xs text-base-content" htmlFor="candidate-name">
                    Full Name <span className="text-error">*</span>
                  </label>
                  <input
                    id="candidate-name"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                    }}
                    placeholder="e.g. Jordan Alvarez"
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? 'name-error' : undefined}
                    className={
                      errors.fullName
                        ? 'input input-sm input-error w-full bg-base-100'
                        : 'input input-sm w-full bg-base-100'
                    }
                  />
                  {errors.fullName ? (
                    <p id="name-error" className="mt-1 font-mono text-xs text-error">
                      {errors.fullName}
                    </p>
                  ) : null}
                </fieldset>

                {/* Email */}
                <fieldset className="fieldset grid-cols-1 min-w-0 w-full p-0">
                  <label className="label whitespace-normal font-mono text-xs text-base-content" htmlFor="candidate-email">
                    Email Address <span className="text-error">*</span>
                  </label>
                  <input
                    id="candidate-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="jordan@domain.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    className={
                      errors.email
                        ? 'input input-sm input-error w-full bg-base-100'
                        : 'input input-sm w-full bg-base-100'
                    }
                  />
                  {errors.email ? (
                    <p id="email-error" className="mt-1 font-mono text-xs text-error">
                      {errors.email}
                    </p>
                  ) : null}
                </fieldset>

                {/* Target OSCP Exam Window */}
                <fieldset className="fieldset grid-cols-1 min-w-0 w-full p-0">
                  <label className="label whitespace-normal font-mono text-xs text-base-content" htmlFor="exam-window">
                    Target OSCP Exam Window
                  </label>
                  <select
                    id="exam-window"
                    value={examWindow}
                    onChange={(e) => setExamWindow(e.target.value)}
                    className="select select-sm w-full bg-base-100"
                  >
                    {EXAM_WINDOW_OPTIONS.map((windowOption) => (
                      <option key={windowOption} value={windowOption}>
                        {windowOption}
                      </option>
                    ))}
                  </select>
                </fieldset>

                {/* Practice Boxes Completed */}
                <fieldset className="fieldset grid-cols-1 min-w-0 w-full p-0">
                  <label className="label whitespace-normal font-mono text-xs text-base-content" htmlFor="boxes-completed">
                    Practice Boxes Completed (PG / HTB)
                  </label>
                  <input
                    id="boxes-completed"
                    type="number"
                    min={0}
                    max={999}
                    step={1}
                    value={boxesCompleted}
                    onChange={(e) => {
                      setBoxesCompleted(e.target.value);
                      if (errors.boxesCompleted) {
                        setErrors((prev) => ({ ...prev, boxesCompleted: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(errors.boxesCompleted)}
                    aria-describedby={errors.boxesCompleted ? 'boxes-error' : 'boxes-hint'}
                    className={
                      errors.boxesCompleted
                        ? 'input input-sm input-error w-full bg-base-100 font-mono tabular-nums'
                        : 'input input-sm w-full bg-base-100 font-mono tabular-nums'
                    }
                  />
                  {errors.boxesCompleted ? (
                    <p id="boxes-error" className="mt-1 font-mono text-xs text-error">
                      {errors.boxesCompleted}
                    </p>
                  ) : (
                    <p id="boxes-hint" className="label whitespace-normal font-mono text-xs text-base-content/65">
                      Include Challenge Labs, Proving Grounds, and HTB boxes.
                    </p>
                  )}
                </fieldset>
              </div>

              {/* Biggest Blockers Checkbox Group */}
              <fieldset
                className="fieldset grid-cols-1 min-w-0 w-full gap-2.5 p-0"
                aria-describedby={errors.blockers ? 'blockers-error' : undefined}
              >
                <legend className="fieldset-legend max-w-full whitespace-normal font-mono text-xs uppercase tracking-wide text-base-content">
                  Biggest OSCP Blockers (Select at Least 1) <span className="text-error">*</span>
                </legend>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {BLOCKER_OPTIONS.map((blocker) => {
                    const isChecked = selectedBlockers.includes(blocker.id);
                    return (
                      <label
                        key={blocker.id}
                        htmlFor={`blocker-${blocker.id}`}
                        className={
                          isChecked
                            ? 'flex cursor-pointer items-start gap-2.5 border border-base-content bg-base-100 p-3 transition-colors'
                            : 'flex cursor-pointer items-start gap-2.5 border border-base-300 bg-base-100/60 p-3 transition-colors hover:border-base-content/40'
                        }
                      >
                        <input
                          id={`blocker-${blocker.id}`}
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleBlocker(blocker.id)}
                          className="checkbox checkbox-sm mt-0.5"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-base-content">
                            {blocker.label}
                          </div>
                          <div className="mt-0.5 text-xs text-base-content/65">
                            {blocker.detail}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
                {errors.blockers ? (
                  <p id="blockers-error" className="mt-1 flex items-center gap-1.5 font-mono text-xs text-error">
                    <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.blockers}</span>
                  </p>
                ) : null}
              </fieldset>

              {/* Brief Lab Notes */}
              <fieldset className="fieldset grid-cols-1 min-w-0 w-full p-0">
                <label className="label font-mono text-xs text-base-content" htmlFor="lab-notes">
                  Brief Lab Notes (Optional)
                </label>
                <textarea
                  id="lab-notes"
                  value={labNotes}
                  onChange={(e) => setLabNotes(e.target.value)}
                  rows={3}
                  placeholder="Share your last stuck box, prior attempt score (if retaking), or preferred tunneling tool (Ligolo-ng / Chisel)..."
                  className="textarea textarea-sm h-24 w-full bg-base-100 leading-relaxed"
                />
                <p className="label whitespace-normal font-mono text-xs text-base-content/65">
                  Reviewed by your mentor 10 minutes before the call.
                </p>
              </fieldset>

              <div className="divider my-1" />

              {/* Form Submit Bar */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-0.5 text-xs text-base-content/75">
                  <div className="font-mono font-semibold text-base-content">
                    $0 DUE TODAY · PREVIEW BOOKING
                  </div>
                  <p>No card required. Confirm your readiness slot first.</p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="btn btn-sm btn-ghost font-mono"
                  >
                    Reset Form
                  </button>
                  <button type="submit" className="btn btn-primary font-mono">
                    <Send className="size-4" aria-hidden="true" />
                    <span>Reserve Readiness Slot</span>
                  </button>
                </div>
              </div>
            </div>
          </form>

          {/* RIGHT 5 COLUMNS: Sticky Booking Summary Dossier */}
          <aside
            aria-label="Live booking summary dossier"
            className="min-w-0 space-y-6 lg:sticky lg:top-20 lg:col-span-5"
          >
            <div className="card card-border border-base-300 bg-base-200">
              <div className="card-body gap-4 p-5 sm:p-6">
                {/* Dossier Header */}
                <div className="flex items-start justify-between gap-3 border-b border-base-300 pb-4">
                  <div className="space-y-1">
                    <h2 className="card-title font-display text-base tracking-tight text-base-content">
                      BOOKING SUMMARY DOSSIER
                    </h2>
                    <div className="flex items-center gap-2 font-mono text-xs text-base-content/70">
                      <span className="status status-success status-sm" aria-hidden="true" />
                      <span>LIVE WORKBENCH SYNC</span>
                    </div>
                  </div>
                  <span className="badge badge-sm badge-ghost border border-base-300 font-mono tabular-nums">
                    {readinessCheckCount}/4 READY
                  </span>
                </div>

                {/* Progress Bar with Textual Interpretation */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-xs text-base-content/75">
                    <span>Intake checklist completion</span>
                    <span className="tabular-nums">{readinessCheckCount * 25}%</span>
                  </div>
                  <progress
                    className="progress w-full"
                    value={readinessCheckCount}
                    max={4}
                    aria-label="Booking intake checklist completion"
                  />
                </div>

                {/* Live Track + Fee Box */}
                <div className="border border-base-300 bg-base-100 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="font-mono text-xs text-base-content/65">SELECTED TRACK</div>
                      <div className="text-sm font-semibold text-base-content">
                        {selectedTrack.name}
                      </div>
                      <div className="font-mono text-xs text-base-content/70">
                        {selectedTrack.cadence}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-display text-2xl text-base-content tabular-nums">
                        ${selectedTrack.priceUsd}
                      </div>
                      <div className="font-mono text-xs text-base-content/65">
                        {selectedTrack.billingLabel}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-base-300 pt-2.5 font-mono text-xs">
                    <span className="text-base-content/70">DUE ON BOOKING</span>
                    <span className="font-semibold text-success tabular-nums">
                      $0 (DIAGNOSTIC FIRST)
                    </span>
                  </div>
                </div>

                {/* Live Mentor + Slot + Profile Rows */}
                <dl className="space-y-3 text-sm">
                  <div className="flex items-start justify-between gap-3 border-b border-base-300 pb-3">
                    <dt className="font-mono text-xs text-base-content/65">MENTOR WINDOW</dt>
                    <dd className="text-right">
                      <div className="font-medium text-base-content">{mentorMeta.label}</div>
                      <div className="font-mono text-xs text-base-content/70">
                        {mentorMeta.window}
                      </div>
                    </dd>
                  </div>

                  <div className="flex items-start justify-between gap-3 border-b border-base-300 pb-3">
                    <dt className="font-mono text-xs text-base-content/65">SELECTED SLOT</dt>
                    <dd className="text-right">
                      {selectedSlot ? (
                        <>
                          <div className="font-mono text-xs font-semibold text-base-content tabular-nums">
                            {selectedSlot.dayLabel}, {selectedSlot.dateLabel}
                          </div>
                          <div className="font-mono text-xs text-base-content/80 tabular-nums">
                            {selectedSlot.timeRange} {selectedSlot.timezone} ·{' '}
                            {selectedSlot.mentorName}
                          </div>
                        </>
                      ) : (
                        <span className="badge badge-sm badge-soft badge-warning font-mono">
                          Pick a slot in Step 02
                        </span>
                      )}
                    </dd>
                  </div>

                  <div className="flex items-start justify-between gap-3 border-b border-base-300 pb-3">
                    <dt className="font-mono text-xs text-base-content/65">EXAM HORIZON</dt>
                    <dd className="text-right text-xs text-base-content">{examWindow}</dd>
                  </div>

                  <div className="flex items-start justify-between gap-3 border-b border-base-300 pb-3">
                    <dt className="font-mono text-xs text-base-content/65">LAB REPS</dt>
                    <dd className="font-mono text-xs text-base-content tabular-nums">
                      {boxesCompleted.trim() === '' ? '0' : boxesCompleted} practice boxes
                    </dd>
                  </div>

                  <div className="space-y-2">
                    <dt className="font-mono text-xs text-base-content/65">
                      FLAGGED BLOCKERS ({selectedBlockers.length})
                    </dt>
                    <dd className="flex flex-wrap gap-1.5">
                      {selectedBlockers.length > 0 ? (
                        selectedBlockers.map((blocker) => (
                          <span
                            key={blocker}
                            className="badge badge-sm badge-ghost border border-base-300 font-mono"
                          >
                            {blocker}
                          </span>
                        ))
                      ) : (
                        <span className="font-mono text-xs text-error">
                          None selected yet (choose 1+)
                        </span>
                      )}
                    </dd>
                  </div>
                </dl>

                <div className="divider my-0 font-mono text-xs text-base-content/60">
                  20-MIN DIAGNOSTIC CALL
                </div>

                {/* What Happens Checklist */}
                <div className="space-y-3">
                  <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wide text-base-content">
                    <Terminal className="size-3.5 text-base-content/80" aria-hidden="true" />
                    <span>What happens on the 20-minute diagnostic call</span>
                  </h3>
                  <ul className="space-y-2.5">
                    {DIAGNOSTIC_CALL_AGENDA.map((item) => (
                      <li
                        key={item.step}
                        className="flex items-start gap-2.5 border border-base-300 bg-base-100/75 p-2.5"
                      >
                        <span className="font-mono text-xs font-semibold text-base-content/80 tabular-nums">
                          {item.step}
                        </span>
                        <div className="space-y-0.5">
                          <div className="text-xs font-semibold text-base-content">
                            {item.title}
                          </div>
                          <p className="text-xs leading-relaxed text-base-content/70">
                            {item.detail}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Policy & Cross-route Links */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-base-300 pt-3 font-mono text-xs text-base-content/70">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="size-3.5 text-success" aria-hidden="true" />
                    <span>Free reschedule · 12h notice</span>
                  </span>
                  <Link
                    to="/pricing"
                    className="link link-hover inline-flex items-center gap-1 text-base-content"
                  >
                    <span>Compare packages</span>
                    <ChevronRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
