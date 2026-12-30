import {
  BarChart3,
  BookOpen,
  Check,
  Lock,
  MapPin,
  Play,
  ScrollText,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { CharacterOption } from '../data/characters';
import { getMapForTopic } from '../data/maps';
import { getRenderedWorldMapUrl } from '../data/worldMapRenderer';
import { getWorldMapDefinition } from '../data/worldMaps';
import { isSoundMuted, setSoundMuted, soundFx } from '../lib/sound';
import { computeLeaderboard, getBestAttemptForTopic } from '../lib/storage';
import type { CheckAttempt, StudyTopic } from '../types';

interface QuestMapViewProps {
  studentName: string;
  selectedCharacter: CharacterOption;
  topics: StudyTopic[];
  attempts: CheckAttempt[];
  roster: string[];
  onPlayTopic: (topic: StudyTopic) => void;
  onViewLeaderboard: () => void;
  onOpenCharacters: () => void;
}

interface NodeCoord {
  x: number;
  y: number;
}

function getStarsForAttempt(attempt: CheckAttempt | null): number {
  if (!attempt) return 0;
  if (attempt.stars) return attempt.stars;
  if (attempt.accuracy >= 90) return 3;
  if (attempt.accuracy >= 70) return 2;
  return 1;
}

export function QuestMapView({
  studentName,
  selectedCharacter,
  topics,
  attempts,
  roster,
  onPlayTopic,
  onViewLeaderboard,
  onOpenCharacters,
}: QuestMapViewProps) {
  const [muted, setMuted] = useState(isSoundMuted());
  const [showNotesModal, setShowNotesModal] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const publishedTopics = useMemo(
    () => topics.filter((t) => t.published),
    [topics]
  );

  const levelStates = useMemo(() => {
    let firstIncompleteFound = false;
    return publishedTopics.map((topic, index) => {
      const best = getBestAttemptForTopic(attempts, studentName, topic.id);
      const completed = Boolean(best);
      const stars = getStarsForAttempt(best);
      let unlocked = true;
      let isCurrent = false;

      if (!completed) {
        if (!firstIncompleteFound) {
          unlocked = true;
          isCurrent = true;
          firstIncompleteFound = true;
        } else {
          unlocked = false;
        }
      }

      const mapInfo = getMapForTopic(topic.id, index + 1);
      return {
        index,
        levelNumber: index + 1,
        topic,
        mapInfo,
        best,
        completed,
        stars,
        unlocked,
        isCurrent,
      };
    });
  }, [publishedTopics, attempts, studentName]);

  const defaultSelectedIndex = useMemo(() => {
    const curr = levelStates.find((l) => l.isCurrent);
    if (curr) return curr.index;
    return Math.max(0, levelStates.length - 1);
  }, [levelStates]);

  const [selectedIndex, setSelectedIndex] = useState<number>(defaultSelectedIndex);
  const safeSelected =
    levelStates[selectedIndex] ?? levelStates[defaultSelectedIndex] ?? levelStates[0];

  const selectedMapPreviewUrl = useMemo(() => {
    if (!safeSelected) return '';
    const def = getWorldMapDefinition(safeSelected.mapInfo.id);
    return getRenderedWorldMapUrl(def);
  }, [safeSelected]);

  const leaderboard = useMemo(
    () => computeLeaderboard(attempts, roster, 'all'),
    [attempts, roster]
  );
  const myRank =
    leaderboard.find((e) => e.studentName.toLowerCase() === studentName.toLowerCase())
      ?.rank ?? null;
  const totalStars = levelStates.reduce((sum, l) => sum + l.stars, 0);
  const maxStars = levelStates.length * 3;
  const completedCount = levelStates.filter((l) => l.completed).length;

  // Serpentine two-row / winding S-curve layout inspired by floating-island RPG quest maps
  const svgWidth = 960;
  const rowCount = Math.max(2, Math.ceil(levelStates.length / 6));
  const rowSpacing = 175;
  const svgHeight = Math.max(430, 110 + rowCount * rowSpacing);

  const nodeCoords: NodeCoord[] = useMemo(() => {
    const perRow = 6;
    return levelStates.map((_, idx) => {
      const row = Math.floor(idx / perRow);
      const colInRow = idx % perRow;
      // Snake left-to-right on even rows, right-to-left on odd rows
      const visualCol = row % 2 === 0 ? colInRow : perRow - 1 - colInRow;
      const x = 95 + visualCol * 154;
      const waveOffset = Math.sin((colInRow / (perRow - 1)) * Math.PI) * -28;
      const y = 128 + row * rowSpacing + waveOffset;
      return { x, y };
    });
  }, [levelStates]);

  // Build smooth SVG path through all nodes
  const pathSegments = useMemo(() => {
    const segs: { d: string; lit: boolean; key: string }[] = [];
    for (let i = 0; i < nodeCoords.length - 1; i++) {
      const a = nodeCoords[i];
      const b = nodeCoords[i + 1];
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const sameRow = Math.abs(a.y - b.y) < 85;
      const d = sameRow
        ? `M ${a.x} ${a.y} Q ${mx} ${my - 14} ${b.x} ${b.y}`
        : `M ${a.x} ${a.y} C ${a.x + 85} ${a.y + 30}, ${b.x + 85} ${b.y - 30}, ${b.x} ${b.y}`;
      segs.push({
        d,
        lit: Boolean(levelStates[i]?.completed),
        key: `seg-${i}`,
      });
    }
    return segs;
  }, [nodeCoords, levelStates]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const targetY = nodeCoords[defaultSelectedIndex]?.y ?? 150;
    const ratio = targetY / svgHeight;
    container.scrollTo({
      top: Math.max(0, container.scrollHeight * ratio - container.clientHeight * 0.45),
      behavior: 'auto',
    });
  }, [defaultSelectedIndex, nodeCoords, svgHeight]);

  function handleNodeClick(idx: number) {
    soundFx.tap();
    setSelectedIndex(idx);
  }

  function handlePlay() {
    if (!safeSelected || !safeSelected.unlocked) {
      soundFx.error();
      return;
    }
    soundFx.chime();
    onPlayTopic(safeSelected.topic);
  }

  function handleToggleSound() {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    if (!next) soundFx.tap();
  }

  if (!safeSelected) {
    return (
      <div className="rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest p-8 text-center">
        <p className="text-[14px] text-light-on-surface-variant">
          No syllabus levels are published yet. Ask your teacher to publish a level.
        </p>
      </div>
    );
  }

  const sampleQuestion = safeSelected.topic.questions[0];

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Starry Sky Floating Islands Interactive Quest Map */}
      <section
        className="relative rounded-[14px] overflow-hidden border-[3px] border-[#253668] shadow-[0_18px_38px_rgba(16,24,56,0.42)] flex flex-col"
        style={{
          background:
            'radial-gradient(circle at 50% 15%, #37559e 0%, #24366b 48%, #151f45 100%)',
        }}
      >
        {/* Top RPG Header Bar */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 pt-3.5 pb-2">
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[10px] bg-[#141d3f]/90 border-2 border-[#6a8ce0] text-white shadow-md">
              <ScrollText className="w-4 h-4 text-[#ffd152]" />
              <span className="font-headline text-[15px] font-bold tracking-[0.03em]">
                Quest Map
              </span>
            </div>

            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-[10px] bg-[#141d3f]/85 border border-[#6a8ce0]/60 text-white text-[12px] font-mono">
              <span className="inline-flex items-center gap-1 font-bold text-[#ffd152] tabular-nums">
                <Star className="w-3.5 h-3.5 fill-[#ffd152] text-[#ffd152]" />
                {totalStars}/{maxStars}
              </span>
              <span className="text-white/25">|</span>
              <span className="text-[#bdddfc] tabular-nums">
                {completedCount}/{levelStates.length} Solved
              </span>
              {myRank && (
                <>
                  <span className="text-white/25 hidden sm:inline">|</span>
                  <span className="text-[#8ce0ff] hidden sm:inline">Rank #{myRank}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenCharacters}
              title="Switch your chosen character"
              className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-[10px] bg-[#141d3f]/90 border border-[#6a8ce0]/70 hover:border-[#ffd152] text-white text-[12px] font-semibold cursor-pointer transition-colors"
            >
              <img
                src={selectedCharacter.src}
                alt={studentName}
                className="w-6 h-6 object-contain"
                style={{ imageRendering: 'pixelated' }}
              />
              <span className="hidden sm:inline max-w-[90px] truncate">{studentName}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
              className="w-9 h-9 rounded-[10px] bg-[#141d3f]/90 border border-[#6a8ce0]/70 hover:bg-[#223266] text-white flex items-center justify-center cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onViewLeaderboard}
              aria-label="Open class leaderboard"
              title="Class Leaderboard"
              className="w-9 h-9 rounded-[10px] bg-[#141d3f]/90 border border-[#6a8ce0]/70 hover:bg-[#223266] text-white flex items-center justify-center cursor-pointer"
            >
              <BarChart3 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Starry Sky & Floating Islands Map */}
        <div
          ref={scrollContainerRef}
          className="relative z-10 w-full h-[460px] sm:h-[540px] lg:h-[600px] overflow-auto flex justify-center px-3"
        >
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-[820px] sm:w-full max-w-[1180px] h-auto select-none shrink-0"
            role="img"
            aria-label="Interactive syllabus quest map"
          >
            <defs>
              <filter id="glowCyan" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="glowGold" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Twinkling Stars */}
            {[
              [80, 42, 2.5], [190, 26, 1.8], [310, 58, 2.2], [470, 28, 3],
              [620, 46, 2], [790, 32, 2.6], [900, 62, 1.8], [140, 220, 2],
              [420, 240, 2.5], [710, 210, 2], [850, 260, 2.8], [260, 390, 2.2],
              [560, 380, 1.9], [770, 410, 2.4], [110, 550, 2.2], [350, 590, 2.6],
              [640, 560, 2.0], [870, 610, 2.4], [200, 730, 2.5], [510, 750, 2.1],
              [790, 720, 2.6],
            ].map(([sx, sy, sr], idx) => (
              <circle
                key={idx}
                cx={sx}
                cy={sy}
                r={sr}
                fill="#ffffff"
                opacity={idx % 2 === 0 ? 0.85 : 0.45}
              />
            ))}

            {/* Decorative Floating Pixel Islands in Background */}
            {[
              { x: 520, y: 205, s: 1 },
              { x: 855, y: 78, s: 0.8 },
              { x: 420, y: 375, s: 0.9 },
              { x: 760, y: 405, s: 0.75 },
            ].map((isl, idx) => (
              <g
                key={idx}
                transform={`translate(${isl.x}, ${isl.y}) scale(${isl.s})`}
                opacity="0.72"
              >
                <polygon points="-44,0 44,0 24,34 -24,34" fill="#3a335c" />
                <polygon points="-48,-4 48,-4 44,4 -44,4" fill="#3a8a56" />
                <rect x="-12" y="-22" width="6" height="18" fill="#5c3c24" />
                <circle cx="-9" cy="-28" r="14" fill="#2c7542" />
                <circle cx="14" cy="-20" r="10" fill="#3a9455" />
              </g>
            ))}

            {/* Soft Night Clouds */}
            <g fill="#4560ad" opacity="0.32">
              <ellipse cx="140" cy="410" rx="130" ry="26" />
              <ellipse cx="480" cy="425" rx="170" ry="30" />
              <ellipse cx="830" cy="405" rx="140" ry="28" />
            </g>

            {/* Glowing Winding Path Segments */}
            {pathSegments.map((seg) => (
              <g key={seg.key}>
                <path
                  d={seg.d}
                  fill="none"
                  stroke={seg.lit ? '#ffd152' : '#4ea8f5'}
                  strokeWidth="12"
                  strokeOpacity="0.28"
                  strokeLinecap="round"
                  filter="url(#glowCyan)"
                />
                <path
                  d={seg.d}
                  fill="none"
                  stroke={seg.lit ? '#ffe27a' : '#8ce0ff'}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
              </g>
            ))}

            {/* Numbered Stone Pedestal Level Nodes */}
            {levelStates.map((lvl, idx) => {
              const coord = nodeCoords[idx];
              const isSelected = safeSelected.index === idx;
              const isCurrent = lvl.isCurrent;
              const isCompleted = lvl.completed;
              const isLocked = !lvl.unlocked;

              return (
                <g
                  key={lvl.topic.id}
                  transform={`translate(${coord.x}, ${coord.y})`}
                  onClick={() => handleNodeClick(idx)}
                  className="cursor-pointer"
                >
                  {/* Selection Halo */}
                  {isSelected && (
                    <ellipse
                      cx="0"
                      cy="4"
                      rx="48"
                      ry="27"
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="2.8"
                      strokeDasharray="6 4"
                    />
                  )}

                  {/* Glow under current active node */}
                  {isCurrent && (
                    <ellipse
                      cx="0"
                      cy="4"
                      rx="46"
                      ry="25"
                      fill="#ffd152"
                      opacity="0.35"
                      filter="url(#glowGold)"
                    />
                  )}

                  {/* 3D Stone Pedestal Base */}
                  <ellipse cx="0" cy="14" rx="38" ry="18" fill="#1b2345" />
                  <ellipse
                    cx="0"
                    cy="6"
                    rx="38"
                    ry="18"
                    fill={
                      isCurrent
                        ? '#d98c1e'
                        : isCompleted
                        ? '#4a628f'
                        : '#364366'
                    }
                  />
                  <ellipse
                    cx="0"
                    cy="0"
                    rx="36"
                    ry="17"
                    fill={
                      isCurrent
                        ? '#ffd152'
                        : isCompleted
                        ? '#c8d9f0'
                        : '#637194'
                    }
                    stroke={isCurrent ? '#fff2b2' : isLocked ? '#8694b8' : '#ffffff'}
                    strokeWidth="2.2"
                  />

                  {/* Level Number */}
                  <text
                    x="0"
                    y="6"
                    textAnchor="middle"
                    fill={isCurrent ? '#472600' : isCompleted ? '#1b2847' : '#e6ecff'}
                    fontSize="19"
                    fontWeight="800"
                    fontFamily="Space Mono, monospace"
                  >
                    {lvl.levelNumber}
                  </text>

                  {/* Active Red/Gold Location Pin on Current Level */}
                  {isCurrent && (
                    <g transform="translate(0, -32) scale(1.2)" className="animate-bounce">
                      <path
                        d="M 0 14 C -8 4 -12 -3 -12 -9 A 12 12 0 1 1 12 -9 C 12 -3 8 4 0 14 Z"
                        fill="#e83f3f"
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                      <circle cx="0" cy="-9" r="4.5" fill="#ffffff" />
                    </g>
                  )}

                  {/* Padlock Badge for Locked Levels */}
                  {isLocked && (
                    <g transform="translate(0, -24) scale(1.15)">
                      <rect
                        x="-9"
                        y="-4"
                        width="18"
                        height="13"
                        rx="3"
                        fill="#a4b0cf"
                        stroke="#1e274a"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M -5 -4 V -9 A 5 5 0 0 1 5 -9 V -4"
                        fill="none"
                        stroke="#cfd8f0"
                        strokeWidth="2.2"
                      />
                    </g>
                  )}

                  {/* Completed Checkmark & Mini Stars */}
                  {isCompleted && (
                    <g transform="translate(0, 26)">
                      {[-11, 0, 11].map((sx, sIdx) => (
                        <circle
                          key={sIdx}
                          cx={sx}
                          cy="0"
                          r="3.2"
                          fill={sIdx < lvl.stars ? '#ffd152' : '#2d3b63'}
                          stroke="#141d3f"
                          strokeWidth="1"
                        />
                      ))}
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Bottom RPG Quest Info & Enter Bar (Inspired by Reference Image 1) */}
        <div className="relative z-20 m-3 mt-1 rounded-[12px] border-2 border-[#4f6eb8] bg-[#121b3d]/95 p-3.5 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-inner">
          {/* Left: Crisp Biome Thumbnail + Quest Title & Topic */}
          <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
            <div className="relative w-24 h-20 sm:w-28 sm:h-22 rounded-[8px] border-2 border-[#6a8ce0] overflow-hidden shrink-0 bg-[#1d2b59]">
              {selectedMapPreviewUrl && (
                <img
                  src={selectedMapPreviewUrl}
                  alt={safeSelected.mapInfo.label}
                  className="w-full h-full object-cover"
                  style={{ imageRendering: 'pixelated' }}
                />
              )}
              <span className="absolute bottom-0 inset-x-0 bg-[#0d142e]/85 text-[#bdddfc] text-[9px] font-mono font-bold px-1.5 py-0.5 text-center truncate">
                {safeSelected.mapInfo.label}
              </span>
            </div>

            <div className="min-w-0 flex-1 flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-headline text-[18px] sm:text-[20px] font-bold text-white leading-tight">
                  Quest {safeSelected.levelNumber}: {safeSelected.topic.title}
                </span>
                {safeSelected.completed && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#2f6d78] text-[#d6fff3] text-[10px] font-mono font-bold">
                    <Check className="w-3 h-3" /> Solved
                  </span>
                )}
              </div>

              <p className="text-[12px] sm:text-[13px] text-[#bdddfc] line-clamp-2">
                {safeSelected.topic.questGoal}
              </p>

              {sampleQuestion && (
                <p className="text-[11px] text-[#8ce0ff] truncate">
                  <span className="font-bold text-[#ffd152]">Syllabus Q:</span>{' '}
                  {sampleQuestion.prompt}
                </p>
              )}
            </div>
          </div>

          {/* Right: Rewards + Notes + Gold Enter Button */}
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between md:justify-end gap-3 shrink-0 border-t md:border-t-0 md:border-l border-[#314780] pt-3 md:pt-0 md:pl-4">
            <div className="flex flex-col gap-1 mr-1">
              <span className="text-[11px] font-mono font-bold text-[#ffd152]">
                Rewards ({safeSelected.topic.pageRef}):
              </span>
              <div className="flex items-center gap-3 text-[12px] font-mono font-bold text-white">
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#ffd152]" />
                  700 pts
                </span>
                <span className="inline-flex items-center gap-1 text-[#c99bff]">
                  <Star className="w-3.5 h-3.5 fill-[#c99bff]" />
                  3★
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowNotesModal(true)}
              className="h-11 px-3.5 rounded-[8px] border border-[#6a8ce0] bg-[#1e2d61] hover:bg-[#2a3f85] text-[#bdddfc] text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" />
              <span>PDF Notes</span>
            </button>

            <button
              type="button"
              disabled={!safeSelected.unlocked}
              onClick={handlePlay}
              className={`h-11 min-w-[132px] px-5 rounded-[8px] border-2 font-headline text-[15px] font-bold tracking-[0.04em] inline-flex items-center justify-center gap-2 transition-transform cursor-pointer whitespace-nowrap ${
                safeSelected.unlocked
                  ? 'bg-gradient-to-b from-[#ffd95e] to-[#e69a1e] border-[#fff0b3] text-[#331d00] shadow-[0_4px_0_#995f00] hover:brightness-105 active:translate-y-0.5'
                  : 'bg-[#253159] border-[#4b5b8c] text-[#8f9ec9] cursor-not-allowed'
              }`}
            >
              {safeSelected.unlocked ? (
                <>
                  <span>Enter</span>
                  <Play className="w-4 h-4 fill-[#331d00]" />
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Clear Lvl {safeSelected.levelNumber - 1}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* PDF Field Notes Modal */}
      {showNotesModal && (
        <div
          className="fixed inset-0 z-50 bg-[#101733]/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${safeSelected.topic.title} syllabus notes`}
        >
          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-[10px] border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
              <div>
                <span className="text-[12px] font-semibold text-[#6a89a7]">
                  Level {safeSelected.levelNumber} Syllabus Notes · {safeSelected.topic.pageRef}
                </span>
                <h2 className="font-headline text-[22px] font-bold text-[#384959]">
                  {safeSelected.topic.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowNotesModal(false)}
                aria-label="Close notes"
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
                {safeSelected.topic.questGoal}
              </p>
              <p className="text-[13px] leading-[20px] text-[#384959]">
                {safeSelected.topic.mission.summaryText}
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {safeSelected.topic.passage.map((p, idx) => (
                <div key={idx} className="flex gap-3 items-start">
                  <span className="font-mono text-[12px] font-bold text-[#6a89a7] pt-1 shrink-0">
                    {idx + 1}.
                  </span>
                  <p className="text-[14px] leading-[23px] text-light-on-surface">{p}</p>
                </div>
              ))}
            </div>

            {safeSelected.topic.vocabulary.length > 0 && (
              <div className="border-t border-light-outline-variant pt-3">
                <h3 className="text-[13px] font-semibold text-[#384959] mb-2">
                  Key Definitions
                </h3>
                <dl className="flex flex-col gap-1.5">
                  {safeSelected.topic.vocabulary.map((v) => (
                    <div key={v.term} className="text-[13px]">
                      <dt className="font-semibold text-[#384959] inline">{v.term}: </dt>
                      <dd className="text-light-on-surface-variant inline">{v.definition}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            <div className="flex justify-end pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => {
                  setShowNotesModal(false);
                  if (safeSelected.unlocked) handlePlay();
                }}
                className="min-h-[44px] px-6 rounded-[8px] bg-[#384959] text-white text-[14px] font-semibold hover:bg-[#6a89a7] cursor-pointer"
              >
                {safeSelected.unlocked ? 'Enter Level' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
