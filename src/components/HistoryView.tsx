import { ArrowRight } from 'lucide-react';
import { formatDuration, formatShortDate } from '../lib/storage';
import type { CheckAttempt } from '../types';

interface HistoryViewProps {
  studentName: string;
  attempts: CheckAttempt[];
  onReviewAttempt: (attempt: CheckAttempt) => void;
  onGoToTopics: () => void;
}

export function HistoryView({
  studentName,
  attempts,
  onReviewAttempt,
  onGoToTopics,
}: HistoryViewProps) {
  const myAttempts = attempts
    .filter((a) => a.studentName.toLowerCase() === studentName.toLowerCase())
    .sort(
      (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <span className="text-[12px] font-semibold text-light-on-surface-variant">
          Term 2 · Attempt Log
        </span>
        <h1 className="font-headline text-[28px] leading-[34px] sm:text-[32px] sm:leading-[38px] font-bold text-light-on-surface tracking-[-0.5px]">
          Check History
        </h1>
      </div>

      {myAttempts.length === 0 ? (
        <div className="rounded-[6px] border border-light-outline-variant bg-light-surface-container-lowest p-8 flex flex-col items-center gap-4 text-center">
          <p className="text-[14px] text-light-on-surface-variant max-w-md">
            You haven’t completed any study checks yet. Finish your first topic check to review your answers and track improvement over time.
          </p>
          <button
            type="button"
            onClick={onGoToTopics}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-[6px] bg-light-primary text-light-on-primary text-[13px] font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
          >
            <span>Browse Topics</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="rounded-[6px] border border-light-outline-variant bg-light-surface-container-lowest overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low text-[12px] font-semibold text-light-on-surface-variant">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Topic</th>
                <th className="py-3 px-4 text-right">Accuracy</th>
                <th className="py-3 px-4 text-right">Time</th>
                <th className="py-3 px-4 text-right">Score</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant text-[14px]">
              {myAttempts.map((attempt) => (
                <tr key={attempt.id} className="hover:bg-light-surface/60">
                  <td className="py-3.5 px-4 text-[13px] text-light-on-surface-variant whitespace-nowrap">
                    {formatShortDate(attempt.completedAt)}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-light-on-surface">
                      {attempt.topicTitle}
                    </div>
                    <div className="text-[12px] text-light-on-surface-variant">
                      {attempt.subject}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-light-on-surface">
                    {attempt.accuracy}%
                    <span className="text-[12px] text-light-on-surface-variant ml-1">
                      ({attempt.correctCount}/{attempt.totalQuestions})
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-light-on-surface-variant">
                    {formatDuration(attempt.durationSeconds)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums text-light-primary">
                    {attempt.score}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onReviewAttempt(attempt)}
                      className="min-h-[34px] px-3 rounded-[4px] border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-[12px] font-semibold text-light-on-surface cursor-pointer whitespace-nowrap"
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
