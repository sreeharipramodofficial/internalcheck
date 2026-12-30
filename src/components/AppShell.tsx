import {
  BarChart3,
  BookOpen,
  History,
  LogOut,
  Map as MapIcon,
  Trophy,
  UserRound,
  Users,
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { CharacterOption } from '../data/characters';
import type { StudentTab, TeacherTab, UserSession } from '../types';
import { BrandIcon } from './BrandIcon';
import JellyRadio from './JellyRadio';

interface AppShellProps {
  session: UserSession;
  activeTab: StudentTab | TeacherTab;
  onSelectTab: (tab: StudentTab | TeacherTab) => void;
  onSignOut: () => void;
  selectedCharacter?: CharacterOption;
  hideBottomNav?: boolean;
  children: ReactNode;
}

export function AppShell({
  session,
  activeTab,
  onSelectTab,
  onSignOut,
  selectedCharacter,
  hideBottomNav = false,
  children,
}: AppShellProps) {
  const isTeacher = session.role === 'teacher';

  const navItems: { id: StudentTab | TeacherTab; label: string; icon: typeof BookOpen }[] =
    isTeacher
      ? [
          { id: 'overview', label: 'Class', icon: Users },
          { id: 'topics', label: 'Topics', icon: BookOpen },
          { id: 'leaderboard', label: 'Rankings', icon: BarChart3 },
        ]
      : [
          { id: 'topics', label: 'Quest Map', icon: MapIcon },
          { id: 'characters', label: 'Characters', icon: UserRound },
          { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
          { id: 'history', label: 'History', icon: History },
        ];

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Top Bar: strict 3-zone contract */}
      <header className="sticky top-0 z-30 w-full h-14 border-b border-light-outline-variant bg-light-surface-container-lowest">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Brand mark */}
          <button
            type="button"
            onClick={() => onSelectTab(isTeacher ? 'overview' : 'topics')}
            className="flex items-center gap-2 shrink-0 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/30 rounded-sm"
          >
            <BrandIcon size="sm" />
            <span className="font-headline text-[18px] sm:text-[20px] leading-[24px] font-semibold text-light-on-surface">
              Internal Check
            </span>
          </button>

          {/* Zone 2: Animated JellyRadio navigation (desktop) */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center">
            <JellyRadio
              items={navItems.map((item) => {
                const Icon = item.icon;
                return {
                  value: item.id,
                  label: item.label,
                  icon: <Icon className="w-3.5 h-3.5" />,
                };
              })}
              value={activeTab}
              onChange={(val) => onSelectTab(val as StudentTab | TeacherTab)}
              chipColor="#eaf3fc"
              activeColor="#384959"
              textColor="#384959"
              activeTextColor="#ffffff"
              size="md"
              gap={8}
              radius={18}
              swell={0.2}
              barge={6}
              shrink={0.05}
              jelly={1}
              bounce={0.25}
              stagger={22}
              stiffness={580}
            />
          </nav>

          {/* Zone 3: Single primary/account action */}
          <div className="flex items-center gap-2.5 shrink-0">
            {!isTeacher && selectedCharacter ? (
              <button
                type="button"
                onClick={() => onSelectTab('characters')}
                title="Change character"
                className="flex items-center gap-2 pr-2.5 pl-1 py-1 rounded-full border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container-high transition-colors cursor-pointer"
              >
                <span
                  className="w-7 h-7 rounded-full bg-[#2a3845] border-2 flex items-center justify-center overflow-hidden shrink-0"
                  style={{ borderColor: selectedCharacter.accent }}
                >
                  <img
                    src={selectedCharacter.src}
                    alt={session.name}
                    className="w-6 h-6 object-contain translate-y-0.5"
                    style={{ imageRendering: 'pixelated' }}
                  />
                </span>
                <span className="hidden sm:inline text-[12px] font-semibold text-[#384959] whitespace-nowrap max-w-[120px] truncate">
                  {session.name}
                </span>
              </button>
            ) : (
              <span className="hidden sm:inline text-[12px] text-light-on-surface-variant whitespace-nowrap max-w-[140px] truncate">
                {session.name}
              </span>
            )}
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-[6px] border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low text-[12px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className={`flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 ${
          hideBottomNav ? 'pb-8' : 'pb-24 md:pb-12'
        }`}
      >
        {children}
      </main>

      {/* Desktop Footer */}
      <footer className="hidden md:block w-full border-t border-light-outline-variant bg-light-surface-container-lowest px-6 py-4 text-center">
        <span className="text-[12px] text-light-on-surface-variant">
          Internal Check · Classroom Study Game · Term 2
        </span>
      </footer>

      {/* Mobile Bottom Tab Bar (under 15% viewport height combined with 56px header) */}
      {!hideBottomNav && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-light-outline-variant bg-light-surface-container-lowest pb-safe"
        >
          <div className={`grid h-16 ${isTeacher ? 'grid-cols-3' : 'grid-cols-4'}`}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`flex flex-col items-center justify-center gap-1 min-h-[48px] transition-colors cursor-pointer ${
                    isActive
                      ? 'text-light-primary bg-light-surface-container-low'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 1.8} />
                  <span className="text-[11px] font-semibold whitespace-nowrap">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
