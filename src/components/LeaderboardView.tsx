import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, RotateCcw, Search, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import { getCharacterForStudent } from '../data/characters';
import { computeLeaderboard } from '../lib/storage';
import type { CheckAttempt, StudyTopic } from '../types';

interface LeaderboardViewProps {
  currentUserName: string;
  isTeacher: boolean;
  topics: StudyTopic[];
  attempts: CheckAttempt[];
  roster: string[];
  studentAvatars?: Record<string, string>;
  onResetDemoData?: () => void;
}

function formatCompactXp(xp: number): string {
  if (xp >= 1000000) return `${(xp / 1000000).toFixed(1).replace(/\.0$/, '')}m`;
  if (xp >= 1000) return `${(xp / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return xp.toString();
}

function RankMedal({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <div
        className="w-8 h-8 flex items-center justify-center shrink-0"
        title="1st Place"
        aria-label="Rank 1 Gold Medal"
      >
        <svg viewBox="0 0 36 36" className="w-8 h-8">
          <path d="M12 2 L18 14 L24 2 L19 2 L18 8 L17 2 Z" fill="#d94e4e" />
          <path d="M10 2 L15 15 L12 16 L6 4 Z" fill="#e86a4e" />
          <path d="M26 2 L21 15 L24 16 L30 4 Z" fill="#f08055" />
          <circle cx="18" cy="21" r="11" fill="#e09c16" stroke="#b37407" strokeWidth="1.5" />
          <circle cx="18" cy="21" r="8.5" fill="#ffd152" />
          <text
            x="18"
            y="25"
            textAnchor="middle"
            fill="#7a4c00"
            fontSize="11.5"
            fontWeight="800"
            fontFamily="Space Mono, monospace"
          >
            1
          </text>
        </svg>
      </div>
    );
  }
  if (rank === 2) {
    return (
      <div
        className="w-8 h-8 flex items-center justify-center shrink-0"
        title="2nd Place"
        aria-label="Rank 2 Silver Medal"
      >
        <svg viewBox="0 0 36 36" className="w-8 h-8">
          <path d="M10 2 L15 15 L12 16 L6 4 Z" fill="#4f8cc9" />
          <path d="M26 2 L21 15 L24 16 L30 4 Z" fill="#88bdf2" />
          <circle cx="18" cy="21" r="11" fill="#90a5b9" stroke="#64788c" strokeWidth="1.5" />
          <circle cx="18" cy="21" r="8.5" fill="#dde8f2" />
          <text
            x="18"
            y="25"
            textAnchor="middle"
            fill="#384959"
            fontSize="11.5"
            fontWeight="800"
            fontFamily="Space Mono, monospace"
          >
            2
          </text>
        </svg>
      </div>
    );
  }
  if (rank === 3) {
    return (
      <div
        className="w-8 h-8 flex items-center justify-center shrink-0"
        title="3rd Place"
        aria-label="Rank 3 Bronze Medal"
      >
        <svg viewBox="0 0 36 36" className="w-8 h-8">
          <path d="M10 2 L15 15 L12 16 L6 4 Z" fill="#5e9a8d" />
          <path d="M26 2 L21 15 L24 16 L30 4 Z" fill="#82bfb2" />
          <circle cx="18" cy="21" r="11" fill="#b86b35" stroke="#85481e" strokeWidth="1.5" />
          <circle cx="18" cy="21" r="8.5" fill="#e69f68" />
          <text
            x="18"
            y="25"
            textAnchor="middle"
            fill="#5e2e0b"
            fontSize="11.5"
            fontWeight="800"
            fontFamily="Space Mono, monospace"
          >
            3
          </text>
        </svg>
      </div>
    );
  }
  return (
    <div className="w-7 h-7 rounded-full bg-[#24313d] border border-[#52697f] flex items-center justify-center font-mono text-[12px] font-bold text-[#bdddfc] tabular-nums shrink-0">
      {rank}
    </div>
  );
}

function LevelProgressRing({
  level,
  progress,
  rank,
}: {
  level: number;
  progress: number;
  rank: number;
}) {
  const size = 40;
  const stroke = 3;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - progress);
  const strokeColor =
    rank === 1
      ? '#ffd152'
      : rank === 2
      ? '#bdddfc'
      : rank === 3
      ? '#e69f68'
      : '#56d19a';

  return (
    <div
      className="relative w-10 h-10 flex items-center justify-center shrink-0"
      title={`Level ${level} · ${Math.round(progress * 100)}% to next level`}
    >
      <svg viewBox={`0 0 ${size} ${size}`} className="w-10 h-10 -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="#222e39"
          stroke="#465b6e"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={strokeColor}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute font-mono text-[12px] font-bold text-white tabular-nums">
        {level}
      </span>
    </div>
  );
}

export function LeaderboardView({
  currentUserName,
  isTeacher,
  topics,
  attempts,
  roster,
  studentAvatars,
  onResetDemoData,
}: LeaderboardViewProps) {
  const [selectedTopicId, setSelectedTopicId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [confirmReset, setConfirmReset] = useState(false);
  const [expanded, setExpanded] = useState(true);

  const PAGE_SIZE = 25;

  const publishedTopics = useMemo(
    () => topics.filter((t) => t.published),
    [topics]
  );

  const entries = useMemo(
    () => computeLeaderboard(attempts, roster, selectedTopicId),
    [attempts, roster, selectedTopicId]
  );

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) => e.studentName.toLowerCase().includes(q));
  }, [entries, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedEntries = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredEntries.slice(start, start + PAGE_SIZE);
  }, [filteredEntries, safePage]);

  const myEntry = !isTeacher
    ? entries.find(
        (e) => e.studentName.toLowerCase() === currentUserName.toLowerCase()
      )
    : undefined;

  const leader = entries[0];
  const leaderChar = leader
    ? getCharacterForStudent(leader.studentName, studentAvatars)
    : null;

  return (
    <div className="flex flex-col gap-6">
      {/* Top Page Title & Filters */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-light-on-surface-variant">
            Term 2 · First-Try Score Per Syllabus Level (Replays allowed for practice)
          </span>
          <h1 className="font-headline text-[28px] leading-[34px] sm:text-[32px] sm:leading-[38px] font-bold text-[#384959] tracking-[-0.5px]">
            Class Leaderboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-[12px] text-light-on-surface-variant">
            <span className="whitespace-nowrap font-semibold">Scope</span>
            <select
              value={selectedTopicId}
              onChange={(e) => setSelectedTopicId(e.target.value)}
              aria-label="Filter leaderboard by topic"
              className="min-h-[40px] px-3 rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest text-[#384959] text-[13px] font-medium focus:border-[#88bdf2] focus:outline-none"
            >
              <option value="all">All Topics (Overall)</option>
              {publishedTopics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.title}
                </option>
              ))}
            </select>
          </label>

          {isTeacher && onResetDemoData && (
            <>
              {confirmReset ? (
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetDemoData();
                      setConfirmReset(false);
                    }}
                    className="min-h-[40px] px-3 rounded-[6px] bg-light-error text-light-on-error text-[12px] font-semibold whitespace-nowrap cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="min-h-[40px] px-3 rounded-[6px] border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-semibold whitespace-nowrap cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-[12px] font-semibold text-[#384959] whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Data</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Standing Highlight Strip with Leader Character Avatar */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-light-outline-variant border border-light-outline-variant rounded-[10px] overflow-hidden shadow-[0_6px_18px_rgba(56,73,89,0.06)]">
        <div className="p-4 sm:p-5 bg-light-surface-container-lowest flex items-center gap-3.5">
          {leaderChar && leader && leader.totalScore > 0 && (
            <div
              className="w-12 h-12 rounded-full bg-[#2a3845] border-2 flex items-center justify-center overflow-hidden shrink-0 shadow-sm"
              style={{ borderColor: '#ffd152' }}
            >
              <img
                src={leaderChar.src}
                alt={leader.studentName}
                className="w-11 h-11 object-contain translate-y-0.5"
                style={{ imageRendering: 'pixelated' }}
              />
            </div>
          )}
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-[12px] text-light-on-surface-variant">Current Leader</span>
            <span className="font-headline text-[18px] font-semibold text-[#384959] truncate">
              {leader && leader.totalScore > 0 ? leader.studentName : 'No scores yet'}
            </span>
            {leader && leader.totalScore > 0 && (
              <span className="font-mono text-[12px] text-[#6a89a7] tabular-nums">
                {leader.totalScore.toLocaleString()} pts · Lv.{leader.level}
              </span>
            )}
          </div>
        </div>
        <div className="p-4 sm:p-5 bg-light-surface-container-lowest flex flex-col justify-center gap-1">
          <span className="text-[12px] text-light-on-surface-variant">
            {isTeacher ? 'Students Ranked' : 'Your Standing'}
          </span>
          <span className="font-mono text-[22px] leading-[26px] font-bold text-[#384959] tabular-nums">
            {isTeacher
              ? entries.length
              : myEntry
              ? `#${myEntry.rank} of ${entries.length}`
              : '—'}
          </span>
        </div>
        <div className="p-4 sm:p-5 bg-light-surface-container-lowest flex flex-col justify-center gap-1">
          <span className="text-[12px] text-light-on-surface-variant">
            {isTeacher ? 'Highest Score' : 'Gap to #1'}
          </span>
          <span className="font-mono text-[22px] leading-[26px] font-bold text-[#6a89a7] tabular-nums">
            {isTeacher
              ? (leader?.totalScore ?? 0).toLocaleString()
              : myEntry && leader
              ? myEntry.rank === 1
                ? 'Leading'
                : `${(leader.totalScore - myEntry.totalScore).toLocaleString()} pts`
              : '—'}
          </span>
        </div>
      </section>

      {/* Modern Elevated Ranked Leaderboard Card (inspired by uploaded 2nd image, Stormy Morning slate palette) */}
      <section className="rounded-[14px] border-2 border-[#384959] bg-[#26333f] text-white shadow-[0_14px_30px_rgba(38,51,63,0.28)] overflow-hidden">
        {/* Card Header Bar */}
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="w-full px-5 sm:px-6 py-4 flex items-center justify-between border-b border-[#3c4f61] bg-[#23303c] hover:bg-[#2a3947] transition-colors cursor-pointer"
          aria-expanded={expanded}
        >
          <span className="font-headline text-[18px] font-bold tracking-[0.01em] text-white">
            Leaderboard
          </span>
          <span className="text-[#bdddfc]">
            {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </span>
        </button>

        {expanded && (
          <div className="px-3 sm:px-5 pt-3 pb-5 flex flex-col gap-3">
            {/* Search bar + count for 100+ students */}
            {entries.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="relative flex-1 min-w-[200px] max-w-xs">
                  <Search className="w-3.5 h-3.5 text-[#9eb8d1] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Search student name..."
                    aria-label="Search student on leaderboard"
                    className="w-full h-9 pl-8 pr-3 rounded-[8px] border border-[#3d5264] bg-[#1e2933] text-[12px] text-white placeholder:text-[#7f9bb5] focus:border-[#88bdf2] focus:outline-none"
                  />
                </div>
                <span className="font-mono text-[11px] text-[#9eb8d1] tabular-nums">
                  Showing {pagedEntries.length} of {filteredEntries.length} ranked
                  {entries.length !== filteredEntries.length ? ` (${entries.length} total)` : ''}
                </span>
              </div>
            )}

            {entries.length === 0 ? (
              <div className="py-12 px-4 flex flex-col items-center justify-center text-center gap-2.5">
                <div className="w-12 h-12 rounded-full bg-[#1e2933] border border-[#3d5264] flex items-center justify-center text-[#88bdf2]">
                  <Trophy className="w-6 h-6" />
                </div>
                <p className="font-headline text-[16px] font-semibold text-white">
                  No students ranked yet
                </p>
                <p className="text-[13px] text-[#9eb8d1] max-w-md">
                  Complete at least Level 1 to earn your position on the class leaderboard.
                </p>
              </div>
            ) : (
              <>
                {/* Column Header Row */}
                <div className="grid grid-cols-[40px_minmax(0,1fr)_52px_56px_48px_46px] sm:grid-cols-[54px_minmax(0,1fr)_72px_78px_82px_72px_66px] items-center px-3 sm:px-4 py-2 text-[12px] font-semibold text-[#9eb8d1]">
                  <span>#</span>
                  <span>User</span>
                  <span className="hidden sm:block text-right">Quests</span>
                  <span className="text-right">Acc</span>
                  <span className="text-right">Score</span>
                  <span className="text-right">Exp</span>
                  <span className="text-center">Level</span>
                </div>

                {/* Individual Floating Row Cards (supports 100+ students cleanly) */}
                <div className="flex flex-col gap-2 max-h-[620px] overflow-y-auto pr-0.5">
                  {pagedEntries.map((entry) => {
                    const isMe =
                      !isTeacher &&
                      entry.studentName.toLowerCase() === currentUserName.toLowerCase();
                    const char = getCharacterForStudent(entry.studentName, studentAvatars);

                    return (
                      <div
                        key={entry.studentName}
                        className={`grid grid-cols-[40px_minmax(0,1fr)_52px_56px_48px_46px] sm:grid-cols-[54px_minmax(0,1fr)_72px_78px_82px_72px_66px] items-center px-3 sm:px-4 py-2.5 sm:py-3 rounded-[10px] border transition-colors ${
                          isMe
                            ? 'bg-[#364d63] border-[#88bdf2] shadow-[0_0_0_1px_rgba(136,189,242,0.35)]'
                            : 'bg-[#2f404f] border-[#3d5264] hover:bg-[#35485a]'
                        }`}
                      >
                        {/* Rank Medal / Number */}
                        <div className="flex items-center justify-start">
                          <RankMedal rank={entry.rank} />
                        </div>

                        {/* Selected Character Avatar + Student Name */}
                        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 pr-2">
                          <div
                            className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#222e39] border-2 flex items-center justify-center overflow-hidden shrink-0 shadow-sm"
                            style={{
                              borderColor:
                                entry.rank === 1
                                  ? '#ffd152'
                                  : entry.rank === 2
                                  ? '#bdddfc'
                                  : entry.rank === 3
                                  ? '#e69f68'
                                  : char.accent,
                            }}
                          >
                            <img
                              src={char.src}
                              alt={entry.studentName}
                              className="w-8 h-8 sm:w-10 sm:h-10 object-contain translate-y-0.5"
                              style={{ imageRendering: 'pixelated' }}
                            />
                          </div>
                          <div className="min-w-0 flex flex-col">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="font-semibold text-[13px] sm:text-[15px] text-white truncate">
                                {entry.studentName}
                              </span>
                              {isMe && (
                                <span className="text-[11px] font-mono font-bold text-[#88bdf2] shrink-0">
                                  (You)
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-[#9eb8d1] truncate">
                              {entry.starsEarned}★ · {entry.topicsCompleted} {entry.topicsCompleted === 1 ? 'level' : 'levels'}
                            </span>
                          </div>
                        </div>

                        {/* Quests Cleared */}
                        <div className="hidden sm:block text-right font-mono text-[13px] text-[#d6e7f7] tabular-nums">
                          {entry.topicsCompleted}/{publishedTopics.length}
                        </div>

                        {/* Accuracy */}
                        <div className="text-right font-mono text-[12px] sm:text-[13px] font-semibold text-[#56d19a] tabular-nums">
                          {entry.accuracy}%
                        </div>

                        {/* Score */}
                        <div className="text-right font-mono text-[12px] sm:text-[14px] font-bold text-white tabular-nums">
                          {entry.totalScore.toLocaleString()}
                        </div>

                        {/* Compact Exp */}
                        <div className="text-right font-mono text-[12px] sm:text-[14px] text-[#bdddfc] tabular-nums">
                          {formatCompactXp(entry.xp)}
                        </div>

                        {/* Level Circular Progress Ring */}
                        <div className="flex items-center justify-center">
                          <LevelProgressRing
                            level={entry.level}
                            progress={entry.levelProgress}
                            rank={entry.rank}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Pagination Controls for 100+ Students */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between pt-2 border-t border-[#3c4f61] text-[12px] text-[#bdddfc]">
                    <span className="font-mono tabular-nums">
                      Page {safePage} of {totalPages}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={safePage <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="inline-flex items-center gap-1 h-8 px-2.5 rounded-[6px] border border-[#3d5264] bg-[#1e2933] hover:bg-[#2a3947] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Prev</span>
                      </button>
                      <button
                        type="button"
                        disabled={safePage >= totalPages}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        className="inline-flex items-center gap-1 h-8 px-2.5 rounded-[6px] border border-[#3d5264] bg-[#1e2933] hover:bg-[#2a3947] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <span>Next</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
