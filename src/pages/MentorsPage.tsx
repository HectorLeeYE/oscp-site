import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Compass,
  Crosshair,
  FileText,
  KeyRound,
  Lock,
  Network,
  Server,
  ShieldCheck,
  Target,
  Terminal,
  Users,
  Wrench,
  Zap,
} from 'lucide-react';
import { MENTORS, SAMPLE_OUTCOMES, type MentorProfile } from '../data/siteData';

type BlockerId =
  | 'ad-pivoting'
  | 'windows-privesc'
  | 'web-footholds'
  | 'linux-privesc'
  | 'pacing-reporting';

interface BlockerOption {
  id: BlockerId;
  label: string;
  shortCode: string;
  lead: 'devon' | 'tomas' | 'both';
  leadLabel: string;
  examImpact: string;
  diagnosis: string;
  drillProtocol: string;
  sampleCommand: string;
  commandPrefix: string;
  bookingTargets: Array<{
    mentorId: 'devon' | 'tomas';
    ctaLabel: string;
    window: string;
  }>;
}

interface RunbookStep {
  hour: string;
  windowLabel: string;
  title: string;
  scoreCheckpoint: string;
  mentorLead: 'Devon Park' | 'Tomas Herrera' | 'Both Mentors';
  phaseTag: 'RECON' | 'AD-40' | 'STANDALONE' | 'AUDIT';
  objective: string;
  operatorRule: string;
  commandHint: string;
}

const BLOCKER_OPTIONS: BlockerOption[] = [
  {
    id: 'ad-pivoting',
    label: 'Active Directory & Pivoting',
    shortCode: 'BLK-01',
    lead: 'devon',
    leadLabel: 'Devon Park leads this bench',
    examImpact: '40 / 100 pts (mandatory chain)',
    diagnosis:
      'Candidates lose 4 to 6 hours fighting brittle proxychains configs or chasing BloodHound paths that require privileges they do not yet hold.',
    drillProtocol:
      'You drive the Kali VM while Devon times your Ligolo-ng double-pivot setup, sharpens your NetExec hash spraying, and forces clean credential looting before every jump.',
    sampleCommand: 'nxc smb 172.16.40.0/24 -u svc_backup -H <NTLM_HASH> --shares --local-auth',
    commandPrefix: 'kali',
    bookingTargets: [
      {
        mentorId: 'devon',
        ctaLabel: 'Book AD Diagnostic with Devon',
        window: 'UTC-5 · 18:00-22:30',
      },
    ],
  },
  {
    id: 'windows-privesc',
    label: 'Windows Privilege Escalation',
    shortCode: 'BLK-02',
    lead: 'devon',
    leadLabel: 'Devon Park leads this bench',
    examImpact: '10 pts per standalone + AD foothold jumps',
    diagnosis:
      'Blindly running WinPEAS dumps thousands of noisy lines while obvious service permissions, SeImpersonate tokens, or stored credentials sit ten commands away.',
    drillProtocol:
      'Devon walks you through a manual 8-command Windows triage card first, then pairs live on unquoted paths, weak service binaries, and Potato token abuse.',
    sampleCommand: 'whoami /priv && sc qc BackupSvc && icacls "C:\\Program Files\\BackupSvc\\agent.exe"',
    commandPrefix: 'win',
    bookingTargets: [
      {
        mentorId: 'devon',
        ctaLabel: 'Book Windows PrivEsc Call with Devon',
        window: 'UTC-5 · 18:00-22:30',
      },
    ],
  },
  {
    id: 'web-footholds',
    label: 'Web Footholds & Exploit Fixing',
    shortCode: 'BLK-03',
    lead: 'tomas',
    leadLabel: 'Tomas Herrera leads this bench',
    examImpact: 'Initial shells across 3 standalone hosts',
    diagnosis:
      'Public Exploit-DB scripts frequently fail out of the box because of hardcoded paths, Python 2/3 byte errors, or missed virtual-host headers during initial fuzzing.',
    drillProtocol:
      'Tomas pairs with you line-by-line in Burp Repeater and Python3 to adapt CVEs cleanly, test targeted wordlists with feroxbuster, and stabilize shells without resets.',
    sampleCommand: 'searchsploit -m php/webapps/49876.py && python3 -m py_compile 49876.py',
    commandPrefix: 'kali',
    bookingTargets: [
      {
        mentorId: 'tomas',
        ctaLabel: 'Book Web Foothold Call with Tomas',
        window: 'UTC+1 · 17:00-21:30',
      },
    ],
  },
  {
    id: 'linux-privesc',
    label: 'Linux PrivEsc & Enumeration',
    shortCode: 'BLK-04',
    lead: 'tomas',
    leadLabel: 'Tomas Herrera leads this bench',
    examImpact: '10 pts per Linux standalone root',
    diagnosis:
      'Tunnel-visioning on fake SUID binaries or outdated kernel exploits burns hours while a writable cron script, Linux capability, or internal localhost port sits unnoticed.',
    drillProtocol:
      'Tomas enforces a 12-minute manual Linux audit using pspy64, capability checks, and socket enumeration before you are allowed to touch any automated script.',
    sampleCommand: 'getcap -r / 2>/dev/null; sudo -l; ss -tulpn; ./pspy64 -pf -i 1000',
    commandPrefix: 'sh',
    bookingTargets: [
      {
        mentorId: 'tomas',
        ctaLabel: 'Book Linux PrivEsc Call with Tomas',
        window: 'UTC+1 · 17:00-21:30',
      },
    ],
  },
  {
    id: 'pacing-reporting',
    label: '24h Pacing & Report Writing',
    shortCode: 'BLK-05',
    lead: 'both',
    leadLabel: 'Both Devon & Tomas lead this bench',
    examImpact: 'Protects a 70+ pass from technical failure',
    diagnosis:
      'Strong operators still fail when adrenaline keeps them staring at a single dead-end port at hour 11 or when a missing IP/whoami proof invalidates an entire host.',
    drillProtocol:
      'Devon maps your 24-hour energy clock and reset triggers while Tomas red-pens your Markdown-to-PDF report template until every proof screenshot passes audit rules.',
    sampleCommand: 'ip a && whoami && hostname && cat /root/proof.txt',
    commandPrefix: 'root',
    bookingTargets: [
      {
        mentorId: 'devon',
        ctaLabel: 'Book Pacing Review with Devon',
        window: 'UTC-5 · 18:00-22:30',
      },
      {
        mentorId: 'tomas',
        ctaLabel: 'Book Report Audit with Tomas',
        window: 'UTC+1 · 17:00-21:30',
      },
    ],
  },
];

const RUNBOOK_STEPS: RunbookStep[] = [
  {
    hour: '00:00',
    windowLabel: '00:00 - 01:30',
    title: 'Recon Sweep',
    scoreCheckpoint: '0 / 100 pts · Map Built',
    mentorLead: 'Tomas Herrera',
    phaseTag: 'RECON',
    objective:
      'Fire two-stage TCP/UDP scans across all exam hosts simultaneously while building an Obsidian folder per IP so no output ever gets lost in scrollback.',
    operatorRule:
      'Do not exploit the first open web port you see. Finish full-port sweeps on every target before committing to an attack surface.',
    commandHint: 'nmap -sC -sV -p- --min-rate 2500 -oA scans/all_hosts -iL targets.txt',
  },
  {
    hour: '01:30',
    windowLabel: '01:30 - 05:00',
    title: 'AD Foothold & Ligolo Pivot',
    scoreCheckpoint: 'Initial AD Shell Active',
    mentorLead: 'Devon Park',
    phaseTag: 'AD-40',
    objective:
      'Attack the Active Directory entry point while your focus is sharpest. Land the foothold, dump local credentials/SAM/DPAPI, and stand up a clean Ligolo-ng route into the internal subnet.',
    operatorRule:
      'If a tunnel drops or takes more than 10 minutes to debug, tear it down and redeploy from your pre-tested Ligolo script.',
    commandHint: './proxy -selfcert -laddr 0.0.0.0:11601 && ip route add 172.16.40.0/24 dev ligolo',
  },
  {
    hour: '05:00',
    windowLabel: '05:00 - 07:00',
    title: 'Domain Admin 40pt Lock',
    scoreCheckpoint: '40 / 100 pts · AD Cleared',
    mentorLead: 'Devon Park',
    phaseTag: 'AD-40',
    objective:
      'Chain BloodHound shortest path, Kerberoasting, or ACL abuse to the Domain Controller. Immediately capture single-frame proof screenshots for every host in the AD set.',
    operatorRule:
      'Never leave the AD subnet until proof.txt, ipconfig, and whoami are verified on all AD machines and saved outside your Kali VM.',
    commandHint: 'nxc smb dc01.corp.local -u Administrator -H <DA_HASH> -x "whoami && ipconfig"',
  },
  {
    hour: '07:00',
    windowLabel: '07:00 - 12:00',
    title: 'Break & Standalone #1',
    scoreCheckpoint: '60 / 100 pts · 1 Box Away',
    mentorLead: 'Tomas Herrera',
    phaseTag: 'STANDALONE',
    objective:
      'Step away from the keyboard for 30 full minutes, eat real food, and review your recon notes on paper. Return fresh to crack the highest-signal standalone host from foothold to root.',
    operatorRule:
      'Enforce the 35-minute rabbit-hole kill switch: if a hypothesis produces zero new evidence in 35 minutes, pivot to the next standalone.',
    commandHint: 'feroxbuster -u http://192.168.x.x -w raft-medium-directories.txt -x php,bak,txt',
  },
  {
    hour: '12:00',
    windowLabel: '12:00 - 16:00',
    title: '70-Pt Pass Floor Hit',
    scoreCheckpoint: '70 - 80 / 100 pts · PASS FLOOR',
    mentorLead: 'Both Mentors',
    phaseTag: 'STANDALONE',
    objective:
      'Secure Standalone #2 user + root (or dual user footholds across Standalones #2 and #3) to cross the 70-point pass floor with margin for safety.',
    operatorRule:
      'Once at 70 points, slow down by 20%. Verify every local.txt and proof.txt hash in the OffSec control panel before chasing bonus points.',
    commandHint: 'cat /root/proof.txt && ip -br a && id',
  },
  {
    hour: '16:00',
    windowLabel: '16:00 - 23:45',
    title: 'Screenshot Audit & Sleep',
    scoreCheckpoint: 'Proofs Verified · 6h Sleep',
    mentorLead: 'Both Mentors',
    phaseTag: 'AUDIT',
    objective:
      'Walk through every exploitation step from scratch, revert any messy target if a screenshot is unclear, back up notes to two drives, and sleep for 6 hours before VPN cutoff.',
    operatorRule:
      'No hero all-nighters. Keep 90 minutes before VPN termination strictly for re-capturing any ambiguous privilege escalation screenshot.',
    commandHint: 'ls -lh ./evidence/screenshots/ && sha256sum ./evidence/notes-backup.tar.gz',
  },
  {
    hour: 'Day 2',
    windowLabel: '24h Report Window',
    title: 'Report Compilation',
    scoreCheckpoint: 'PDF Validated & Submitted',
    mentorLead: 'Tomas Herrera',
    phaseTag: 'AUDIT',
    objective:
      'Compile your structured Markdown notes into an audit-proof PDF with reproducible commands, exact exploit modifications, and crisp proof frames. Upload at least 4 hours before deadline.',
    operatorRule:
      'Read the generated PDF from page 1 to the last appendix as if you were an OffSec grader reproducing every command blind.',
    commandHint: 'pandoc OSCP-Exam-Report.md -o OSCP-OS-XXXXXX-Exam-Report.pdf --template eisvogel',
  },
];

const ETHICS_ALLOW_LIST = [
  'Live screen-share pairing strictly on authorized practice targets: OffSec Proving Grounds Practice, Hack The Box, and OffSec Challenge Labs.',
  'Debugging your enumeration methodology, Ligolo-ng pivoting muscle memory, and public Exploit-DB modifications on legal boxes.',
  'Red-pen reviewing your practice penetration test report structure, command reproducibility, and proof screenshot habits.',
  'Building a personalized 24-hour exam pacing plan, sleep schedule, and rabbit-hole reset timer ahead of your exam slot.',
];

const ETHICS_RED_LINES = [
  'Zero live exam assistance: we never join Discord calls, answer messages, or view screens during an active 24-hour OSCP exam.',
  'Zero exam spoilers: we never share, describe, hint at, or solicit details about real OSCP exam machines or flags.',
  'Zero report ghostwriting: we audit your practice lab reports only — your real exam report must be authored entirely by you.',
  'Zero unauthorized testing: every command practiced in mentorship runs inside isolated, legally licensed lab VPNs.',
];

const ORIGIN_MILESTONES = [
  {
    id: 'ms-1',
    date: 'Q4 2023',
    title: 'Devon fails attempt #1 at 60 points on the AD pivot',
    detail:
      'Six hours lost inside a broken SSHuttle tunnel taught us that OSCP rarely fails people on exotic exploits — it fails them on repeatable tunnel hygiene and triage discipline.',
  },
  {
    id: 'ms-2',
    date: 'Q1 2024',
    title: 'Two-friend timed Proving Grounds pairing bench begins',
    detail:
      'Devon and Tomas started running 90-minute no-writeup boxes together on weekends, calling out tunnel vision in real time and trading AD vs. Web/Linux playbooks.',
  },
  {
    id: 'ms-3',
    date: 'Q2 2024',
    title: 'Both pass OSCP (80/100 in 14h 20m & 90/100 in 16h 05m)',
    detail:
      'Devon cleared the full 40-point AD chain in 3h 40m on his retake; Tomas cleared his first attempt with 90 points and zero report revisions.',
  },
  {
    id: 'ms-4',
    date: '2025 - 2026',
    title: 'Bench & Shell opens capped 1-on-1 OSCP mentorship',
    detail:
      'We kept the exact two-person format: no junior teaching assistants, no pre-recorded slide decks, and a strict cap of 6 active candidates per month across UTC-5 and UTC+1.',
  },
];

function isMentorMatched(mentorId: MentorProfile['id'], lead: BlockerOption['lead']): boolean {
  return lead === 'both' || lead === mentorId;
}

export function MentorsPage() {
  const [selectedBlocker, setSelectedBlocker] = useState<BlockerId>('ad-pivoting');
  const [activeRunbookStep, setActiveRunbookStep] = useState<string>('00:00');

  const currentBlocker =
    BLOCKER_OPTIONS.find((item) => item.id === selectedBlocker) ?? BLOCKER_OPTIONS[0];

  return (
    <div className="bg-base-100 text-base-content">
      {/* Top Breadcrumb Navigation Bar */}
      <div className="border-b border-base-300 bg-base-200/70">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <div className="breadcrumbs py-0 font-mono text-xs text-base-content/75">
            <ul>
              <li>
                <Link to="/" className="link link-hover inline-flex items-center gap-1.5">
                  <Terminal className="size-3.5" aria-hidden="true" />
                  <span>Overview</span>
                </Link>
              </li>
              <li>
                <span className="inline-flex items-center gap-1.5 text-base-content">
                  <Users className="size-3.5" aria-hidden="true" />
                  <span>03 · Mentors &amp; Exam Story</span>
                </span>
              </li>
            </ul>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs text-base-content/70">
            <span className="status status-success status-sm" aria-hidden="true" />
            <span>TWO-OPERATOR BENCH · NO SUBCONTRACTORS</span>
          </div>
        </div>
      </div>

      {/* Compact Origin Hero */}
      <section className="relative overflow-hidden border-b border-base-300 bg-base-100">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(currentColor_1px,transparent_1px)] bg-[size:18px_18px] text-base-content/10"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="space-y-5 lg:col-span-7">
              <h1 className="font-display text-3xl leading-tight tracking-tight text-base-content sm:text-4xl lg:text-5xl">
                Two Friends Who Survived the 24-Hour OSCP Clock
              </h1>

              <div className="flex flex-wrap items-center gap-2">
                <span className="badge badge-sm badge-outline font-mono">
                  DEVON PARK · 80/100 PTS
                </span>
                <span className="badge badge-sm badge-outline font-mono">
                  TOMAS HERRERA · 90/100 PTS
                </span>
                <span className="badge badge-sm badge-ghost font-mono">
                  UTC-5 &amp; UTC+1 COVERAGE
                </span>
              </div>

              <p className="max-w-2xl text-base leading-relaxed text-base-content/85">
                Bench &amp; Shell started after Devon missed his first OSCP exam at 60 points inside
                a broken Active Directory tunnel. Instead of buying another video course, we built a
                no-writeup pairing bench where one operator drives Kali while the other audits every
                command, hypothesis, and timestamp.
              </p>

              <p className="max-w-2xl text-sm leading-relaxed text-base-content/75">
                When you book with us, you work directly with Devon and Tomas — never a rotating
                Discord helper or pre-recorded slide deck. Pick your blocker below or inspect the
                exact 24-hour exam runbook we drill with every candidate.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a href="#mentor-matcher" className="btn btn-primary btn-sm sm:btn-md font-mono">
                  <Crosshair className="size-4" aria-hidden="true" />
                  <span>Match Your OSCP Blocker</span>
                </a>
                <a href="#exam-runbook" className="btn btn-outline btn-sm sm:btn-md font-mono">
                  <Clock className="size-4" aria-hidden="true" />
                  <span>Inspect 24h Exam Runbook</span>
                </a>
                <Link to="/curriculum" className="btn btn-ghost btn-sm sm:btn-md font-mono">
                  <BookOpen className="size-4" aria-hidden="true" />
                  <span>View 5-Phase Syllabus</span>
                </Link>
              </div>
            </div>

            {/* Right Workstation Origin Ledger */}
            <aside className="border border-base-300 bg-base-200 lg:col-span-5">
              <div className="flex items-center justify-between border-b border-base-300 bg-neutral px-4 py-2.5 text-neutral-content">
                <div className="flex items-center gap-2 font-mono text-xs">
                  <Terminal className="size-3.5 text-secondary" aria-hidden="true" />
                  <span>ORIGIN_TIMELINE.LOG</span>
                </div>
                <span className="font-mono text-xs text-neutral-content/70 tabular-nums">
                  2023 - 2026
                </span>
              </div>

              <div className="divide-y divide-base-300">
                {ORIGIN_MILESTONES.map((milestone, index) => (
                  <div
                    key={milestone.id}
                    className="collapse collapse-arrow rounded-none bg-base-200"
                  >
                    <input
                      type="radio"
                      name="bench-origin-milestones"
                      aria-label={`Read milestone: ${milestone.title}`}
                      defaultChecked={index === 0}
                    />
                    <div className="collapse-title flex items-center gap-3 py-3 pr-10 text-sm font-medium">
                      <span className="badge badge-sm badge-ghost shrink-0 font-mono tabular-nums">
                        {milestone.date}
                      </span>
                      <span className="text-base-content">{milestone.title}</span>
                    </div>
                    <div className="collapse-content text-xs leading-relaxed text-base-content/80">
                      <p className="border-t border-base-300/70 pt-2">{milestone.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Operating Footprint Stats Strip (Standalone outside cards) */}
      <section aria-label="Mentor operating credentials" className="border-b border-base-300 bg-base-200">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <div className="stats stats-vertical lg:stats-horizontal w-full border border-base-300 bg-base-100">
            <div className="stat">
              <div className="stat-figure text-base-content/70">
                <Award className="size-6" aria-hidden="true" />
              </div>
              <div className="stat-title font-mono text-xs">COMBINED EXAM SCORE</div>
              <div className="stat-value font-display text-2xl tabular-nums sm:text-3xl">
                170 / 200
              </div>
              <div className="stat-desc font-mono text-xs">
                Devon 80 pts (retake) + Tomas 90 pts (1st try)
              </div>
            </div>

            <div className="stat">
              <div className="stat-figure text-base-content/70">
                <Clock className="size-6" aria-hidden="true" />
              </div>
              <div className="stat-title font-mono text-xs">DAILY MENTOR COVERAGE</div>
              <div className="stat-value font-display text-2xl tabular-nums sm:text-3xl">
                2 ZONES
              </div>
              <div className="stat-desc font-mono text-xs">
                UTC-5 US East &amp; UTC+1 Central Europe windows
              </div>
            </div>

            <div className="stat">
              <div className="stat-figure text-base-content/70">
                <Users className="size-6" aria-hidden="true" />
              </div>
              <div className="stat-title font-mono text-xs">MONTHLY COHORT CAP</div>
              <div className="stat-value font-display text-2xl tabular-nums sm:text-3xl">
                6 SEATS
              </div>
              <div className="stat-desc font-mono text-xs">
                Strict cap so every student pairs with founders
              </div>
            </div>

            <div className="stat">
              <div className="stat-figure text-success">
                <ShieldCheck className="size-6" aria-hidden="true" />
              </div>
              <div className="stat-title font-mono text-xs">LIVE EXAM ASSISTANCE</div>
              <div className="stat-value font-display text-2xl text-success tabular-nums sm:text-3xl">
                0% EVER
              </div>
              <div className="stat-desc font-mono text-xs">
                Legal PG, HTB &amp; Challenge Lab methodology only
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Operator Dossiers: Devon Park & Tomas Herrera */}
      <section id="operator-dossiers" className="border-b border-base-300 bg-base-100">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-2xl tracking-tight text-base-content sm:text-3xl">
                  Operator Dossiers
                </h2>
                <span className="badge badge-sm badge-outline font-mono">
                  NAMED MENTORS · VERIFIED PLAYBOOKS
                </span>
              </div>
              <p className="max-w-2xl text-sm leading-relaxed text-base-content/75">
                Opposite backgrounds, complementary attack chains. Inspect each mentor&apos;s actual
                exam score, attempt history, CLI toolkit, and the mistake that shaped how they
                teach.
              </p>
            </div>

            <div className="font-mono text-xs text-base-content/70">
              <span>Active blocker filter: </span>
              <span className="text-base-content font-semibold">{currentBlocker.label}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {MENTORS.map((mentor) => {
              const matched = isMentorMatched(mentor.id, currentBlocker.lead);
              const isDevon = mentor.id === 'devon';

              return (
                <article
                  key={mentor.id}
                  className="card border border-base-300 bg-base-200"
                >
                  {/* Workstation Title Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 bg-neutral px-4 py-2.5 text-neutral-content">
                    <div className="flex items-center gap-2 font-mono text-xs">
                      {isDevon ? (
                        <Network className="size-3.5 text-neutral-content/85" aria-hidden="true" />
                      ) : (
                        <Code2 className="size-3.5 text-secondary" aria-hidden="true" />
                      )}
                      <span>{mentor.workstationTag}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {matched ? (
                        <span className="badge badge-sm badge-success font-mono">
                          MATCHED LEAD
                        </span>
                      ) : (
                        <span className="badge badge-sm badge-ghost font-mono">
                          SUPPORTING BENCH
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="card-body gap-5 p-5 sm:p-6">
                    {/* Avatar + Identity */}
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex items-start gap-4">
                        <div className="avatar avatar-placeholder shrink-0">
                          <div className="w-16 border border-base-300 bg-base-300 text-base-content">
                            <span className="font-display text-xl tracking-tight">
                              {mentor.initials}
                            </span>
                          </div>
                        </div>

                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="card-title font-display text-xl text-base-content">
                              {mentor.name}
                            </h3>
                            <span className="font-mono text-xs text-base-content/65">
                              {mentor.handle}
                            </span>
                          </div>
                          <p className="text-sm font-medium text-base-content/90">{mentor.role}</p>
                          <div className="flex items-center gap-1.5 font-mono text-xs text-base-content/70">
                            <Clock className="size-3.5 shrink-0" aria-hidden="true" />
                            <span>{mentor.timezone}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Crisp Metric Ledger Grid (non-stats component inside card) */}
                    <dl className="grid grid-cols-1 gap-px border border-base-300 bg-base-300 sm:grid-cols-3">
                      <div className="bg-base-100 p-3">
                        <dt className="font-mono text-xs text-base-content/65">EXAM SCORE</dt>
                        <dd className="mt-1 font-display text-lg text-base-content tabular-nums">
                          {mentor.examScore}
                        </dd>
                      </div>
                      <div className="bg-base-100 p-3">
                        <dt className="font-mono text-xs text-base-content/65">CLEAR TIME</dt>
                        <dd className="mt-1 font-display text-lg text-base-content tabular-nums">
                          {mentor.examDuration}
                        </dd>
                      </div>
                      <div className="bg-base-100 p-3">
                        <dt className="font-mono text-xs text-base-content/65">ATTEMPT RECORD</dt>
                        <dd className="mt-1 font-mono text-xs leading-snug text-base-content/90">
                          {isDevon ? '2nd Attempt Pass' : '1st Attempt Pass'}
                        </dd>
                      </div>
                    </dl>

                    {/* Attempt History Detail */}
                    <div className="border border-base-300 bg-base-100 px-3.5 py-2.5 font-mono text-xs text-base-content/85">
                      <span className="text-base-content/60">HISTORY // </span>
                      <span>{mentor.attemptHistory}</span>
                    </div>

                    {/* Specialties List */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 font-mono text-xs font-semibold text-base-content/75">
                        <Target className="size-3.5" aria-hidden="true" />
                        <span>CORE DRILL SPECIALTIES</span>
                      </div>
                      <ul className="space-y-1.5">
                        {mentor.specialties.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-sm leading-snug text-base-content/90"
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

                    {/* Favorite CLI Tools */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 font-mono text-xs font-semibold text-base-content/75">
                        <Wrench className="size-3.5" aria-hidden="true" />
                        <span>DAILY CLI TOOLCHAIN</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {mentor.favoriteTools.map((tool) => (
                          <span
                            key={tool}
                            className="badge badge-sm badge-outline font-mono text-base-content/90"
                          >
                            {tool}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="divider my-0 font-mono text-xs text-base-content/60">
                      HONEST EXAM DEBRIEF
                    </div>

                    {/* Honest Story + Breakthrough Quote */}
                    <div className="space-y-3">
                      <p className="text-sm leading-relaxed text-base-content/85">
                        {mentor.storySummary}
                      </p>

                      <blockquote className="border-l-2 border-base-content/40 bg-base-100 p-3.5 text-sm leading-relaxed text-base-content">
                        <p>&ldquo;{mentor.breakthroughNote}&rdquo;</p>
                        <footer className="mt-2 font-mono text-xs text-base-content/65">
                          — {mentor.name}, {mentor.handle}
                        </footer>
                      </blockquote>
                    </div>

                    {/* Card Actions */}
                    <div className="card-actions mt-auto flex-wrap items-center justify-between gap-3 border-t border-base-300 pt-4">
                      <span className="font-mono text-xs text-base-content/70">
                        Free 20-min diagnostic call available
                      </span>
                      <Link
                        to={`/book?mentor=${mentor.id}`}
                        className={
                          matched
                            ? 'btn btn-sm btn-neutral font-mono'
                            : 'btn btn-sm btn-outline font-mono'
                        }
                      >
                        <Calendar className="size-3.5" aria-hidden="true" />
                        <span>Pair with {mentor.name.split(' ')[0]}</span>
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Mentor Matcher */}
      <section
        id="mentor-matcher"
        className="scroll-mt-20 border-b border-base-300 bg-base-200"
      >
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="mb-8 space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-display text-2xl tracking-tight text-base-content sm:text-3xl">
                Interactive Mentor Matcher
              </h2>
              <span className="badge badge-sm badge-outline font-mono">
                DIAGNOSTIC ROUTER · 5 OSCP BLOCKERS
              </span>
            </div>
            <p className="max-w-2xl text-sm leading-relaxed text-base-content/80">
              Select the bottleneck slowing your Proving Grounds or Challenge Lab progress. We route
              your drill directly to the mentor whose playbook owns that failure mode and highlight
              their dossier above.
            </p>
          </div>

          {/* Blocker Selector Tabs / Controls */}
          <div
            role="tablist"
            aria-label="Select your biggest OSCP blocker"
            className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5"
          >
            {BLOCKER_OPTIONS.map((option) => {
              const isSelected = option.id === selectedBlocker;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedBlocker(option.id)}
                  className={
                    isSelected
                      ? 'flex flex-col items-start gap-1.5 border border-secondary bg-base-100 p-3.5 text-left transition-colors'
                      : 'flex flex-col items-start gap-1.5 border border-base-300 bg-base-100/60 p-3.5 text-left transition-colors hover:border-base-content/40 hover:bg-base-100'
                  }
                >
                  <div className="flex w-full items-center justify-between gap-2 font-mono text-xs">
                    <span className="text-base-content/60 tabular-nums">{option.shortCode}</span>
                    {isSelected ? (
                      <span className="badge badge-xs badge-secondary font-mono">ACTIVE</span>
                    ) : (
                      <span className="badge badge-xs badge-ghost font-mono">
                        {option.lead === 'both'
                          ? 'BOTH'
                          : option.lead === 'devon'
                            ? 'DEVON'
                            : 'TOMAS'}
                      </span>
                    )}
                  </div>
                  <span className="text-sm font-semibold leading-snug text-base-content">
                    {option.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Matched Output Panel */}
          <div className="mt-5 border border-base-300 bg-base-100">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-base-300 bg-neutral px-4 py-3 text-neutral-content">
              <div className="flex items-center gap-2.5 font-mono text-xs">
                <Compass className="size-4 text-secondary" aria-hidden="true" />
                <span>ROUTED BENCH // {currentBlocker.shortCode}</span>
                <span aria-hidden="true">·</span>
                <span className="text-neutral-content/80">{currentBlocker.label}</span>
              </div>
              <span className="badge badge-sm badge-ghost font-mono tabular-nums">
                WEIGHT: {currentBlocker.examImpact}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-6 p-5 sm:p-6 lg:grid-cols-12">
              {/* Left Diagnosis & Drill */}
              <div className="space-y-5 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="avatar-group -space-x-3">
                    {(currentBlocker.lead === 'devon' || currentBlocker.lead === 'both') && (
                      <div className="avatar avatar-placeholder">
                        <div className="w-11 border border-base-300 bg-base-300 text-base-content">
                          <span className="font-display text-sm">DP</span>
                        </div>
                      </div>
                    )}
                    {(currentBlocker.lead === 'tomas' || currentBlocker.lead === 'both') && (
                      <div className="avatar avatar-placeholder">
                        <div className="w-11 border border-base-300 bg-base-300 text-base-content">
                          <span className="font-display text-sm">TH</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="font-display text-lg text-base-content sm:text-xl">
                      {currentBlocker.leadLabel}
                    </h3>
                    <p className="font-mono text-xs text-base-content/70">
                      {currentBlocker.lead === 'both'
                        ? 'Joint handoff: Devon runs clock & tunnel triage; Tomas audits proof screenshots & PDF report.'
                        : currentBlocker.lead === 'devon'
                          ? 'Primary owner: Devon Park (KALI-VM-01 // AD-PIVOT)'
                          : 'Primary owner: Tomas Herrera (KALI-VM-02 // WEB-PE)'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="border border-base-300 bg-base-200 p-4">
                    <div className="mb-2 flex items-center gap-2 font-mono text-xs font-semibold text-base-content/75">
                      <AlertTriangle className="size-3.5 text-warning" aria-hidden="true" />
                      <span>TYPICAL FAILURE PATTERN</span>
                    </div>
                    <p className="text-sm leading-relaxed text-base-content/85">
                      {currentBlocker.diagnosis}
                    </p>
                  </div>

                  <div className="border border-base-300 bg-base-200 p-4">
                    <div className="mb-2 flex items-center gap-2 font-mono text-xs font-semibold text-base-content/75">
                      <Zap className="size-3.5 text-success" aria-hidden="true" />
                      <span>LIVE PAIRING FIX</span>
                    </div>
                    <p className="text-sm leading-relaxed text-base-content/85">
                      {currentBlocker.drillProtocol}
                    </p>
                  </div>
                </div>

                {/* Direct Booking Actions */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {currentBlocker.bookingTargets.map((target, idx) => (
                    <Link
                      key={target.mentorId}
                      to={`/book?mentor=${target.mentorId}`}
                      className={
                        idx === 0
                          ? 'btn btn-sm sm:btn-md btn-primary font-mono'
                          : 'btn btn-sm sm:btn-md btn-outline font-mono'
                      }
                    >
                      <Calendar className="size-4" aria-hidden="true" />
                      <span>{target.ctaLabel}</span>
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  ))}

                  <Link to="/pricing" className="btn btn-sm sm:btn-md btn-ghost font-mono">
                    <span>Compare Sprint &amp; Single-Box Rates</span>
                  </Link>
                </div>
              </div>

              {/* Right Live Drill Command Preview */}
              <div className="flex flex-col justify-between gap-4 lg:col-span-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between font-mono text-xs text-base-content/70">
                    <span>DRILL BENCH COMMAND</span>
                    <span>LIVE SCREEN-SHARE CHECK</span>
                  </div>
                  <div className="mockup-code w-full overflow-x-auto border border-base-300 bg-neutral text-neutral-content">
                    <pre data-prefix="#">
                      <code className="text-neutral-content/70">
                        {currentBlocker.shortCode} · {currentBlocker.label}
                      </code>
                    </pre>
                    <pre data-prefix={currentBlocker.commandPrefix}>
                      <code>{currentBlocker.sampleCommand}</code>
                    </pre>
                  </div>
                </div>

                <div className="border border-base-300 bg-base-200 p-4">
                  <div className="mb-2 font-mono text-xs font-semibold text-base-content/75">
                    AVAILABLE MENTOR WINDOWS
                  </div>
                  <ul className="space-y-2 font-mono text-xs">
                    {currentBlocker.bookingTargets.map((target) => (
                      <li
                        key={target.mentorId}
                        className="flex flex-wrap items-center justify-between gap-2 text-base-content/90"
                      >
                        <span className="inline-flex items-center gap-2">
                          <span className="status status-success status-sm" aria-hidden="true" />
                          <span>
                            {target.mentorId === 'devon' ? 'Devon Park' : 'Tomas Herrera'}
                          </span>
                        </span>
                        <span className="text-base-content/70 tabular-nums">{target.window}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 24-Hour OSCP Exam Runbook Timeline */}
      <section
        id="exam-runbook"
        className="scroll-mt-20 border-b border-base-300 bg-base-100"
      >
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-2xl tracking-tight text-base-content sm:text-3xl">
                  24-Hour OSCP Exam Runbook
                </h2>
                <span className="badge badge-sm badge-outline font-mono tabular-nums">
                  23H 45M LAB + 24H REPORT
                </span>
              </div>
              <p className="max-w-2xl text-sm leading-relaxed text-base-content/80">
                The exact hour-by-hour execution schedule we rehearse in Module 05 so you lock the
                40-point Active Directory chain early, avoid midnight rabbit holes, and submit a
                clean PDF report.
              </p>
            </div>

            {/* Quick Jump Checkpoint Strip */}
            <div className="flex flex-wrap gap-1.5">
              {RUNBOOK_STEPS.map((step) => {
                const isActive = activeRunbookStep === step.hour;
                return (
                  <button
                    key={step.hour}
                    type="button"
                    onClick={() => setActiveRunbookStep(step.hour)}
                    className={
                      isActive
                        ? 'btn btn-xs btn-neutral font-mono tabular-nums'
                        : 'btn btn-xs btn-outline font-mono tabular-nums'
                    }
                  >
                    {step.hour}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chronological Vertical Timeline */}
          <ul className="timeline timeline-snap-icon max-md:timeline-compact timeline-vertical">
            {RUNBOOK_STEPS.map((step, index) => {
              const isStartSide = index % 2 === 0;
              const isSelected = activeRunbookStep === step.hour;
              const isPassMilestone = step.hour === '12:00';

              const cardContent = (
                <div
                  onClick={() => setActiveRunbookStep(step.hour)}
                  className={
                    isSelected
                      ? 'border border-secondary bg-base-200 p-4 text-left transition-colors sm:p-5'
                      : 'border border-base-300 bg-base-200/80 p-4 text-left transition-colors hover:border-base-content/40 sm:p-5'
                  }
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 pb-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <time className="font-display text-base text-base-content tabular-nums">
                        {step.hour}
                      </time>
                      <span className="font-mono text-xs text-base-content/65 tabular-nums">
                        ({step.windowLabel})
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={
                          isPassMilestone
                            ? 'badge badge-sm badge-success font-mono tabular-nums'
                            : 'badge badge-sm badge-ghost font-mono tabular-nums'
                        }
                      >
                        {step.scoreCheckpoint}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-lg text-base-content">{step.title}</h3>
                      <span className="badge badge-xs badge-outline font-mono">
                        LEAD: {step.mentorLead.toUpperCase()}
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed text-base-content/85">{step.objective}</p>

                    <div className="border-l-2 border-base-content/35 bg-base-100 px-3 py-2 text-xs leading-relaxed text-base-content/80">
                      <span className="font-mono font-semibold text-base-content">
                        OPERATOR RULE:{' '}
                      </span>
                      <span>{step.operatorRule}</span>
                    </div>

                    <div className="overflow-x-auto border border-base-300 bg-neutral px-3 py-2 font-mono text-xs text-neutral-content">
                      <code>$ {step.commandHint}</code>
                    </div>
                  </div>
                </div>
              );

              return (
                <li key={step.hour}>
                  {index > 0 && <hr className="bg-base-300" />}

                  <div className="timeline-middle">
                    <div
                      className={
                        isPassMilestone
                          ? 'flex size-8 items-center justify-center border border-success bg-base-100 text-success'
                          : isSelected
                            ? 'flex size-8 items-center justify-center border border-secondary bg-base-100 text-secondary'
                            : 'flex size-8 items-center justify-center border border-base-300 bg-base-200 text-base-content/80'
                      }
                    >
                      {step.phaseTag === 'RECON' && (
                        <Server className="size-4" aria-hidden="true" />
                      )}
                      {step.phaseTag === 'AD-40' && (
                        <KeyRound className="size-4" aria-hidden="true" />
                      )}
                      {step.phaseTag === 'STANDALONE' && (
                        <CheckCircle2 className="size-4" aria-hidden="true" />
                      )}
                      {step.phaseTag === 'AUDIT' && (
                        <FileText className="size-4" aria-hidden="true" />
                      )}
                    </div>
                  </div>

                  {isStartSide ? (
                    <div className="timeline-start mb-8 w-full md:pr-4">{cardContent}</div>
                  ) : (
                    <div className="timeline-end mb-8 w-full md:pl-4">{cardContent}</div>
                  )}

                  {index < RUNBOOK_STEPS.length - 1 && <hr className="bg-base-300" />}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Teaching Philosophy & Hard Ethics Line */}
      <section id="ethics-line" className="border-b border-base-300 bg-base-200">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="mb-8 space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-display text-2xl tracking-tight text-base-content sm:text-3xl">
                Teaching Philosophy &amp; Hard Ethics Line
              </h2>
              <span className="badge badge-sm badge-error badge-outline font-mono">
                NON-NEGOTIABLE POLICY
              </span>
            </div>
            <p className="max-w-2xl text-sm leading-relaxed text-base-content/80">
              Our mentorship exists to make you self-sufficient under proctored exam pressure. We
              draw an unambiguous line between legal methodology coaching and academic misconduct.
            </p>
          </div>

          <div
            role="alert"
            className="alert alert-vertical sm:alert-horizontal mb-6 border border-warning/50 bg-base-100 text-base-content"
          >
            <Lock className="size-5 shrink-0 text-warning" aria-hidden="true" />
            <div>
              <h3 className="font-mono text-sm font-semibold text-base-content">
                ZERO LIVE EXAM ASSISTANCE · ZERO EXAM MATERIAL SHARING
              </h3>
              <p className="mt-1 text-sm text-base-content/80">
                Bench &amp; Shell operates strictly on legal practice platforms (Proving Grounds
                Practice, Hack The Box, and OffSec Challenge Labs). Anyone requesting live exam help
                or exam spoilers is declined immediately.
              </p>
            </div>
            <Link to="/curriculum" className="btn btn-sm btn-outline shrink-0 font-mono">
              <span>Inspect Practice Lab Scope</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* What We Teach */}
            <div className="border border-base-300 bg-base-100">
              <div className="flex items-center justify-between border-b border-base-300 bg-base-200 px-4 py-3">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold text-base-content">
                  <ShieldCheck className="size-4 text-success" aria-hidden="true" />
                  <span>WHAT WE DRILL ON THE BENCH</span>
                </div>
                <span className="badge badge-xs badge-success badge-soft font-mono">IN SCOPE</span>
              </div>

              <ul className="list divide-y divide-base-300">
                {ETHICS_ALLOW_LIST.map((item, idx) => (
                  <li key={item} className="list-row items-start px-4 py-3.5">
                    <span className="font-mono text-xs text-success tabular-nums">
                      0{idx + 1}
                    </span>
                    <p className="text-sm leading-relaxed text-base-content/85">{item}</p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Hard Red Lines */}
            <div className="border border-base-300 bg-base-100">
              <div className="flex items-center justify-between border-b border-base-300 bg-base-200 px-4 py-3">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold text-base-content">
                  <AlertTriangle className="size-4 text-error" aria-hidden="true" />
                  <span>HARD ETHICS RED LINES</span>
                </div>
                <span className="badge badge-xs badge-error badge-soft font-mono">PROHIBITED</span>
              </div>

              <ul className="list divide-y divide-base-300">
                {ETHICS_RED_LINES.map((item, idx) => (
                  <li key={item} className="list-row items-start px-4 py-3.5">
                    <span className="font-mono text-xs text-error tabular-nums">
                      X{idx + 1}
                    </span>
                    <p className="text-sm leading-relaxed text-base-content/85">{item}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Sample Cohort Outcomes + Next Route */}
      <section className="bg-base-100">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-2xl tracking-tight text-base-content sm:text-3xl">
                  Cohort Pass Records
                </h2>
                <span className="badge badge-sm badge-ghost font-mono">
                  SAMPLE COHORT OUTCOMES · PREVIEW DATA
                </span>
              </div>
              <p className="max-w-2xl text-sm leading-relaxed text-base-content/75">
                Representative student journeys showing how pairing with Devon and Tomas turns
                specific blockers into repeatable exam execution.
              </p>
            </div>

            <Link to="/pricing" className="link link-hover font-mono text-xs text-base-content/80">
              View packages behind these tracks →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {SAMPLE_OUTCOMES.map((outcome) => (
              <article
                key={outcome.id}
                className="flex flex-col justify-between border border-base-300 bg-base-200 p-5"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 pb-3">
                    <span className="badge badge-sm badge-success badge-soft font-mono tabular-nums">
                      {outcome.score}
                    </span>
                    <span className="font-mono text-xs text-base-content/70 tabular-nums">
                      {outcome.timeTaken}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-mono text-sm font-semibold text-base-content">
                      {outcome.student}
                    </h3>
                    <p className="mt-0.5 text-xs text-base-content/70">{outcome.background}</p>
                  </div>

                  <div className="border border-base-300 bg-base-100 px-3 py-2 text-xs text-base-content/80">
                    <span className="font-mono font-semibold text-base-content">BEFORE: </span>
                    <span>{outcome.beforeBlocker}</span>
                  </div>

                  <p className="text-sm leading-relaxed text-base-content/90">
                    &ldquo;{outcome.quote}&rdquo;
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-base-300 pt-3 font-mono text-xs text-base-content/70">
                  <span>TRACK</span>
                  <span className="text-base-content">{outcome.track}</span>
                </div>
              </article>
            ))}
          </div>

          {/* Closing Conversion Strip */}
          <div className="mt-10 border border-base-300 bg-neutral p-6 text-neutral-content sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl space-y-2">
                <h2 className="font-display text-xl text-neutral-content sm:text-2xl">
                  Test Our Coaching Style in a Free 20-Minute Diagnostic
                </h2>
                <p className="text-sm leading-relaxed text-neutral-content/80">
                  Bring your latest Proving Grounds notes or failed exam breakdown. Devon or Tomas
                  will map your top two gaps and tell you honestly whether a single box pairing or
                  the 4-Week Exam Sprint fits your exam date.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link to="/book?mentor=devon" className="btn btn-secondary btn-sm sm:btn-md font-mono">
                  <Calendar className="size-4" aria-hidden="true" />
                  <span>Book Diagnostic with Devon</span>
                </Link>
                <Link
                  to="/book?mentor=tomas"
                  className="btn btn-outline btn-sm sm:btn-md border-neutral-content/30 font-mono text-neutral-content hover:bg-neutral-content hover:text-neutral"
                >
                  <Calendar className="size-4" aria-hidden="true" />
                  <span>Book Diagnostic with Tomas</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
