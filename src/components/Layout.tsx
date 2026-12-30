import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  CalendarCheck,
  Clock,
  Layers,
  Menu,
  ShieldCheck,
  Terminal,
  Users,
  X,
} from 'lucide-react';
import { NAV_ITEMS } from '../data/siteData';

const NAV_ICONS = {
  '/': Terminal,
  '/curriculum': BookOpen,
  '/mentors': Users,
  '/pricing': Layers,
  '/book': CalendarCheck,
} as const;

export function Layout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  return (
    <div className="drawer min-h-screen bg-base-100 text-base-content">
      <input
        id="bench-nav-drawer"
        type="checkbox"
        className="drawer-toggle"
        checked={drawerOpen}
        onChange={(e) => setDrawerOpen(e.target.checked)}
      />

      <div className="drawer-content flex min-h-screen flex-col">
        {/* Top Workstation Telemetry Strip */}
        <div className="border-b border-base-300 bg-neutral text-neutral-content">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-1.5 font-mono text-xs sm:px-6">
            <div className="flex items-center gap-2.5">
              <span className="status status-success status-sm" aria-hidden="true" />
              <span>MENTORS ONLINE: DEVON PARK &amp; TOMAS HERRERA</span>
            </div>
            <div className="hidden items-center gap-4 text-neutral-content/75 md:flex">
              <span className="tabular-nums">OSCP FLOOR: 70/100 PTS</span>
              <span aria-hidden="true">|</span>
              <span className="tabular-nums">EXAM WINDOW: 23H 45M + 24H REPORT</span>
              <span aria-hidden="true">|</span>
              <span>NEXT OPEN COHORT: 2 SEATS</span>
            </div>
          </div>
        </div>

        {/* Main Header Navbar */}
        <header className="sticky top-0 z-30 border-b border-base-300 bg-base-100/95 backdrop-blur-xs">
          <div className="navbar mx-auto max-w-7xl px-4 sm:px-6">
            <div className="navbar-start gap-2">
              <label
                htmlFor="bench-nav-drawer"
                aria-label="Open navigation menu"
                className="btn btn-sm btn-square btn-ghost drawer-button lg:hidden"
              >
                <Menu className="size-4" aria-hidden="true" />
              </label>

              <Link
                to="/"
                className="flex items-center gap-3 border border-base-300 bg-base-200 px-3 py-1.5 transition-colors hover:border-base-content/50"
              >
                <Terminal className="size-4 text-primary" aria-hidden="true" />
                <span className="font-display text-sm tracking-tight text-base-content sm:text-base">
                  BENCH &amp; SHELL
                </span>
                <span className="badge badge-sm badge-ghost hidden font-mono sm:inline-flex">
                  OSCP-2X
                </span>
              </Link>
            </div>

            <nav aria-label="Primary navigation" className="navbar-center hidden lg:flex">
              <ul className="menu menu-horizontal font-mono text-xs">
                {NAV_ITEMS.filter((item) => item.to !== '/book').map((item) => {
                  const Icon = NAV_ICONS[item.to as keyof typeof NAV_ICONS];
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.to === '/'}
                        className={({ isActive }) => (isActive ? 'menu-active' : undefined)}
                      >
                        <Icon className="size-3.5" aria-hidden="true" />
                        <span className="tabular-nums opacity-60">{item.code}</span>
                        <span>{item.label}</span>
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="navbar-end gap-2">
              <Link to="/book" className="btn btn-sm btn-primary font-mono">
                <CalendarCheck className="size-3.5" aria-hidden="true" />
                <span>Book Diagnostic</span>
                <ArrowUpRight className="size-3.5 hidden sm:inline" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </header>

        {/* Main Route View */}
        <main className="flex-1">
          <Outlet />
        </main>

        {/* Footer */}
        <div className="border-t border-base-300 bg-neutral text-neutral-content">
          <footer className="footer sm:footer-horizontal mx-auto max-w-7xl px-4 py-12 sm:px-6">
            <aside className="max-w-sm space-y-3">
              <div className="flex items-center gap-2.5">
                <Terminal className="size-5 text-neutral-content" aria-hidden="true" />
                <span className="font-display text-base tracking-tight">BENCH &amp; SHELL</span>
              </div>
              <p className="text-sm leading-relaxed text-neutral-content/80">
                Direct 1-on-1 OSCP exam preparation run by two friends who passed the exam and now
                pair live over screen share on Active Directory chains, privilege escalation, and
                audit-ready reports.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-xs text-neutral-content/70">
                <ShieldCheck className="size-3.5 text-neutral-content/80" aria-hidden="true" />
                <span>Independent mentorship — not affiliated with OffSec.</span>
              </div>
            </aside>

            <nav aria-label="Site routes">
              <h6 className="footer-title font-mono">Workstation Routes</h6>
              <Link to="/" className="link link-hover">
                01 · Overview &amp; Score Ledger
              </Link>
              <Link to="/curriculum" className="link link-hover">
                02 · 5-Phase OSCP Syllabus
              </Link>
              <Link to="/mentors" className="link link-hover">
                03 · Mentors &amp; Exam Story
              </Link>
              <Link to="/pricing" className="link link-hover">
                04 · Tutoring Packages &amp; FAQ
              </Link>
              <Link to="/book" className="link link-hover">
                05 · Free 20-Min Readiness Call
              </Link>
            </nav>

            <nav aria-label="Lab coverage">
              <h6 className="footer-title font-mono">Core Drill Focus</h6>
              <Link to="/curriculum?track=ad" className="link link-hover">
                Active Directory 40-Pt Chain
              </Link>
              <Link to="/curriculum?track=privesc" className="link link-hover">
                Linux &amp; Windows PrivEsc
              </Link>
              <Link to="/curriculum?track=foothold" className="link link-hover">
                Exploit Debugging &amp; Web Footholds
              </Link>
              <Link to="/curriculum?track=exam" className="link link-hover">
                24h Exam Pacing &amp; Report QA
              </Link>
            </nav>

            <nav aria-label="Operating hours">
              <h6 className="footer-title font-mono">Mentor Windows</h6>
              <div className="flex items-center gap-2 text-sm text-neutral-content/85">
                <Clock className="size-3.5 text-neutral-content/75" aria-hidden="true" />
                <span className="font-mono text-xs">Devon · UTC-5 (18:00-22:30)</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-neutral-content/85">
                <Clock className="size-3.5 text-secondary" aria-hidden="true" />
                <span className="font-mono text-xs">Tomas · UTC+1 (17:00-21:30)</span>
              </div>
              <p className="mt-2 font-mono text-xs text-neutral-content/60">
                Sample roster, cohort outcomes, and schedule slots displayed for demo preview.
              </p>
            </nav>
          </footer>

          <div className="border-t border-base-300/60">
            <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 py-4 font-mono text-xs text-neutral-content/65 sm:flex-row sm:items-center sm:px-6">
              <span>© 2026 Bench &amp; Shell Mentorship (Devon Park &amp; Tomas Herrera)</span>
              <span>OSCP® is a registered trademark of Offensive Security Services, LLC.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <div className="drawer-side z-40">
        <label
          htmlFor="bench-nav-drawer"
          aria-label="Close navigation menu"
          className="drawer-overlay bg-neutral/80"
        />
        <aside className="flex min-h-full w-72 max-w-[85vw] flex-col justify-between border-r border-base-300 bg-base-200 p-4 text-base-content">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-base-300 pb-3">
              <div className="flex items-center gap-2">
                <Terminal className="size-4 text-base-content" aria-hidden="true" />
                <span className="font-display text-sm">BENCH &amp; SHELL</span>
              </div>
              <button
                type="button"
                aria-label="Close menu"
                className="btn btn-sm btn-square btn-ghost"
                onClick={() => setDrawerOpen(false)}
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <ul className="menu w-full font-mono text-xs">
              {NAV_ITEMS.map((item) => {
                const Icon = NAV_ICONS[item.to as keyof typeof NAV_ICONS];
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.to === '/'}
                      className={({ isActive }) => (isActive ? 'menu-active' : undefined)}
                      onClick={() => setDrawerOpen(false)}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                      <span className="tabular-nums opacity-60">{item.code}</span>
                      <span>{item.label}</span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="border border-base-300 bg-base-100 p-3 font-mono text-xs">
            <div className="flex items-center gap-2 text-base-content">
              <span className="status status-success status-sm" aria-hidden="true" />
              <span>2 cohort seats open</span>
            </div>
            <p className="mt-1.5 text-base-content/70">
              Free 20-min diagnostic call with Devon or Tomas before paying.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
