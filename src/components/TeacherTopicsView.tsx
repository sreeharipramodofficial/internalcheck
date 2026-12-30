import { Eye, Pencil, Plus, Trash2, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { computeTopicClassStats } from '../lib/storage';
import type { CheckAttempt, SkillFocus, StudyQuestion, StudyTopic } from '../types';

interface TeacherTopicsViewProps {
  topics: StudyTopic[];
  attempts: CheckAttempt[];
  onSaveTopic: (topic: StudyTopic) => void;
  onDeleteTopic: (topicId: string) => void;
  onTogglePublish: (topicId: string) => void;
  onPreviewTopic: (topic: StudyTopic) => void;
}

const SKILLS: SkillFocus[] = [
  'Segregation of Duties',
  'Authorization',
  'Verification',
  'Documentation',
  'Fraud Prevention',
];

function createEmptyQuestion(index: number): StudyQuestion {
  return {
    id: `q-${Date.now()}-${index}`,
    prompt: '',
    skill: 'Segregation of Duties',
    options: ['', '', '', ''],
    correctIndex: 0,
    paragraphRef: 1,
    explanation: '',
  };
}

export function TeacherTopicsView({
  topics,
  attempts,
  onSaveTopic,
  onDeleteTopic,
  onTogglePublish,
  onPreviewTopic,
}: TeacherTopicsViewProps) {
  const [editingTopic, setEditingTopic] = useState<StudyTopic | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Editor form state
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Biology');
  const [unitLabel, setUnitLabel] = useState('Unit 6 · New Reading');
  const [readMinutes, setReadMinutes] = useState(4);
  const [passageText, setPassageText] = useState('');
  const [questions, setQuestions] = useState<StudyQuestion[]>([]);

  function openCreateEditor() {
    setEditingTopic(null);
    setTitle('');
    setSubject('Science');
    setUnitLabel('Unit 6 · Term 2');
    setReadMinutes(4);
    setPassageText('');
    setQuestions([createEmptyQuestion(1), createEmptyQuestion(2)]);
    setFormError(null);
    setIsEditorOpen(true);
  }

  function openEditEditor(topic: StudyTopic) {
    setEditingTopic(topic);
    setTitle(topic.title);
    setSubject(topic.subject);
    setUnitLabel(topic.unitLabel);
    setReadMinutes(topic.readMinutes);
    setPassageText(topic.passage.join('\n\n'));
    setQuestions(topic.questions.map((q) => ({ ...q, options: [...q.options] as [string, string, string, string] })));
    setFormError(null);
    setIsEditorOpen(true);
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    const paragraphs = passageText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (!title.trim()) {
      setFormError('Please enter a topic title.');
      return;
    }
    if (paragraphs.length === 0) {
      setFormError('Please enter at least one reading paragraph.');
      return;
    }
    if (questions.length === 0) {
      setFormError('Add at least one study check question.');
      return;
    }
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.prompt.trim() || q.options.some((o) => !o.trim())) {
        setFormError(`Complete the prompt and all four options for Question ${i + 1}.`);
        return;
      }
    }

    const synthesizedStations = paragraphs.slice(0, 4).map((p, idx) => ({
      id: `custom-st-${Date.now()}-${idx}`,
      label: `Desk ${idx + 1}`,
      shortRole: p.slice(0, 26).trim() + (p.length > 26 ? '…' : ''),
      x: [24, 52, 78, 52][idx] ?? 50,
      y: [28, 24, 56, 76][idx] ?? 50,
      kind: 'task' as const,
      stepOrder: idx,
      givesItem: `Step ${idx + 1} Verified`,
      stampText: `STEP ${idx + 1}`,
      icon: (['desk', 'shield', 'ledger', 'audit'][idx] ?? 'desk') as
        | 'desk'
        | 'shield'
        | 'ledger'
        | 'audit',
      message: p.slice(0, 140),
    }));

    const saved: StudyTopic = {
      id: editingTopic ? editingTopic.id : `topic-${Date.now()}`,
      title: title.trim(),
      subject: subject.trim() || 'Internal Check',
      unitLabel: unitLabel.trim() || 'Custom Unit',
      pageRef: editingTopic?.pageRef ?? 'Custom',
      readMinutes: Math.max(1, Number(readMinutes) || 4),
      sourceNote: editingTopic?.sourceNote ?? 'Teacher-authored Internal Check quest',
      published: editingTopic ? editingTopic.published : true,
      questTitle: editingTopic?.questTitle ?? title.trim(),
      questGoal:
        editingTopic?.questGoal ??
        'Walk your auditor character to each desk in exact order to complete this control procedure.',
      mission: editingTopic?.mission ?? {
        floorTheme: 'office',
        startX: 16,
        startY: 56,
        startingItem: 'Control Dossier',
        objectiveBanner: `Visit all ${synthesizedStations.length} stations in sequence.`,
        stations: synthesizedStations,
        summaryText: `You completed every control station for ${title.trim()}.`,
      },
      passage: paragraphs,
      vocabulary: editingTopic?.vocabulary ?? [],
      questions: questions.map((q) => ({
        ...q,
        prompt: q.prompt.trim(),
        explanation:
          q.explanation.trim() || `Supported by Paragraph ${q.paragraphRef}.`,
        paragraphRef: Math.min(Math.max(1, q.paragraphRef), paragraphs.length),
      })),
    };

    onSaveTopic(saved);
    setIsEditorOpen(false);
    setFormError(null);
  }

  function updateQuestion(idx: number, updater: (q: StudyQuestion) => StudyQuestion) {
    setQuestions((prev) => prev.map((q, i) => (i === idx ? updater(q) : q)));
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-light-on-surface-variant">
            Term 2 · Curriculum Builder
          </span>
          <h1 className="font-headline text-[28px] leading-[34px] sm:text-[32px] sm:leading-[38px] font-bold text-light-on-surface tracking-[-0.5px]">
            Manage Topics
          </h1>
        </div>

        <button
          type="button"
          onClick={openCreateEditor}
          className="self-start sm:self-auto inline-flex items-center gap-2 min-h-[44px] px-5 rounded-[8px] bg-light-primary text-light-on-primary border border-light-primary hover:bg-light-primary-container text-[13px] font-semibold cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>New Study Check</span>
        </button>
      </div>

      {/* Topic List */}
      <div className="flex flex-col gap-3">
        {topics.map((topic) => {
          const stats = computeTopicClassStats(topic, attempts);
          return (
            <article
              key={topic.id}
              className="rounded-[6px] border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="flex flex-col gap-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[12px] text-light-on-surface-variant">
                  <span>{topic.subject}</span>
                  <span aria-hidden="true">·</span>
                  <span>{topic.questions.length} questions</span>
                  <span aria-hidden="true">·</span>
                  <span>{topic.readMinutes} min read</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      topic.published
                        ? 'font-semibold text-light-secondary'
                        : 'font-semibold text-light-tertiary'
                    }
                  >
                    {topic.published ? 'Published' : 'Draft'}
                  </span>
                </div>
                <h2 className="font-headline text-[18px] font-semibold text-light-on-surface truncate">
                  {topic.title}
                </h2>
                <p className="text-[12px] text-light-on-surface-variant tabular-nums">
                  {stats.attemptsCount > 0
                    ? `${stats.attemptsCount} student ${
                        stats.attemptsCount === 1 ? 'attempt' : 'attempts'
                      } · ${stats.avgAccuracy}% avg accuracy`
                    : 'No student attempts yet'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onTogglePublish(topic.id)}
                  className="min-h-[38px] px-3 rounded-[6px] border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-[12px] font-semibold text-light-on-surface cursor-pointer whitespace-nowrap"
                >
                  {topic.published ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => onPreviewTopic(topic)}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-[6px] border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-[12px] font-semibold text-light-on-surface cursor-pointer whitespace-nowrap"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </button>
                <button
                  type="button"
                  onClick={() => openEditEditor(topic)}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-[6px] border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-[12px] font-semibold text-light-on-surface cursor-pointer whitespace-nowrap"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>

                {confirmDeleteId === topic.id ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteTopic(topic.id);
                        setConfirmDeleteId(null);
                      }}
                      className="min-h-[38px] px-3 rounded-[6px] bg-light-error text-light-on-error text-[12px] font-semibold cursor-pointer whitespace-nowrap"
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="min-h-[38px] px-2.5 rounded-[6px] border border-light-outline-variant text-[12px] font-semibold text-light-on-surface cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    aria-label={`Delete ${topic.title}`}
                    onClick={() => setConfirmDeleteId(topic.id)}
                    className="min-h-[38px] min-w-[38px] rounded-[6px] border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-error-container hover:border-light-error hover:text-light-on-error-container text-light-on-surface-variant flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Topic Builder Modal */}
      {isEditorOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingTopic ? 'Edit study check' : 'Create study check'}
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-5"
          >
            <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
              <div>
                <h2 className="font-headline text-[22px] font-bold text-light-on-surface">
                  {editingTopic ? 'Edit Study Check' : 'New Study Check'}
                </h2>
                <p className="text-[12px] text-light-on-surface-variant">
                  Separate paragraphs with a blank line so they auto-number as P1, P2, P3.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                aria-label="Close editor"
                className="min-w-[40px] min-h-[40px] rounded-[4px] flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="text-[12px] font-semibold text-light-on-surface">
                  Topic Title
                </span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Osmosis Across Cell Membranes"
                  className="min-h-[42px] px-3 rounded-[4px] border border-light-outline-variant text-[14px] focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-light-on-surface">
                  Subject
                </span>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="min-h-[42px] px-3 rounded-[4px] border border-light-outline-variant text-[14px] focus:border-light-primary focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-light-on-surface">
                    Unit
                  </span>
                  <input
                    type="text"
                    value={unitLabel}
                    onChange={(e) => setUnitLabel(e.target.value)}
                    className="min-h-[42px] px-3 rounded-[4px] border border-light-outline-variant text-[14px] focus:border-light-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-light-on-surface">
                    Read Min
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={readMinutes}
                    onChange={(e) => setReadMinutes(Number(e.target.value))}
                    className="min-h-[42px] px-3 rounded-[4px] border border-light-outline-variant text-[14px] font-mono tabular-nums focus:border-light-primary focus:outline-none"
                  />
                </label>
              </div>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-semibold text-light-on-surface">
                Reading Passage
              </span>
              <textarea
                rows={5}
                value={passageText}
                onChange={(e) => setPassageText(e.target.value)}
                placeholder="Write Paragraph 1 here...&#10;&#10;Write Paragraph 2 here..."
                className="p-3 rounded-[4px] border border-light-outline-variant text-[14px] leading-[22px] focus:border-light-primary focus:outline-none"
              />
            </label>

            {/* Questions Editor */}
            <div className="flex flex-col gap-4 border-t border-light-outline-variant pt-4">
              <div className="flex items-center justify-between">
                <h3 className="font-headline text-[17px] font-semibold text-light-on-surface">
                  Questions ({questions.length})
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    setQuestions((prev) => [...prev, createEmptyQuestion(prev.length + 1)])
                  }
                  className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-[6px] border border-light-outline-variant hover:bg-light-surface-container-low text-[12px] font-semibold text-light-on-surface cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Question</span>
                </button>
              </div>

              {questions.map((q, qIdx) => (
                <div
                  key={q.id}
                  className="rounded-[6px] border border-light-outline-variant bg-light-surface-container-low/50 p-4 flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[12px] font-bold text-light-on-surface">
                      Question {qIdx + 1}
                    </span>
                    <div className="flex items-center gap-2">
                      <select
                        value={q.skill}
                        onChange={(e) =>
                          updateQuestion(qIdx, (curr) => ({
                            ...curr,
                            skill: e.target.value as SkillFocus,
                          }))
                        }
                        className="min-h-[32px] px-2 rounded-[4px] border border-light-outline-variant bg-light-surface-container-lowest text-[12px]"
                      >
                        {SKILLS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <label className="flex items-center gap-1 text-[12px] text-light-on-surface-variant">
                        <span>P#</span>
                        <input
                          type="number"
                          min={1}
                          max={10}
                          value={q.paragraphRef}
                          onChange={(e) =>
                            updateQuestion(qIdx, (curr) => ({
                              ...curr,
                              paragraphRef: Math.max(1, Number(e.target.value) || 1),
                            }))
                          }
                          className="w-12 min-h-[32px] px-2 rounded-[4px] border border-light-outline-variant bg-light-surface-container-lowest font-mono text-[12px]"
                        />
                      </label>
                      {questions.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setQuestions((prev) => prev.filter((_, i) => i !== qIdx))
                          }
                          aria-label={`Remove question ${qIdx + 1}`}
                          className="min-w-[32px] min-h-[32px] rounded-[4px] flex items-center justify-center text-light-on-surface-variant hover:text-light-error cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <input
                    type="text"
                    value={q.prompt}
                    onChange={(e) =>
                      updateQuestion(qIdx, (curr) => ({ ...curr, prompt: e.target.value }))
                    }
                    placeholder="Enter question prompt"
                    className="min-h-[40px] px-3 rounded-[4px] border border-light-outline-variant bg-light-surface-container-lowest text-[13px] focus:border-light-primary focus:outline-none"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => (
                      <div key={oIdx} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${q.id}`}
                          checked={q.correctIndex === oIdx}
                          onChange={() =>
                            updateQuestion(qIdx, (curr) => ({
                              ...curr,
                              correctIndex: oIdx,
                            }))
                          }
                          aria-label={`Mark option ${oIdx + 1} correct`}
                          className="w-4 h-4 accent-light-primary shrink-0 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) =>
                            updateQuestion(qIdx, (curr) => {
                              const nextOpts = [...curr.options] as [
                                string,
                                string,
                                string,
                                string,
                              ];
                              nextOpts[oIdx] = e.target.value;
                              return { ...curr, options: nextOpts };
                            })
                          }
                          placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                          className="flex-1 min-h-[38px] px-2.5 rounded-[4px] border border-light-outline-variant bg-light-surface-container-lowest text-[13px] focus:border-light-primary focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>

                  <input
                    type="text"
                    value={q.explanation}
                    onChange={(e) =>
                      updateQuestion(qIdx, (curr) => ({
                        ...curr,
                        explanation: e.target.value,
                      }))
                    }
                    placeholder="Short explanation shown after answering (optional)"
                    className="min-h-[38px] px-3 rounded-[4px] border border-light-outline-variant bg-light-surface-container-lowest text-[12px] focus:border-light-primary focus:outline-none"
                  />
                </div>
              ))}
            </div>

            {formError && (
              <p
                role="alert"
                className="text-[12px] font-semibold text-light-on-error-container bg-light-error-container px-3 py-2 rounded-[4px]"
              >
                {formError}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 border-t border-light-outline-variant pt-4">
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="min-h-[44px] px-5 rounded-[6px] border border-light-outline-variant bg-light-surface-container-lowest text-[13px] font-semibold text-light-on-surface cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[44px] px-6 rounded-[6px] bg-light-primary text-light-on-primary text-[13px] font-semibold hover:bg-light-primary-container cursor-pointer"
              >
                Save Study Check
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
