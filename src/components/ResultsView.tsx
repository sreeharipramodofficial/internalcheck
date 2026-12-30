import { ArrowLeft, ArrowRight, RotateCcw, Star, Trophy } from 'lucide-react';
import { formatDuration, formatShortDate } from '../lib/storage';
import type { CheckAttempt, StudyTopic } from '../types';

interface ResultsViewProps {
  attempt: CheckAttempt;
  topic?: StudyTopic;
  rankAfter?: number | null;
  onBack: () => void;
  onViewLeaderboard?: () => void;
  onRetake?: () => void;
  onNextLevel?: () => void;
  backLabel?: string;
}

export function ResultsView({
  attempt,
  topic,
  rankAfter,
  onBack,
  onViewLeaderboard,
  onRetake,
  onNextLevel,
  backLabel = 'Back to Quest Map',
}: ResultsViewProps) {
  const stars =
    attempt.stars ??
    (attempt.accuracy >= 90 ? 3 : attempt.accuracy >= 70 ? 2 : 1);

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-[6px] border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-[13px] font-semibold text-[#384959] cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{backLabel}</span>
        </button>
      </div>

      {/* Stormy Morning Victory Card */}
      <section
        className="rounded-[12px] border-2 border-[#384959] text-white p-6 sm:p-8 flex flex-col items-center text-center gap-5 animate-stamp-drop"
        style={{
          background:
            'radial-gradient(circle at 50% 20%, #6a89a7 0%, #485e73 55%, #384959 100%)',
        }}
      >
        <div className="flex items-center gap-2">
          {[0, 1, 2].map((i) => (
            <Star
              key={i}
              className={`w-10 h-10 ${i === 1 ? '-translate-y-2 w-12 h-12' : ''} ${
                i < stars
                  ? 'fill-[#88bdf2] text-white'
                  : 'fill-[#2c3a47] text-[#6a89a7]'
              }`}
            />
          ))}
        </div>

        <div className="flex flex-col gap-1.5 max-w-xl">
          <span className="font-mono text-[12px] font-bold text-[#bdddfc] tracking-[0.06em]">
            LEVEL CLEARED · {topic?.pageRef || 'INTERNAL CHECK'}
          </span>
          <h1 className="font-headline text-[28px] sm:text-[34px] leading-[38px] font-bold text-white">
            {topic?.questTitle || attempt.topicTitle}
          </h1>
          <p className="text-[14px] leading-[22px] text-[#edf6ff]">
            {attempt.questSummary ||
              `Completed ${attempt.topicTitle} on ${formatShortDate(attempt.completedAt)}.`}
          </p>
        </div>

        <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="rounded-[8px] bg-[#2a3845]/85 border border-[#88bdf2]/55 p-3">
            <div className="text-[11px] text-[#bdddfc]">Score</div>
            <div className="font-mono text-[22px] font-bold text-[#88bdf2] tabular-nums">
              {attempt.score}
            </div>
          </div>
          <div className="rounded-[8px] bg-[#2a3845]/85 border border-[#88bdf2]/55 p-3">
            <div className="text-[11px] text-[#bdddfc]">Precision</div>
            <div className="font-mono text-[22px] font-bold text-white tabular-nums">
              {attempt.accuracy}%
            </div>
          </div>
          <div className="rounded-[8px] bg-[#2a3845]/85 border border-[#88bdf2]/55 p-3">
            <div className="text-[11px] text-[#bdddfc]">Time</div>
            <div className="font-mono text-[22px] font-bold text-white tabular-nums">
              {formatDuration(attempt.durationSeconds)}
            </div>
          </div>
          <div className="rounded-[8px] bg-[#2a3845]/85 border border-[#88bdf2]/55 p-3">
            <div className="text-[11px] text-[#bdddfc]">Class Rank</div>
            <div className="font-mono text-[22px] font-bold text-[#bdddfc] tabular-nums">
              {rankAfter ? `#${rankAfter}` : '—'}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2 w-full">
          {onRetake && (
            <button
              type="button"
              onClick={onRetake}
              className="min-h-[46px] px-5 rounded-[8px] border border-[#bdddfc] bg-[#2a3845]/80 hover:bg-[#384959] text-white text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Replay Level</span>
            </button>
          )}
          {onViewLeaderboard && (
            <button
              type="button"
              onClick={onViewLeaderboard}
              className="min-h-[46px] px-5 rounded-[8px] border border-[#bdddfc] bg-[#2a3845]/80 hover:bg-[#384959] text-white text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Trophy className="w-4 h-4" />
              <span>Leaderboard</span>
            </button>
          )}
          {onNextLevel ? (
            <button
              type="button"
              onClick={onNextLevel}
              className="play-btn-sheen min-h-[46px] px-6 rounded-[8px] border-2 border-white text-white font-headline text-[15px] font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span>Next Level</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onBack}
              className="play-btn-sheen min-h-[46px] px-6 rounded-[8px] border-2 border-white text-white font-headline text-[15px] font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span>Return to Map</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
