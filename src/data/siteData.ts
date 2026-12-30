export interface NavItem {
  label: string;
  to: string;
  code: string;
}

export interface MentorProfile {
  id: 'devon' | 'tomas';
  name: string;
  handle: string;
  role: string;
  initials: string;
  workstationTag: string;
  examScore: string;
  examDuration: string;
  attemptHistory: string;
  timezone: string;
  specialties: string[];
  favoriteTools: string[];
  storySummary: string;
  breakthroughNote: string;
}

export interface CurriculumPhase {
  id: string;
  code: string;
  title: string;
  hours: string;
  mentorLead: 'Devon Park' | 'Tomas Herrera' | 'Both Mentors';
  examWeight: string;
  focusArea: 'recon' | 'foothold' | 'privesc' | 'ad' | 'exam';
  summary: string;
  deliverables: string[];
  practiceTargets: string[];
  commandSample: string[];
}

export interface TutoringPackage {
  id: string;
  name: string;
  tag: string;
  priceUsd: number;
  billingLabel: string;
  cadence: string;
  bestFor: string;
  recommended?: boolean;
  mentorsIncluded: string;
  features: string[];
  deliverables: string[];
}

export interface SampleStudentOutcome {
  id: string;
  student: string;
  background: string;
  track: string;
  score: string;
  timeTaken: string;
  quote: string;
  beforeBlocker: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Overview', to: '/', code: '01' },
  { label: 'Curriculum', to: '/curriculum', code: '02' },
  { label: 'Mentors', to: '/mentors', code: '03' },
  { label: 'Pricing', to: '/pricing', code: '04' },
  { label: 'Book Call', to: '/book', code: '05' },
];

export const MENTORS: MentorProfile[] = [
  {
    id: 'devon',
    name: 'Devon Park',
    handle: 'dpark@bench',
    role: 'Active Directory & Windows Internals Lead',
    initials: 'DP',
    workstationTag: 'KALI-VM-01 // AD-PIVOT',
    examScore: '80 / 100 pts',
    examDuration: '14h 20m',
    attemptHistory: 'Passed on 2nd attempt (failed first at 60 pts with AD stuck at pivot)',
    timezone: 'UTC-5 (US East)',
    specialties: [
      'Active Directory 40-pt chain & Ligolo-ng pivoting',
      'BloodHound triage without rabbit holes',
      'Windows local privilege escalation & SeImpersonate chains',
      'Kerberoasting, ACL abuse, and NTLM relay hygiene',
    ],
    favoriteTools: ['ligolo-ng', 'netexec', 'bloodhound-python', 'impacket', 'evil-winrm'],
    storySummary:
      'Failed my first OSCP attempt at 60 points because I spent six hours fighting an SSHuttle tunnel inside the AD subnet and forgot to re-enumerate a recycled local admin hash. Rebuilt my AD playbook from scratch and cleared the entire 40-point set in 3h 40m on the retake.',
    breakthroughNote:
      'Passing OSCP is rarely about knowing an obscure zero-day. It is about running the same disciplined 15-minute triage loop when your heart rate spikes at hour ten.',
  },
  {
    id: 'tomas',
    name: 'Tomas Herrera',
    handle: 'therrera@bench',
    role: 'Web Footholds, Linux PrivEsc & Report Lead',
    initials: 'TH',
    workstationTag: 'KALI-VM-02 // WEB-PE',
    examScore: '90 / 100 pts',
    examDuration: '16h 05m',
    attemptHistory: 'Passed on 1st attempt after 118 Proving Grounds + HTB boxes',
    timezone: 'UTC+1 (Central Europe)',
    specialties: [
      'Manual web enumeration & custom exploit modification',
      'Linux privilege escalation (capabilities, cron, SUID, kernel triage)',
      '24-hour energy pacing & screenshot hygiene',
      'Clean Markdown-to-PDF OSCP exam reporting with zero missing proofs',
    ],
    favoriteTools: ['ffuf', 'feroxbuster', 'chisel', 'pspy64', 'obsidian + pandoc'],
    storySummary:
      'Came from a sysadmin background with zero prior CTF trophies. I kept getting trapped in automated scanners until Devon and I started pairing on timed 90-minute Proving Grounds boxes with a strict no-writeup rule and live command-line critiques.',
    breakthroughNote:
      'Most candidates lose points in the report or waste four hours on a rabbit hole because nobody is sitting beside them asking: what hypothesis are you actually testing right now?',
  },
];

export const CURRICULUM_PHASES: CurriculumPhase[] = [
  {
    id: 'phase-01',
    code: 'MOD-01',
    title: 'Fast Recon & Zero-Noise Enumeration',
    hours: 'Weeks 1-2 · 6 hrs live',
    mentorLead: 'Tomas Herrera',
    examWeight: 'All 6 Exam Hosts',
    focusArea: 'recon',
    summary:
      'Replace sluggish default scripts with a repeatable two-stage Nmap + service triage routine that maps all exposed ports, virtual hosts, and SMB shares inside 12 minutes.',
    deliverables: [
      'Personal Obsidian host template pre-wired for local.txt / proof.txt',
      'Two-stage Nmap + RustScan command sheet with output parsing',
      'Rabbit-hole kill switch: 35-minute hypothesis reset timer',
    ],
    practiceTargets: ['PG Practice: ClamAV', 'PG Practice: FunboxEasy', 'HTB: Lame & Nibbles'],
    commandSample: [
      'nmap -sC -sV -p- --min-rate 2500 -oA scans/full_tcp 192.168.140.42',
      'feroxbuster -u http://target.lab -w /usr/share/seclists/Discovery/Web-Content/raft-medium-directories.txt -x php,txt,bak',
    ],
  },
  {
    id: 'phase-02',
    code: 'MOD-02',
    title: 'Web Footholds & Public Exploit Surgery',
    hours: 'Weeks 2-3 · 6 hrs live',
    mentorLead: 'Tomas Herrera',
    examWeight: 'Standalone Initial Access',
    focusArea: 'foothold',
    summary:
      'Read broken Exploit-DB Python/PHP scripts line by line, fix Python 2-to-3 socket bugs, adapt payloads for non-standard web roots, and stabilize shells reliably.',
    deliverables: [
      'Live debugging drills on 5 real-world CVE scripts',
      'Burp Suite repeater workflow for auth bypass, SQLi, LFI, and SSTI',
      'TTY shell stabilization & payload transfer checklist (Linux + Windows)',
    ],
    practiceTargets: ['PG Practice: Exfiltrated', 'PG Practice: AuthBy', 'HTB: SolidState'],
    commandSample: [
      'searchsploit -m php/webapps/49876.py && python3 -m py_compile 49876.py',
      'python3 -c "import pty; pty.spawn(\'/bin/bash\')" # then Ctrl+Z, stty raw -echo; fg',
    ],
  },
  {
    id: 'phase-03',
    code: 'MOD-03',
    title: 'Linux & Windows Privilege Escalation Drills',
    hours: 'Weeks 4-5 · 8 hrs live',
    mentorLead: 'Both Mentors',
    examWeight: '10 pts per Standalone + AD Footholds',
    focusArea: 'privesc',
    summary:
      'Stop blindly scrolling 4,000 lines of LinPEAS output. Learn to check high-signal vectors manually first, then verify automated findings with precision.',
    deliverables: [
      'Manual 8-command Linux & Windows quick-win triage card',
      'Service binary hijacking, Unquoted Service Paths, and Token Impersonation lab',
      'pspy64 process tracing & writable cron/PATH escalation drills',
    ],
    practiceTargets: ['PG Practice: Internal', 'PG Practice: Craft2', 'HTB: Chatterbox'],
    commandSample: [
      'whoami /priv && sc qc BackupSvc && icacls "C:\\Program Files\\BackupSvc\\agent.exe"',
      'getcap -r / 2>/dev/null; sudo -l; find / -perm -4000 -type f 2>/dev/null',
    ],
  },
  {
    id: 'phase-04',
    code: 'MOD-04',
    title: 'Active Directory 40-Point Chain & Pivoting',
    hours: 'Weeks 6-7 · 8 hrs live',
    mentorLead: 'Devon Park',
    examWeight: '40 / 100 Exam Points',
    focusArea: 'ad',
    summary:
      'Master the complete AD attack path from initial foothold to Domain Controller: clean Ligolo-ng pivoting, BloodHound shortest-path reading, credential harvesting, and lateral movement.',
    deliverables: [
      'Zero-headache Ligolo-ng double-pivot setup script',
      'AD credential looting checklist (SAM, LSA, DPAPI, PowerShell history, shares)',
      'Full 3-machine mock AD set run live with Devon on screen share',
    ],
    practiceTargets: ['OSCP Challenge Labs: Medtech & Relia', 'HTB: Forest & Sauna', 'PG: Hutch'],
    commandSample: [
      './proxy -selfcert -laddr 0.0.0.0:11601  # agent -connect KALI:11601 -ignore-cert',
      'nxc smb 172.16.40.0/24 -u svc_backup -H <NTLM_HASH> --shares --local-auth',
    ],
  },
  {
    id: 'phase-05',
    code: 'MOD-05',
    title: '24-Hour Exam Triage, Pacing & Report QA',
    hours: 'Week 8 · Mock + Review',
    mentorLead: 'Both Mentors',
    examWeight: '70+ Pass Execution',
    focusArea: 'exam',
    summary:
      'Rehearse exact exam-day clock blocks, sleep windows, reset triggers, and screenshot verification so you submit a clean, audit-proof PDF with hours to spare.',
    deliverables: [
      'Timed 6-hour live mock exam simulation (1 AD chain + 1 standalone)',
      'Line-by-line review of your sample Markdown/PDF penetration test report',
      'Hour-by-hour 24h exam runbook tailored to your timezone and stamina',
    ],
    practiceTargets: ['Custom 4-host Timed Mock Bench', 'Sample Report Red-Pen Audit'],
    commandSample: [
      'ip a && whoami && hostname && cat /root/proof.txt  # mandatory single-frame proof',
      'pandoc OSCP-Exam-Report.md -o OSCP-OS-XXXXXX-Exam-Report.pdf --from markdown --template eisvogel',
    ],
  },
];

export const TUTORING_PACKAGES: TutoringPackage[] = [
  {
    id: 'single-bench',
    name: 'Single Box Pairing',
    tag: 'PAY-AS-YOU-GO',
    priceUsd: 85,
    billingLabel: 'per 90-min session',
    cadence: '1 live 90-minute screen-share session',
    bestFor: 'Candidates stuck on a specific blocker (AD pivoting, Windows privesc, or report formatting).',
    mentorsIncluded: 'Choose Devon or Tomas',
    features: [
      '90 minutes live screen-share while you drive the Kali VM',
      'Real-time enumeration critique — no passive lectures',
      'Written post-session gap log with 3 curated follow-up boxes',
      '48-hour async Discord follow-up on the covered topic',
    ],
    deliverables: ['Recorded session recap notes', 'Custom command snippets', 'Targeted PG/HTB box list'],
  },
  {
    id: 'exam-sprint',
    name: '4-Week Exam Sprint',
    tag: 'MOST BOOKED',
    priceUsd: 490,
    billingLabel: '4 weeks total',
    cadence: '2 × 90-min sessions / week (8 live sessions)',
    bestFor: 'Students with an OSCP exam booked in 30-45 days who need AD mastery and exam pacing.',
    recommended: true,
    mentorsIncluded: 'Both Devon & Tomas (split by specialty)',
    features: [
      '8 live 90-minute pairing sessions across AD, PrivEsc, and Web',
      'Full 4-host timed mini-mock with live debrief and score rubric',
      'Red-pen review of your OSCP Markdown/PDF report template',
      'Async Discord access to both mentors between sessions (24h SLA)',
      'Personalized 24-hour exam-day clock & tunnel recovery runbook',
    ],
    deliverables: [
      'Complete Obsidian exam note vault',
      'Verified Ligolo-ng + Chisel cheat sheet',
      'Mock exam scorecard + report audit',
    ],
  },
  {
    id: 'zero-to-pass',
    name: '8-Week Full Mentorship',
    tag: 'COMPREHENSIVE',
    priceUsd: 890,
    billingLabel: '8 weeks total',
    cadence: '2 × 90-min sessions / week (16 live sessions)',
    bestFor: 'Sysadmins, SOC analysts, or retake candidates building end-to-end OSCP readiness from scratch.',
    mentorsIncluded: 'Both Devon & Tomas + exam-week standbys',
    features: [
      '16 live 90-minute sessions covering all 5 curriculum modules',
      'Weekly box assignments reviewed asynchronously before each call',
      'Two timed mock exams (Week 4 checkpoint + Week 7 dress rehearsal)',
      'Unlimited report template revisions until zero proof errors remain',
      'Pre-exam 30-minute readiness check 48 hours before your exam slot',
    ],
    deliverables: [
      'All 5 module playbooks & custom scripts',
      '2 graded mock reports',
      'Exam-week pacing & contingency plan',
    ],
  },
];

export const SAMPLE_OUTCOMES: SampleStudentOutcome[] = [
  {
    id: 'out-1',
    student: 'Kieran M. (Sample Cohort Record)',
    background: 'SOC Analyst Tier 2 · Failed 1st attempt at 50 pts',
    track: '4-Week Exam Sprint',
    score: '80 / 100 · PASS',
    timeTaken: '15h 40m',
    beforeBlocker: 'Spent 7 hours troubleshooting proxychains inside the AD lab and ran out of steam.',
    quote:
      'Devon forced me to rebuild Ligolo-ng tunnels from memory three times until it took 90 seconds. On exam day I cleared the AD chain before dinner.',
  },
  {
    id: 'out-2',
    student: 'Priya S. (Sample Cohort Record)',
    background: 'Linux Systems Engineer · First OSCP attempt',
    track: '8-Week Full Mentorship',
    score: '90 / 100 · PASS',
    timeTaken: '13h 15m',
    beforeBlocker: 'Strong on Linux but froze whenever a Windows service or PowerShell foothold appeared.',
    quote:
      'Having two friends with opposite strengths was huge — Tomas sharpened my web fuzzing, and Devon demystified Windows token abuse without jargon.',
  },
  {
    id: 'out-3',
    student: 'Marcus D. (Sample Cohort Record)',
    background: 'Junior Cloud Engineer · 3 weeks before exam',
    track: 'Single Box Pairing × 3',
    score: '70 / 100 · PASS',
    timeTaken: '19h 50m',
    beforeBlocker: 'Could get initial shells on Proving Grounds but repeatedly missed privilege escalation paths.',
    quote:
      'They never gave me the answer. They watched my terminal, stopped me when I tunnel-visioned, and caught two missing IP screenshots in my practice report.',
  },
];
