import { ArrowLeft, BookOpen, HelpCircle, Volume2, VolumeX, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CharacterOption } from '../data/characters';
import { isSoundMuted, setSoundMuted, soundFx } from '../lib/sound';
import { formatDuration } from '../lib/storage';
import type { CheckAttempt, StudyTopic } from '../types';
import { type QuestResultPayload, WalkableOfficeGame } from './WalkableOfficeGame';

interface QuestStageViewProps {
  topic: StudyTopic;
  levelNumber: number;
  studentName: string;
  character: CharacterOption;
  isPreview?: boolean;
  onComplete: (attempt: CheckAttempt) => void;
  onExit: () => void;
}

export function QuestStageView({
  topic,
  levelNumber,
  studentName,
  character,
  isPreview = false,
  onComplete,
  onExit,
}: QuestStageViewProps) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showNotes, setShowNotes] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [muted, setMuted] = useState(isSoundMuted());

  const taskSteps = topic.mission.stations
    .filter((s) => s.kind === 'task')
    .sort((a, b) => (a.stepOrder ?? 0) - (b.stepOrder ?? 0));
  const sampleQuestion = topic.questions[0];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  function handleToggleMute() {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    if (!next) soundFx.tap();
  }

  function handleGameComplete(result: QuestResultPayload) {
    const attempt: CheckAttempt = {
      id: `quest-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      studentName,
      topicId: topic.id,
      topicTitle: topic.title,
      subject: topic.subject,
      score: result.score,
      maxScore: result.maxScore,
      correctCount: result.correctCount,
      totalQuestions: result.totalTasks,
      accuracy: result.accuracy,
      stars: result.stars,
      bestStreak: result.bestStreak,
      durationSeconds: Math.max(1, elapsedSeconds),
      completedAt: new Date().toISOString(),
      answers: [],
      questSummary: result.summary,
    };
    onComplete(attempt);
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Compact Quest Stage Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundFx.tap();
              onExit();
            }}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-[6px] border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-[13px] font-semibold text-[#384959] cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isPreview ? 'Exit Preview' : 'Quest Map'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFx.tap();
              setShowNotes(true);
            }}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-[6px] border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-[13px] font-semibold text-[#384959] cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 text-[#6a89a7]" />
            <span>PDF Notes ({topic.pageRef})</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          {isPreview && (
            <span className="text-[12px] font-semibold text-[#6a89a7]">
              Teacher Preview
            </span>
          )}
          <span className="font-mono text-[13px] font-bold text-[#384959] tabular-nums">
            {formatDuration(elapsedSeconds)}
          </span>
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
            className="w-10 h-10 rounded-[6px] border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-[#384959] flex items-center justify-center cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Level Heading & Topic/How-to-Solve Guide Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="font-mono text-[12px] font-bold text-[#6a89a7]">
            Level {levelNumber} · {topic.unitLabel} · {topic.pageRef} · Topic: {topic.title}
          </span>
          <h1 className="font-headline text-[24px] sm:text-[28px] leading-[32px] font-bold text-[#384959]">
            {topic.questTitle}
          </h1>
          <p className="text-[14px] text-light-on-surface-variant">
            {topic.mission.objectiveBanner}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            soundFx.tap();
            setShowGuide((prev) => !prev);
          }}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto min-h-[38px] px-3.5 rounded-[8px] border border-[#6a89a7] bg-[#eaf3fc] hover:bg-[#d8e9fa] text-[12px] font-bold text-[#23303c] cursor-pointer whitespace-nowrap shrink-0"
        >
          <HelpCircle className="w-4 h-4 text-[#2f6d78]" />
          <span>{showGuide ? 'Hide How to Solve' : 'Topic & How to Solve'}</span>
        </button>
      </div>

      {showGuide && (
        <div className="rounded-[10px] border border-[#88bdf2] bg-[#f4f9ff] p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-[13px]">
          <div className="flex flex-col gap-1.5">
            <div className="font-mono text-[11px] font-bold uppercase tracking-[0.04em] text-[#2f6d78]">
              Topic Concept ({topic.title})
            </div>
            <p className="text-[#384959] leading-[19px]">
              {topic.passage[0] ?? topic.questGoal}
            </p>
            <p className="text-[#23303c] font-medium leading-[19px]">
              Walk along the paths using the joystick and visit the {taskSteps.length} valid Internal Check checkpoints in the right sequence while avoiding control breaches.
            </p>
          </div>
          {sampleQuestion && (
            <div className="flex flex-col gap-1.5 border-t md:border-t-0 md:border-l border-[#bdddfc] pt-3 md:pt-0 md:pl-4">
              <div className="font-mono text-[11px] font-bold uppercase tracking-[0.04em] text-[#6a89a7]">
                Syllabus Question Preview ({topic.pageRef})
              </div>
              <p className="font-semibold text-[#23303c] leading-[19px]">
                {sampleQuestion.prompt}
              </p>
              <p className="text-[#384959] leading-[19px]">
                <span className="font-bold text-[#2f6d78]">Key Rule: </span>
                {sampleQuestion.explanation}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Walkable 2D Character Adventure Game */}
      <WalkableOfficeGame
        topic={topic}
        levelNumber={levelNumber}
        studentName={studentName}
        character={character}
        onComplete={handleGameComplete}
      />

      {/* PDF Reference Modal */}
      {showNotes && (
        <div
          className="fixed inset-0 z-50 bg-[#23303c]/55 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${topic.title} PDF reference`}
        >
          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
              <div>
                <span className="text-[12px] font-semibold text-[#6a89a7]">
                  Uploaded Syllabus Reference · {topic.pageRef}
                </span>
                <h2 className="font-headline text-[20px] font-bold text-[#384959]">
                  {topic.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowNotes(false)}
                aria-label="Close PDF notes"
                className="min-w-[40px] min-h-[40px] rounded-[4px] flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Easy-to-Understand Summary Box */}
            <div className="rounded-[8px] border border-[#88bdf2] bg-[#eef6ff] p-4 flex flex-col gap-1.5">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.04em] text-[#2f6d78]">
                Easy Summary (Simple Explanation)
              </span>
              <p className="text-[14px] font-semibold leading-[21px] text-[#23303c]">
                {topic.questGoal}
              </p>
              <p className="text-[13px] leading-[20px] text-[#384959]">
                {topic.mission.summaryText}
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {topic.passage.map((paragraph, idx) => (
                <div key={idx} className="flex gap-3 items-start">
                  <span className="font-mono text-[12px] font-bold text-[#6a89a7] pt-1 shrink-0">
                    {idx + 1}.
                  </span>
                  <p className="text-[14px] leading-[23px] text-light-on-surface">
                    {paragraph}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setShowNotes(false)}
                className="min-h-[42px] px-5 rounded-[6px] bg-[#384959] text-white text-[13px] font-semibold hover:bg-[#6a89a7] cursor-pointer"
              >
                Return to Floor
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
