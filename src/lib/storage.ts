import { DEFAULT_ROSTER, INITIAL_ATTEMPTS, INITIAL_TOPICS } from '../data/curriculum';
import type { AppState, CheckAttempt, StudyTopic, UserSession } from '../types';

const STATE_KEY = 'internal_check_syllabus_v4';
const PREV_STATE_KEY = 'internal_check_syllabus_v3';
const SESSION_NAME_KEY = 'ic_user_name';
const SESSION_ROLE_KEY = 'ic_user_role';
const SESSION_TIME_KEY = 'ic_user_signed_in_at';

export function getDefaultState(): AppState {
  return {
    topics: INITIAL_TOPICS,
    attempts: INITIAL_ATTEMPTS,
    roster: DEFAULT_ROSTER,
    studentAvatars: {},
  };
}

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) {
      // Migrate student attempts, roster, and avatars from v3 while refreshing topics from INITIAL_TOPICS
      const prevRaw = localStorage.getItem(PREV_STATE_KEY);
      if (prevRaw) {
        const prev = JSON.parse(prevRaw) as Partial<AppState>;
        return {
          topics: INITIAL_TOPICS,
          attempts: Array.isArray(prev.attempts) ? prev.attempts : INITIAL_ATTEMPTS,
          roster: Array.isArray(prev.roster) ? prev.roster : DEFAULT_ROSTER,
          studentAvatars:
            prev.studentAvatars && typeof prev.studentAvatars === 'object'
              ? prev.studentAvatars
              : {},
        };
      }
      return getDefaultState();
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!Array.isArray(parsed.topics) || !Array.isArray(parsed.attempts)) {
      return getDefaultState();
    }
    const mergedTopics = parsed.topics.map((topic) => {
      const seed = INITIAL_TOPICS.find((t) => t.id === topic.id);
      if (!seed) return topic;
      return {
        ...topic,
        mission: seed.mission,
        pageRef: seed.pageRef,
        questTitle: seed.questTitle,
        questGoal: seed.questGoal,
      };
    });
    const existingIds = new Set(mergedTopics.map((t) => t.id));
    for (const seed of INITIAL_TOPICS) {
      if (!existingIds.has(seed.id)) {
        mergedTopics.push(seed);
      }
    }
    return {
      topics: mergedTopics,
      attempts: parsed.attempts,
      roster: Array.isArray(parsed.roster) ? parsed.roster : DEFAULT_ROSTER,
      studentAvatars:
        parsed.studentAvatars && typeof parsed.studentAvatars === 'object'
          ? parsed.studentAvatars
          : {},
    };
  } catch {
    return getDefaultState();
  }
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSession(): UserSession | null {
  try {
    const name = sessionStorage.getItem(SESSION_NAME_KEY);
    const role = sessionStorage.getItem(SESSION_ROLE_KEY);
    if (!name || (role !== 'student' && role !== 'teacher')) return null;
    return {
      name,
      role,
      signedInAt: sessionStorage.getItem(SESSION_TIME_KEY) || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveSession(session: UserSession): void {
  try {
    sessionStorage.setItem(SESSION_NAME_KEY, session.name);
    sessionStorage.setItem(SESSION_ROLE_KEY, session.role);
    sessionStorage.setItem(SESSION_TIME_KEY, session.signedInAt);
  } catch {
    // Ignore storage errors gracefully
  }
}

export function clearSession(): void {
  try {
    sessionStorage.removeItem(SESSION_NAME_KEY);
    sessionStorage.removeItem(SESSION_ROLE_KEY);
    sessionStorage.removeItem(SESSION_TIME_KEY);
  } catch {
    // Ignore storage errors gracefully
  }
}

export interface LeaderboardEntry {
  rank: number;
  studentName: string;
  totalScore: number;
  xp: number;
  level: number;
  levelProgress: number; // 0..1 progress ring fraction
  starsEarned: number;
  topicsCompleted: number;
  attemptsCount: number;
  accuracy: number;
  bestStreak: number;
}

/**
 * Computes leaderboard using each student's FIRST attempt per topic (earliest completedAt).
 * Students can replay levels as many times as they want to practice, but leaderboard
 * points, stars, accuracy, and rank are locked to their first try.
 */
export function computeLeaderboard(
  attempts: CheckAttempt[],
  roster: string[],
  topicIdFilter: string = 'all'
): LeaderboardEntry[] {
  const studentSet = new Set<string>(roster);
  attempts.forEach((a) => studentSet.add(a.studentName));

  const rows: Omit<LeaderboardEntry, 'rank'>[] = [];

  studentSet.forEach((studentName) => {
    const relevant = attempts.filter(
      (a) =>
        a.studentName.toLowerCase() === studentName.toLowerCase() &&
        (topicIdFilter === 'all' || a.topicId === topicIdFilter)
    );

    const firstByTopic = new Map<string, CheckAttempt>();
    for (const attempt of relevant) {
      const existing = firstByTopic.get(attempt.topicId);
      const attemptTime = new Date(attempt.completedAt).getTime();
      const existingTime = existing ? new Date(existing.completedAt).getTime() : Infinity;
      // Pick the earliest attempt; if timestamps tie, prefer later in array (oldest prepended entry)
      if (!existing || attemptTime <= existingTime) {
        firstByTopic.set(attempt.topicId, attempt);
      }
    }

    const firstAttempts = Array.from(firstByTopic.values());
    const totalScore = firstAttempts.reduce((sum, a) => sum + a.score, 0);
    const starsEarned = firstAttempts.reduce(
      (sum, a) => sum + (a.stars ?? (a.accuracy >= 90 ? 3 : a.accuracy >= 70 ? 2 : 1)),
      0
    );
    const bestStreak = firstAttempts.reduce((max, a) => Math.max(max, a.bestStreak), 0);
    const accuracy =
      firstAttempts.length > 0
        ? Math.round(firstAttempts.reduce((sum, a) => sum + a.accuracy, 0) / firstAttempts.length)
        : 0;
    // Calculate XP and level progress strictly from first-try results (500 XP per level)
    const xp = totalScore + starsEarned * 40;
    const level = Math.max(1, Math.floor(xp / 500) + 1);
    const levelProgress = Math.min(0.98, Math.max(0.08, (xp % 500) / 500));

    rows.push({
      studentName,
      totalScore,
      xp,
      level,
      levelProgress,
      starsEarned,
      topicsCompleted: firstAttempts.length,
      attemptsCount: relevant.length,
      accuracy,
      bestStreak,
    });
  });

  rows.sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
    if (b.topicsCompleted !== a.topicsCompleted) return b.topicsCompleted - a.topicsCompleted;
    return a.studentName.localeCompare(b.studentName);
  });

  return rows.map((row, idx) => ({
    ...row,
    rank: idx + 1,
  }));
}

export function getBestAttemptForTopic(
  attempts: CheckAttempt[],
  studentName: string,
  topicId: string
): CheckAttempt | null {
  const matches = attempts.filter(
    (a) =>
      a.studentName.toLowerCase() === studentName.toLowerCase() && a.topicId === topicId
  );
  if (matches.length === 0) return null;
  return matches.reduce((best, curr) => {
    if (curr.score > best.score) return curr;
    if (curr.score === best.score && curr.durationSeconds < best.durationSeconds) return curr;
    return best;
  });
}

export function getMaxPossibleScore(questionCount: number): number {
  let total = 0;
  for (let i = 0; i < questionCount; i++) {
    total += 100 + i * 20;
  }
  return total;
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return 'Recent';
  }
}

export function computeTopicClassStats(topic: StudyTopic, attempts: CheckAttempt[]) {
  const matching = attempts.filter((a) => a.topicId === topic.id);
  if (matching.length === 0) {
    return {
      attemptsCount: 0,
      avgAccuracy: 0,
      avgScore: 0,
    };
  }
  const avgAccuracy = Math.round(
    matching.reduce((sum, a) => sum + a.accuracy, 0) / matching.length
  );
  const avgScore = Math.round(
    matching.reduce((sum, a) => sum + a.score, 0) / matching.length
  );
  return {
    attemptsCount: matching.length,
    avgAccuracy,
    avgScore,
  };
}
