import {
  AlertTriangle,
  BadgeCheck,
  Banknote,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  Factory,
  FileSpreadsheet,
  Lock,
  Mail,
  Package,
  SearchCheck,
  ShieldCheck,
  Stamp,
  Truck,
} from 'lucide-react';
import {
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { CharacterOption } from '../data/characters';
import { getMapForTopic } from '../data/maps';
import { getRenderedWorldMapUrl } from '../data/worldMapRenderer';
import {
  EXTENDED_WORLD_HEIGHT,
  EXTENDED_WORLD_WIDTH,
  findWalkablePath,
  getWorldMapDefinition,
  moveWithCollision,
  snapToNearestWalkable,
} from '../data/worldMaps';
import { soundFx } from '../lib/sound';
import type { StudyTopic, WorldStation } from '../types';

export interface QuestResultPayload {
  score: number;
  maxScore: number;
  accuracy: number;
  stars: number;
  bestStreak: number;
  correctCount: number;
  totalTasks: number;
  summary: string;
}

interface WalkableOfficeGameProps {
  topic: StudyTopic;
  levelNumber: number;
  studentName: string;
  character: CharacterOption;
  onComplete: (result: QuestResultPayload) => void;
}

interface ToastState {
  text: string;
  tone: 'info' | 'good' | 'warn';
}

// Extended playable RPG world dimensions (40x28 tiles @ 48px = 1920x1344)
const WORLD_WIDTH = EXTENDED_WORLD_WIDTH;
const WORLD_HEIGHT = EXTENDED_WORLD_HEIGHT;
const JOYSTICK_MAX_RADIUS = 32;

function StationIcon({ icon, className }: { icon: WorldStation['icon']; className?: string }) {
  switch (icon) {
    case 'mail':
      return <Mail className={className} />;
    case 'stamp':
      return <Stamp className={className} />;
    case 'vault':
      return <Lock className={className} />;
    case 'cashier':
      return <Banknote className={className} />;
    case 'truck':
      return <Truck className={className} />;
    case 'ledger':
      return <FileSpreadsheet className={className} />;
    case 'shield':
      return <ShieldCheck className={className} />;
    case 'alert':
      return <AlertTriangle className={className} />;
    case 'factory':
      return <Factory className={className} />;
    case 'box':
      return <Package className={className} />;
    case 'audit':
      return <SearchCheck className={className} />;
    default:
      return <Briefcase className={className} />;
  }
}

export function WalkableOfficeGame({
  topic,
  levelNumber,
  studentName,
  character,
  onComplete,
}: WalkableOfficeGameProps) {
  const mission = topic.mission;
  const worldMap = useMemo(
    () => getMapForTopic(topic.id, levelNumber),
    [topic.id, levelNumber]
  );

  const worldDef = useMemo(
    () => getWorldMapDefinition(worldMap.id),
    [worldMap.id]
  );

  const renderedMapUrl = useMemo(
    () => getRenderedWorldMapUrl(worldDef),
    [worldDef]
  );

  // Snap start position and every station onto guaranteed walkable path/plaza tiles
  const resolvedStart = useMemo(
    () => snapToNearestWalkable(worldDef.grid, mission.startX, mission.startY),
    [worldDef.grid, mission.startX, mission.startY]
  );

  const resolvedStations = useMemo(
    () =>
      mission.stations.map((s) => {
        const snapped = snapToNearestWalkable(worldDef.grid, s.x, s.y);
        return { ...s, x: snapped.x, y: snapped.y };
      }),
    [mission.stations, worldDef.grid]
  );

  const taskStations = useMemo(
    () =>
      resolvedStations
        .filter((s) => s.kind === 'task')
        .sort((a, b) => (a.stepOrder ?? 0) - (b.stepOrder ?? 0)),
    [resolvedStations]
  );

  // Player position state (percentage of extended world 0..100)
  const [playerPos, setPlayerPos] = useState<{ x: number; y: number }>(() => resolvedStart);
  const [facing, setFacing] = useState<'left' | 'right'>('right');
  const [isMoving, setIsMoving] = useState(false);

  // Viewport size for smooth camera clamping
  const [viewportSize, setViewportSize] = useState<{ w: number; h: number }>({
    w: 960,
    h: 470,
  });

  // Gameplay progression
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [carriedItem, setCarriedItem] = useState<string>(mission.startingItem);
  const [mistakes, setMistakes] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [finished, setFinished] = useState(false);
  const [toast, setToast] = useState<ToastState>({
    text: `Explore ${worldMap.label} with the joystick, WASD/Arrows, or tap any checkpoint! Carrying: ${mission.startingItem}.`,
    tone: 'info',
  });
  const [shakeScreen, setShakeScreen] = useState(false);
  const [popId, setPopId] = useState<string | null>(null);

  // Refs for smooth 60fps loop
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const joystickBaseRef = useRef<HTMLDivElement | null>(null);
  const joystickPointerIdRef = useRef<number | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const dpadDirRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [joystickActive, setJoystickActive] = useState(false);
  const posRef = useRef<{ x: number; y: number }>(resolvedStart);
  const pathQueueRef = useRef<{ x: number; y: number }[]>([]);
  const targetStationIdRef = useRef<string | undefined>(undefined);
  const lastFrameRef = useRef<number>(0);

  // Reset player position when switching topic/level
  useEffect(() => {
    posRef.current = { ...resolvedStart };
    setPlayerPos({ ...resolvedStart });
    setCompletedIds([]);
    setCarriedItem(mission.startingItem);
    setMistakes(0);
    setStreak(0);
    setBestStreak(0);
    setFinished(false);
    pathQueueRef.current = [];
    targetStationIdRef.current = undefined;
    setToast({
      text: `Explore ${worldMap.label} along the paths with the joystick, WASD/Arrows, or tap any checkpoint! Carrying: ${mission.startingItem}.`,
      tone: 'info',
    });
  }, [topic.id, resolvedStart, mission.startingItem, worldMap.label]);

  // Measure viewport container for follow-camera math
  useEffect(() => {
    const el = arenaRef.current;
    if (!el) return;
    const update = () => {
      setViewportSize({
        w: Math.max(300, el.clientWidth),
        h: Math.max(260, el.clientHeight),
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Follow-camera coordinates (clamped to extended world edges)
  const camX = useMemo(() => {
    const maxCamX = Math.max(0, WORLD_WIDTH - viewportSize.w);
    const targetX = (playerPos.x / 100) * WORLD_WIDTH - viewportSize.w / 2;
    return Math.max(0, Math.min(maxCamX, targetX));
  }, [playerPos.x, viewportSize.w]);

  const camY = useMemo(() => {
    const maxCamY = Math.max(0, WORLD_HEIGHT - viewportSize.h);
    const targetY = (playerPos.y / 100) * WORLD_HEIGHT - viewportSize.h / 2;
    return Math.max(0, Math.min(maxCamY, targetY));
  }, [playerPos.y, viewportSize.h]);

  const camRef = useRef({ x: camX, y: camY });
  camRef.current = { x: camX, y: camY };

  // Find nearest station to player (world-space Euclidean distance)
  const nearbyStation = useMemo(() => {
    let best: WorldStation | null = null;
    let bestDist = 115; // px inside the extended world
    const px = (playerPos.x / 100) * WORLD_WIDTH;
    const py = (playerPos.y / 100) * WORLD_HEIGHT;
    for (const s of resolvedStations) {
      const sx = (s.x / 100) * WORLD_WIDTH;
      const sy = (s.y / 100) * WORLD_HEIGHT;
      const d = Math.hypot(sx - px, sy - py);
      if (d < bestDist) {
        bestDist = d;
        best = s;
      }
    }
    return best;
  }, [resolvedStations, playerPos]);

  const completedRef = useRef(completedIds);
  completedRef.current = completedIds;
  const finishedRef = useRef(finished);
  finishedRef.current = finished;
  const mistakesRef = useRef(mistakes);
  mistakesRef.current = mistakes;
  const streakRef = useRef(streak);
  streakRef.current = streak;
  const bestStreakRef = useRef(bestStreak);
  bestStreakRef.current = bestStreak;

  const interactWithStation = useCallback(
    (station: WorldStation) => {
      if (finishedRef.current) return;

      if (station.kind === 'decoy') {
        soundFx.error();
        setMistakes((m) => m + 1);
        setStreak(0);
        setShakeScreen(true);
        setToast({ text: station.message, tone: 'warn' });
        window.setTimeout(() => setShakeScreen(false), 320);
        return;
      }

      if (completedRef.current.includes(station.id)) {
        soundFx.tap();
        setToast({
          text: `${station.label} is already stamped (${station.stampText || 'DONE'}). Head to the next required checkpoint!`,
          tone: 'info',
        });
        return;
      }

      const expectedOrder = completedRef.current.length;
      if ((station.stepOrder ?? 0) !== expectedOrder) {
        soundFx.error();
        setMistakes((m) => m + 1);
        setStreak(0);
        setShakeScreen(true);
        const expectedStation = taskStations[expectedOrder];
        setToast({
          text: `Out of order! Internal Check requires visiting "${
            expectedStation?.label ?? 'the previous checkpoint'
          }" before "${station.label}".`,
          tone: 'warn',
        });
        window.setTimeout(() => setShakeScreen(false), 320);
        return;
      }

      // Valid station step completed!
      soundFx.stamp();
      const nextCompleted = [...completedRef.current, station.id];
      setCompletedIds(nextCompleted);
      const nextStreak = streakRef.current + 1;
      setStreak(nextStreak);
      setBestStreak((prev) => Math.max(prev, nextStreak));
      setPopId(station.id);
      window.setTimeout(() => setPopId(null), 500);

      if (station.givesItem) {
        setCarriedItem(station.givesItem);
      }

      setToast({ text: station.message, tone: 'good' });

      if (nextCompleted.length >= taskStations.length) {
        setFinished(true);
        soundFx.levelComplete();
        const finalMistakes = mistakesRef.current;
        const accuracy = Math.max(55, 100 - finalMistakes * 12);
        const stars = finalMistakes === 0 ? 3 : finalMistakes <= 2 ? 2 : 1;
        const score = Math.max(360, Math.min(700, 700 - finalMistakes * 55));
        window.setTimeout(() => {
          onComplete({
            score,
            maxScore: 700,
            accuracy,
            stars,
            bestStreak: Math.max(bestStreakRef.current, nextStreak),
            correctCount: taskStations.length,
            totalTasks: taskStations.length,
            summary: mission.summaryText,
          });
        }, 900);
      }
    },
    [mission.summaryText, onComplete, taskStations]
  );

  const interactRef = useRef(interactWithStation);
  interactRef.current = interactWithStation;
  const nearbyRef = useRef(nearbyStation);
  nearbyRef.current = nearbyStation;

  // Main 60fps movement loop across the extended world
  useEffect(() => {
    let rafId = 0;

    function tick(now: number) {
      if (!lastFrameRef.current) lastFrameRef.current = now;
      const dt = Math.min(0.05, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;

      let vx = dpadDirRef.current.dx;
      let vy = dpadDirRef.current.dy;

      const keys = keysRef.current;
      if (keys.has('arrowleft') || keys.has('a')) vx -= 1;
      if (keys.has('arrowright') || keys.has('d')) vx += 1;
      if (keys.has('arrowup') || keys.has('w')) vy -= 1;
      if (keys.has('arrowdown') || keys.has('s')) vy += 1;

      // Speed in pixels/sec normalized to world width/height for uniform 360° feel
      const speedPx = 310;
      let moving = false;

      if (vx !== 0 || vy !== 0) {
        pathQueueRef.current = [];
        targetStationIdRef.current = undefined;
        const rawLen = Math.hypot(vx, vy);
        const clampedLen = Math.min(1, rawLen);
        const dxPx = (vx / rawLen) * clampedLen * speedPx * dt;
        const dyPx = (vy / rawLen) * clampedLen * speedPx * dt;
        const moved = moveWithCollision(
          worldDef.grid,
          posRef.current.x,
          posRef.current.y,
          dxPx,
          dyPx
        );
        if (moved.x !== posRef.current.x || moved.y !== posRef.current.y) {
          posRef.current = { x: moved.x, y: moved.y };
          moving = true;
          setPlayerPos({ ...posRef.current });
        }
        if (vx < -0.05) setFacing('left');
        if (vx > 0.05) setFacing('right');
      } else if (pathQueueRef.current.length > 0) {
        const nextWp = pathQueueRef.current[0];
        const curPx = (posRef.current.x / 100) * WORLD_WIDTH;
        const curPy = (posRef.current.y / 100) * WORLD_HEIGHT;
        const tgtPx = (nextWp.x / 100) * WORLD_WIDTH;
        const tgtPy = (nextWp.y / 100) * WORLD_HEIGHT;
        const dx = tgtPx - curPx;
        const dy = tgtPy - curPy;
        const dist = Math.hypot(dx, dy);
        if (dist <= 18) {
          pathQueueRef.current.shift();
          if (pathQueueRef.current.length === 0) {
            const arrivalStationId = targetStationIdRef.current;
            targetStationIdRef.current = undefined;
            if (arrivalStationId) {
              const st = resolvedStations.find((s) => s.id === arrivalStationId);
              if (st) interactRef.current(st);
            }
          }
        } else {
          const step = Math.min(dist, speedPx * 1.18 * dt);
          const moved = moveWithCollision(
            worldDef.grid,
            posRef.current.x,
            posRef.current.y,
            (dx / dist) * step,
            (dy / dist) * step
          );
          if (moved.x === posRef.current.x && moved.y === posRef.current.y) {
            // If blocked along a waypoint, drop the queue so the player doesn't spin
            pathQueueRef.current = [];
            targetStationIdRef.current = undefined;
          } else {
            posRef.current = { x: moved.x, y: moved.y };
            if (dx < -1) setFacing('left');
            if (dx > 1) setFacing('right');
            moving = true;
            setPlayerPos({ ...posRef.current });
          }
        }
      }

      setIsMoving(moving);
      rafId = window.requestAnimationFrame(tick);
    }

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [resolvedStations, worldDef.grid]);

  // Keyboard bindings
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const key = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        e.preventDefault();
      }
      keysRef.current.add(key);

      if ((key === 'e' || key === ' ' || key === 'enter') && nearbyRef.current) {
        interactRef.current(nearbyRef.current);
      }
    }

    function onKeyUp(e: KeyboardEvent) {
      keysRef.current.delete(e.key.toLowerCase());
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  function handleArenaClick(e: ReactPointerEvent<HTMLDivElement>) {
    if (!arenaRef.current) return;
    const rect = arenaRef.current.getBoundingClientRect();
    const worldX = e.clientX - rect.left + camRef.current.x;
    const worldY = e.clientY - rect.top + camRef.current.y;
    const goalXPct = Math.max(2, Math.min(98, (worldX / WORLD_WIDTH) * 100));
    const goalYPct = Math.max(3, Math.min(97, (worldY / WORLD_HEIGHT) * 100));
    targetStationIdRef.current = undefined;
    pathQueueRef.current = findWalkablePath(
      worldDef.grid,
      posRef.current.x,
      posRef.current.y,
      goalXPct,
      goalYPct
    );
  }

  function handleStationClick(e: ReactPointerEvent<HTMLButtonElement>, station: WorldStation) {
    e.stopPropagation();
    const px = (posRef.current.x / 100) * WORLD_WIDTH;
    const py = (posRef.current.y / 100) * WORLD_HEIGHT;
    const sx = (station.x / 100) * WORLD_WIDTH;
    const sy = (station.y / 100) * WORLD_HEIGHT;
    const dist = Math.hypot(sx - px, sy - py);
    if (dist <= 115) {
      interactWithStation(station);
    } else {
      soundFx.tap();
      targetStationIdRef.current = station.id;
      pathQueueRef.current = findWalkablePath(
        worldDef.grid,
        posRef.current.x,
        posRef.current.y,
        station.x,
        station.y
      );
    }
  }

  function updateJoystickFromClient(clientX: number, clientY: number) {
    if (!joystickBaseRef.current) return;
    const rect = joystickBaseRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rawX = clientX - cx;
    const rawY = clientY - cy;
    const dist = Math.hypot(rawX, rawY);
    const clampedDist = Math.min(dist, JOYSTICK_MAX_RADIUS);
    const angle = Math.atan2(rawY, rawX);
    const ox = dist > 0 ? Math.cos(angle) * clampedDist : 0;
    const oy = dist > 0 ? Math.sin(angle) * clampedDist : 0;
    setKnobOffset({ x: ox, y: oy });

    if (clampedDist < 4) {
      dpadDirRef.current = { dx: 0, dy: 0 };
    } else {
      dpadDirRef.current = {
        dx: ox / JOYSTICK_MAX_RADIUS,
        dy: oy / JOYSTICK_MAX_RADIUS,
      };
    }
  }

  function handleJoystickDown(e: ReactPointerEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    joystickPointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    setJoystickActive(true);
    updateJoystickFromClient(e.clientX, e.clientY);
  }

  function handleJoystickMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (joystickPointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    updateJoystickFromClient(e.clientX, e.clientY);
  }

  function handleJoystickUp(e: ReactPointerEvent<HTMLDivElement>) {
    if (joystickPointerIdRef.current !== e.pointerId) return;
    joystickPointerIdRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setJoystickActive(false);
    setKnobOffset({ x: 0, y: 0 });
    dpadDirRef.current = { dx: 0, dy: 0 };
  }

  const nextTask = taskStations[completedIds.length] ?? null;
  const completedCoords = completedIds
    .map((id) => resolvedStations.find((s) => s.id === id))
    .filter((s): s is WorldStation => Boolean(s));

  // Always show the student's login name (never a preset character name)
  const playerTag = studentName.trim().split(/\s+/)[0] || studentName;

  // Mini-map camera viewport frame percentages
  const miniCamLeft = (camX / WORLD_WIDTH) * 100;
  const miniCamTop = (camY / WORLD_HEIGHT) * 100;
  const miniCamWidth = Math.min(100, (viewportSize.w / WORLD_WIDTH) * 100);
  const miniCamHeight = Math.min(100, (viewportSize.h / WORLD_HEIGHT) * 100);

  return (
    <div className="flex flex-col gap-4">
      {/* Top Mission HUD Bar */}
      <div className="rounded-[10px] border-2 border-[#384959] bg-[#384959] text-white p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-[8px] bg-[#88bdf2] text-[#23303c] flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-mono font-bold text-[#bdddfc] tracking-[0.04em] truncate">
              {worldMap.label.toUpperCase()} · {topic.pageRef} · CARRYING: {carriedItem.toUpperCase()}
            </div>
            <div className="text-[13px] sm:text-[14px] font-semibold text-white truncate">
              {completedIds.length < taskStations.length
                ? `Checkpoints Cleared: ${completedIds.length}/${taskStations.length} · Find the right step!`
                : 'All checkpoints verified! Completing level...'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="w-28 sm:w-32 h-2.5 rounded-full bg-[#24313d] overflow-hidden border border-[#6a89a7]">
            <div
              className="h-full bg-[#88bdf2] transition-all duration-300"
              style={{
                width: `${(completedIds.length / Math.max(1, taskStations.length)) * 100}%`,
              }}
            />
          </div>
          <span className="font-mono text-[12px] text-[#ffe0d4] tabular-nums whitespace-nowrap">
            Breaches: {mistakes}
          </span>
        </div>
      </div>

      {/* Live Action Feedback Toast */}
      <div
        role="status"
        className={`rounded-[6px] border px-4 py-2.5 text-[13px] font-medium transition-colors ${
          toast.tone === 'good'
            ? 'bg-[#bdddfc]/45 border-[#2f6d78] text-[#1f3442]'
            : toast.tone === 'warn'
            ? 'bg-[#fde2e2] border-[#a63333] text-[#6e1c1c]'
            : 'bg-[#eaf3fc] border-[#6a89a7] text-[#23303c]'
        }`}
      >
        {toast.text}
      </div>

      {/* Extended Scrollable 2D Pixel-Art RPG World Viewport */}
      <div
        ref={arenaRef}
        onPointerDown={handleArenaClick}
        className={`relative w-full h-[390px] sm:h-[450px] lg:h-[510px] rounded-[12px] border-[4px] border-[#384959] overflow-hidden select-none cursor-crosshair shadow-[0_12px_28px_rgba(56,73,89,0.22)] ${
          shakeScreen ? 'translate-x-1 transition-transform' : ''
        }`}
        role="application"
        aria-label={`Extended pixel-art world map for ${topic.title} in ${worldMap.label}. Move with joystick, WASD, or tap any checkpoint.`}
      >
        {/* Inner Translating World Canvas (1520 x 1040) */}
        <div
          style={{
            width: `${WORLD_WIDTH}px`,
            height: `${WORLD_HEIGHT}px`,
            transform: `translate3d(${-camX}px, ${-camY}px, 0)`,
            willChange: 'transform',
          }}
          className="relative"
        >
          {/* Crisp Extended Pixel-Art Biome World Background */}
          <img
            src={renderedMapUrl || worldMap.src}
            alt={`${worldMap.label} map`}
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
            style={{ imageRendering: 'pixelated' }}
          />
          {/* Subtle readability glaze so stations & character pop vividly over rich pixel art */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(20,30,40,0.06) 0%, rgba(20,30,40,0.22) 100%)',
            }}
          />

          {/* Connecting Path Trail between Completed Checkpoints */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none z-10"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {completedCoords.length > 0 && (
              <polyline
                points={[
                  `${resolvedStart.x},${resolvedStart.y}`,
                  ...completedCoords.map((s) => `${s.x},${s.y}`),
                ].join(' ')}
                fill="none"
                stroke="#ffffff"
                strokeWidth="0.6"
                strokeDasharray="1.8 1.5"
                strokeOpacity="0.9"
              />
            )}
          </svg>

          {/* Interactive World Checkpoints & Fraud Decoy Hazards */}
          {resolvedStations.map((station) => {
            const isCompleted = completedIds.includes(station.id);
            const isNear = nearbyStation?.id === station.id;
            const isPop = popId === station.id;

            return (
              <button
                key={station.id}
                type="button"
                onPointerDown={(e) => handleStationClick(e, station)}
                style={{ left: `${station.x}%`, top: `${station.y}%` }}
                className={`group absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-1 transition-transform cursor-pointer focus:outline-none ${
                  isNear ? 'scale-110' : 'hover:scale-105'
                } ${isPop ? 'animate-item-pop' : ''}`}
              >
                {/* Compact RPG Circular Pedestal / NPC Medallion (uniform style so students solve by themselves) */}
                <div
                  className={`relative w-11 h-11 sm:w-12 sm:h-12 rounded-full border-[2.5px] flex items-center justify-center shadow-[0_4px_0_rgba(18,26,35,0.6),0_8px_14px_rgba(0,0,0,0.35)] transition-colors ${
                    isCompleted
                      ? 'bg-[#2f6d78] border-[#bdddfc] text-white'
                      : isNear
                      ? 'bg-[#88bdf2] border-white text-[#1e2730]'
                      : 'bg-[#23303c]/95 border-[#88bdf2] text-[#bdddfc]'
                  }`}
                >
                  <StationIcon icon={station.icon} className="w-5 h-5" />

                  {isCompleted && (
                    <CheckCircle2 className="absolute -bottom-1 -right-1 w-4 h-4 fill-[#4ad4a0] text-[#14242b]" />
                  )}

                  {isNear && !isCompleted && (
                    <span className="hidden sm:inline-block absolute -top-6 px-2 py-0.5 rounded-[4px] bg-[#1b2631] text-[#88bdf2] font-mono text-[9px] font-bold border border-[#88bdf2] whitespace-nowrap shadow">
                      PRESS E / TAP
                    </span>
                  )}
                </div>

                {/* Sleek Dark-Navy RPG Nameplate */}
                <div className="px-2 py-0.5 rounded-[5px] bg-[#1b2631]/90 border border-[#88bdf2]/40 text-white text-center max-w-[170px] shadow">
                  <div className="text-[10px] font-bold leading-[12px]">
                    {station.label}
                  </div>
                </div>
              </button>
            );
          })}

          {/* Walkable Selected Pixel-Art Character Sprite — displays student login name! */}
          <div
            style={{
              left: `${playerPos.x}%`,
              top: `${playerPos.y}%`,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none flex flex-col items-center"
          >
            {/* Floating carried document badge */}
            <div className="mb-1 px-2 py-0.5 rounded-[5px] bg-[#23303c]/92 text-[#bdddfc] border border-[#88bdf2] font-mono text-[9px] font-bold whitespace-nowrap shadow-md flex items-center gap-1">
              <BadgeCheck className="w-3 h-3 text-[#88bdf2]" />
              <span className="max-w-[100px] truncate">{carriedItem}</span>
            </div>

            {/* Selected Sprite */}
            <div
              className={`relative flex flex-col items-center ${
                isMoving ? 'animate-char-bob' : ''
              }`}
              style={{
                transform: facing === 'left' ? 'scaleX(-1)' : 'scaleX(1)',
              }}
            >
              <img
                src={character.src}
                alt={studentName}
                className="w-[70px] h-[70px] sm:w-[78px] sm:h-[78px] object-contain drop-shadow-[0_6px_6px_rgba(18,28,36,0.55)]"
                style={{ imageRendering: 'pixelated' }}
                draggable={false}
              />
            </div>

            {/* Ground Contact Shadow */}
            <div className="w-12 h-3 rounded-full bg-black/38 -mt-2" />
            {/* Student's Own Login Name Tag */}
            <span className="mt-0.5 text-[10px] font-mono font-bold text-white bg-[#23303c]/90 border border-white/60 px-2 py-0.5 rounded-[4px] shadow-md whitespace-nowrap">
              {playerTag}
            </span>
          </div>
        </div>

        {/* Fixed Top-Left World Biome Tag Overlay */}
        <div className="pointer-events-none absolute top-3 left-3 z-40 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#23303c]/88 border border-white/30 text-white text-[11px] font-mono font-bold shadow-md">
          <Compass className="w-3.5 h-3.5 text-[#88bdf2]" />
          <span>{worldMap.label}</span>
        </div>

        {/* Fixed Top-Right Live Mini-Map Radar for Exploring the Extended Map */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-3 z-40 w-[108px] sm:w-[132px] h-[74px] sm:h-[90px] rounded-[8px] border-2 border-white/85 bg-[#23303c] overflow-hidden shadow-[0_6px_16px_rgba(0,0,0,0.4)]"
        >
          <img
            src={renderedMapUrl || worldMap.src}
            alt=""
            className="w-full h-full object-cover opacity-90"
            style={{ imageRendering: 'pixelated' }}
          />
          {/* Camera viewport box */}
          <div
            className="absolute border border-white/90 bg-white/10"
            style={{
              left: `${miniCamLeft}%`,
              top: `${miniCamTop}%`,
              width: `${miniCamWidth}%`,
              height: `${miniCamHeight}%`,
            }}
          />
          {/* Mini-map station dots (uniform color for unvisited spots) */}
          {resolvedStations.map((s) => {
            const done = completedIds.includes(s.id);
            return (
              <span
                key={s.id}
                style={{ left: `${s.x}%`, top: `${s.y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/60 ${
                  done
                    ? 'w-2 h-2 bg-[#4ad4a0]'
                    : 'w-2 h-2 bg-[#bdddfc]'
                }`}
              />
            );
          })}
          {/* Player dot */}
          <span
            style={{ left: `${playerPos.x}%`, top: `${playerPos.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-white ring-2 ring-[#23303c]"
          />
        </div>
      </div>

      {/* Bottom Controls Strip: Analog Virtual Joystick + Action Button + Hints */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-[10px] border border-light-outline-variant bg-light-surface-container-lowest p-4">
        <div className="hidden md:flex flex-col gap-1 text-[12px] text-light-on-surface-variant">
          <div className="font-semibold text-[#384959]">Exploration Controls</div>
          <div>
            Drag the <strong className="font-mono text-[#384959]">Joystick</strong>, use{' '}
            <strong className="font-mono text-[#384959]">WASD / Arrows</strong>, or{' '}
            <strong className="font-mono text-[#384959]">tap anywhere on the map</strong> to walk.
          </div>
        </div>

        <div className="w-full md:w-auto flex items-center justify-between md:justify-end gap-6">
          {/* 360° Analog Virtual Joystick */}
          <div className="flex items-center gap-3">
            <div
              ref={joystickBaseRef}
              onPointerDown={handleJoystickDown}
              onPointerMove={handleJoystickMove}
              onPointerUp={handleJoystickUp}
              onPointerCancel={handleJoystickUp}
              role="slider"
              aria-label="Virtual movement joystick"
              aria-valuetext={joystickActive ? 'Moving' : 'Centered'}
              tabIndex={0}
              className="relative w-24 h-24 rounded-full bg-[#eaf3fc] border-[3px] border-[#384959] shadow-[inset_0_4px_12px_rgba(56,73,89,0.22)] flex items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing shrink-0"
            >
              <span className="absolute top-2 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#6a89a7]/60 pointer-events-none" />
              <span className="absolute bottom-2 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#6a89a7]/60 pointer-events-none" />
              <span className="absolute left-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#6a89a7]/60 pointer-events-none" />
              <span className="absolute right-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#6a89a7]/60 pointer-events-none" />
              <span className="w-12 h-12 rounded-full border border-dashed border-[#6a89a7]/60 pointer-events-none" />

              <div
                style={{
                  transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
                  transition: joystickActive ? 'none' : 'transform 140ms cubic-bezier(0.2, 0, 0, 1)',
                }}
                className={`absolute w-11 h-11 rounded-full border-2 border-white flex items-center justify-center pointer-events-none shadow-[0_4px_10px_rgba(56,73,89,0.35)] ${
                  joystickActive
                    ? 'bg-[#384959] ring-4 ring-[#88bdf2]/45'
                    : 'bg-gradient-to-b from-[#88bdf2] to-[#6a89a7]'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full bg-white/85" />
              </div>
            </div>
            <span className="sm:hidden text-[11px] font-mono font-bold text-[#6a89a7] uppercase tracking-[0.04em]">
              Drag to<br />Walk
            </span>
          </div>

          <button
            type="button"
            disabled={!nearbyStation}
            onClick={() => nearbyStation && interactWithStation(nearbyStation)}
            className={`min-h-[58px] min-w-[144px] px-5 rounded-[10px] font-headline text-[15px] font-bold tracking-[0.04em] border-2 whitespace-nowrap cursor-pointer transition-colors ${
              nearbyStation
                ? 'bg-[#384959] border-[#88bdf2] text-white hover:bg-[#6a89a7]'
                : 'bg-[#eaf3fc] border-[#b7cce0] text-[#6a89a7] cursor-not-allowed'
            }`}
          >
            {nearbyStation ? `ACT: ${nearbyStation.label.split(' ')[0]}` : 'WALK TO SPOT'}
          </button>
        </div>
      </div>
    </div>
  );
}
