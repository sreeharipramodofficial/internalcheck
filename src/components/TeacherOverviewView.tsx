import { Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  computeLeaderboard,
  computeTopicClassStats,
  formatDuration,
  formatShortDate,
} from '../lib/storage';
import type { CheckAttempt, StudyTopic } from '../types';

interface TeacherOverviewViewProps {
  teacherName: string;
  topics: StudyTopic[];
  attempts: CheckAttempt[];
  roster: string[];
  onInspectAttempt: (attempt: CheckAttempt) => void;
}

type SortKey = 'rank' | 'name' | 'completed' | 'accuracy';

export function TeacherOverviewView({
  teacherName,
  topics,
  attempts,
  roster,
  onInspectAttempt,
}: TeacherOverviewViewProps) {
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('rank');
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);

  const standings = useMemo(
    () => computeLeaderboard(attempts, roster, 'all'),
    [attempts, roster]
  );

  const classAvgAccuracy = useMemo(() => {
    if (attempts.length === 0) return 0;
    return Math.round(
      attempts.reduce((sum, a) => sum + a.accuracy, 0) / attempts.length
    );
  }, [attempts]);

  const topicStats = useMemo(
    () =>
      topics.map((topic, index) => {
        const stats = computeTopicClassStats(topic, attempts);
        const uniqueStudents = new Set(
          attempts
            .filter((a) => a.topicId === topic.id)
            .map((a) => a.studentName.toLowerCase())
        ).size;
        return {
          levelNumber: index + 1,
          topic,
          uniqueStudents,
          ...stats,
        };
      }),
    [topics, attempts]
  );

  const topicsNeedingReview = topicStats.filter(
    (s) => s.attemptsCount > 0 && s.avgAccuracy < 70
  ).length;

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? standings.filter((s) => s.studentName.toLowerCase().includes(q))
      : [...standings];

    list.sort((a, b) => {
      if (sortKey === 'name') return a.studentName.localeCompare(b.studentName);
      if (sortKey === 'completed') return b.topicsCompleted - a.topicsCompleted;
      if (sortKey === 'accuracy') return b.accuracy - a.accuracy;
      return a.rank - b.rank;
    });
    return list;
  }, [standings, query, sortKey]);

  const selectedAttempts = useMemo(() => {
    if (!selectedStudent) return [];
    return attempts
      .filter((a) => a.studentName.toLowerCase() === selectedStudent.toLowerCase())
      .sort(
        (a, b) =>
          new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      );
  }, [attempts, selectedStudent]);

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-light-on-surface-variant">
            Term 2 · Teacher Console · {teacherName}
          </span>
          <h1 className="font-headline text-[28px] leading-[34px] sm:text-[32px] sm:leading-[38px] font-bold text-light-on-surface tracking-[-0.5px]">
            Class Overview
          </h1>
        </div>

        {/* 4-column stat strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-light-outline-variant border border-light-outline-variant rounded-[6px] overflow-hidden">
          <div className="p-4 sm:p-5 bg-light-surface-container-lowest flex flex-col gap-1">
            <span className="text-[12px] text-light-on-surface-variant">Class Average</span>
            <span className="font-mono text-[24px] leading-[28px] font-bold text-light-primary tabular-nums">
              {classAvgAccuracy}%
            </span>
          </div>
          <div className="p-4 sm:p-5 bg-light-surface-container-lowest flex flex-col gap-1">
            <span className="text-[12px] text-light-on-surface-variant">Students</span>
            <span className="font-mono text-[24px] leading-[28px] font-bold text-light-on-surface tabular-nums">
              {standings.length}
            </span>
          </div>
          <div className="p-4 sm:p-5 bg-light-surface-container-lowest flex flex-col gap-1">
            <span className="text-[12px] text-light-on-surface-variant">Checks Completed</span>
            <span className="font-mono text-[24px] leading-[28px] font-bold text-light-on-surface tabular-nums">
              {attempts.length}
            </span>
          </div>
          <div className="p-4 sm:p-5 bg-light-surface-container-lowest flex flex-col gap-1">
            <span className="text-[12px] text-light-on-surface-variant">Needs Review</span>
            <span className="font-mono text-[24px] leading-[28px] font-bold text-light-tertiary tabular-nums">
              {topicsNeedingReview}
            </span>
          </div>
        </div>
      </section>

      {/* Topic Accuracy Breakdown */}
      <section className="rounded-[6px] border border-light-outline-variant bg-light-surface-container-lowest p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
            Topic Accuracy Breakdown
          </h2>
          <span className="text-[12px] text-light-on-surface-variant">
            Below 70% flagged for re-teach
          </span>
        </div>

        <div className="flex flex-col gap-3.5">
          {topicStats.map(({ levelNumber, topic, uniqueStudents, attemptsCount, avgAccuracy }) => {
            const needsReview = attemptsCount > 0 && avgAccuracy < 70;
            return (
              <div key={topic.id} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-3 text-[13px]">
                  <span className="font-semibold text-light-on-surface truncate">
                    <span className="font-mono text-[11px] text-light-primary mr-2">
                      L{levelNumber}
                    </span>
                    {topic.title}
                    <span className="font-normal text-light-on-surface-variant ml-2">
                      {topic.pageRef}
                    </span>
                  </span>
                  <div className="flex items-center gap-3 shrink-0">
                    {needsReview && (
                      <span className="text-[12px] font-semibold text-light-tertiary">
                        Review
                      </span>
                    )}
                    <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                      {uniqueStudents} {uniqueStudents === 1 ? 'student' : 'students'}
                    </span>
                    <span className="font-mono text-[13px] font-bold tabular-nums text-light-on-surface w-11 text-right">
                      {attemptsCount > 0 ? `${avgAccuracy}%` : '—'}
                    </span>
                    <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums w-16 text-right">
                      {attemptsCount} {attemptsCount === 1 ? 'try' : 'tries'}
                    </span>
                  </div>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                  <div
                    className={`h-full transition-all duration-200 ${
                      needsReview ? 'bg-light-tertiary-container' : 'bg-light-secondary'
                    }`}
                    style={{ width: `${attemptsCount > 0 ? avgAccuracy : 0}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Student Roster Table */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
            Student Progress
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search students..."
                aria-label="Search students"
                className="w-full min-h-[40px] pl-9 pr-3 rounded-[6px] border border-light-outline-variant bg-light-surface-container-lowest text-[13px] text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </div>

            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
              aria-label="Sort students"
              className="min-h-[40px] px-3 rounded-[6px] border border-light-outline-variant bg-light-surface-container-lowest text-[13px] text-light-on-surface focus:border-light-primary focus:outline-none"
            >
              <option value="rank">Sort: Rank</option>
              <option value="accuracy">Sort: Accuracy</option>
              <option value="completed">Sort: Checks</option>
              <option value="name">Sort: Name</option>
            </select>
          </div>
        </div>

        <div className="rounded-[6px] border border-light-outline-variant bg-light-surface-container-lowest overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[580px]">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low text-[12px] font-semibold text-light-on-surface-variant">
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4 text-right">Rank</th>
                <th className="py-3 px-4 text-right">Checks</th>
                <th className="py-3 px-4 text-right">Accuracy</th>
                <th className="py-3 px-4 text-right">Score</th>
                <th className="py-3 px-4 text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant text-[14px]">
              {filteredStudents.map((student) => (
                <tr key={student.studentName} className="hover:bg-light-surface/60">
                  <td className="py-3.5 px-4 font-semibold text-light-on-surface">
                    {student.studentName}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-light-on-surface-variant">
                    #{student.rank}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-light-on-surface">
                    {student.topicsCompleted}/{topics.filter((t) => t.published).length}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-light-on-surface">
                    {student.attemptsCount > 0 ? `${student.accuracy}%` : '—'}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums text-light-primary">
                    {student.totalScore.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedStudent(student.studentName)}
                      className="min-h-[34px] px-3 rounded-[4px] border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-[12px] font-semibold text-light-on-surface cursor-pointer whitespace-nowrap"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
              {filteredStudents.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-[13px] text-light-on-surface-variant"
                  >
                    No students match “{query}”.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Student Detail Drawer / Modal */}
      {selectedStudent && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedStudent} attempt history`}
        >
          <div className="w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
              <div>
                <h3 className="font-headline text-[20px] font-semibold text-light-on-surface">
                  {selectedStudent}
                </h3>
                <p className="text-[12px] text-light-on-surface-variant">
                  {selectedAttempts.length}{' '}
                  {selectedAttempts.length === 1 ? 'attempt' : 'attempts'} recorded
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                aria-label="Close student detail"
                className="min-w-[40px] min-h-[40px] rounded-[4px] flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedAttempts.length === 0 ? (
              <p className="text-[14px] text-light-on-surface-variant py-6 text-center">
                No completed checks yet for this student.
              </p>
            ) : (
              <div className="flex flex-col divide-y divide-light-outline-variant">
                {selectedAttempts.map((att) => (
                  <div
                    key={att.id}
                    className="py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-semibold text-[14px] text-light-on-surface truncate">
                        {att.topicTitle}
                      </span>
                      <span className="text-[12px] text-light-on-surface-variant tabular-nums">
                        {formatShortDate(att.completedAt)} · {att.accuracy}% ·{' '}
                        {formatDuration(att.durationSeconds)} · {att.score} pts
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedStudent(null);
                        onInspectAttempt(att);
                      }}
                      className="min-h-[34px] px-3 rounded-[4px] border border-light-outline-variant hover:bg-light-surface-container-low text-[12px] font-semibold text-light-on-surface cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Inspect
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
