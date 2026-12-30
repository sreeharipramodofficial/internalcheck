import { useEffect, useMemo, useState } from 'react';
import { AppShell } from './components/AppShell';
import { CharactersView } from './components/CharactersView';
import { HistoryView } from './components/HistoryView';
import { LeaderboardView } from './components/LeaderboardView';
import { LoginView } from './components/LoginView';
import { QuestMapView } from './components/QuestMapView';
import { QuestStageView } from './components/QuestStageView';
import { ResultsView } from './components/ResultsView';
import { TeacherOverviewView } from './components/TeacherOverviewView';
import { TeacherTopicsView } from './components/TeacherTopicsView';
import { getCharacterById, getCharacterIdForStudent } from './data/characters';
import {
  clearSession,
  computeLeaderboard,
  getDefaultState,
  loadAppState,
  loadSession,
  saveAppState,
  saveSession,
} from './lib/storage';
import type {
  AppState,
  CheckAttempt,
  StudentTab,
  StudyTopic,
  TeacherTab,
  UserSession,
} from './types';

export default function App() {
  const [appState, setAppState] = useState<AppState>(() => loadAppState());
  const [session, setSession] = useState<UserSession | null>(() => loadSession());
  const [studentTab, setStudentTab] = useState<StudentTab>('topics');
  const [teacherTab, setTeacherTab] = useState<TeacherTab>('overview');
  const [activeTopic, setActiveTopic] = useState<StudyTopic | null>(null);
  const [reviewedAttempt, setReviewedAttempt] = useState<CheckAttempt | null>(null);
  const [isTeacherPreview, setIsTeacherPreview] = useState(false);

  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  const publishedTopics = useMemo(
    () => appState.topics.filter((t) => t.published),
    [appState.topics]
  );

  function handleSignIn(nextSession: UserSession) {
    saveSession(nextSession);
    setSession(nextSession);
    setActiveTopic(null);
    setReviewedAttempt(null);
    setIsTeacherPreview(false);

    if (nextSession.role === 'student') {
      setStudentTab('topics');
      setAppState((prev) => {
        const exists = prev.roster.some(
          (name) => name.toLowerCase() === nextSession.name.toLowerCase()
        );
        if (exists) return prev;
        return {
          ...prev,
          roster: [...prev.roster, nextSession.name],
        };
      });
    } else {
      setTeacherTab('overview');
    }
  }

  function handleSignOut() {
    clearSession();
    setSession(null);
    setActiveTopic(null);
    setReviewedAttempt(null);
    setIsTeacherPreview(false);
  }

  function handleSelectTab(tab: StudentTab | TeacherTab) {
    setActiveTopic(null);
    setReviewedAttempt(null);
    setIsTeacherPreview(false);
    if (session?.role === 'teacher') {
      setTeacherTab(tab as TeacherTab);
    } else {
      setStudentTab(tab as StudentTab);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function handleStartTopic(topic: StudyTopic, preview = false) {
    setReviewedAttempt(null);
    setIsTeacherPreview(preview);
    setActiveTopic(topic);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function handleQuestComplete(attempt: CheckAttempt) {
    if (!isTeacherPreview) {
      setAppState((prev) => ({
        ...prev,
        attempts: [attempt, ...prev.attempts],
      }));
    }
    setActiveTopic(null);
    setReviewedAttempt(attempt);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function handleSaveTopic(savedTopic: StudyTopic) {
    setAppState((prev) => {
      const exists = prev.topics.some((t) => t.id === savedTopic.id);
      return {
        ...prev,
        topics: exists
          ? prev.topics.map((t) => (t.id === savedTopic.id ? savedTopic : t))
          : [savedTopic, ...prev.topics],
      };
    });
  }

  function handleDeleteTopic(topicId: string) {
    setAppState((prev) => ({
      ...prev,
      topics: prev.topics.filter((t) => t.id !== topicId),
    }));
  }

  function handleTogglePublish(topicId: string) {
    setAppState((prev) => ({
      ...prev,
      topics: prev.topics.map((t) =>
        t.id === topicId ? { ...t, published: !t.published } : t
      ),
    }));
  }

  function handleSelectCharacter(characterId: string) {
    if (!session) return;
    const key = session.name.trim().toLowerCase();
    setAppState((prev) => ({
      ...prev,
      studentAvatars: {
        ...(prev.studentAvatars ?? {}),
        [key]: characterId,
      },
    }));
  }

  function handleResetDemoData() {
    setAppState(getDefaultState());
  }

  if (!session) {
    return (
      <LoginView
        onSignIn={handleSignIn}
        topicCount={publishedTopics.length}
        studentCount={appState.roster.length}
        completedChecksCount={appState.attempts.length}
      />
    );
  }

  const isTeacher = session.role === 'teacher';
  const currentTab = isTeacher ? teacherTab : studentTab;
  const activeRankAfter =
    reviewedAttempt && !isTeacherPreview && !isTeacher
      ? computeLeaderboard(appState.attempts, appState.roster, 'all').find(
          (e) => e.studentName.toLowerCase() === session.name.toLowerCase()
        )?.rank ?? null
      : null;

  const reviewedTopic = reviewedAttempt
    ? appState.topics.find((t) => t.id === reviewedAttempt.topicId)
    : undefined;

  const activeLevelNumber = activeTopic
    ? Math.max(1, publishedTopics.findIndex((t) => t.id === activeTopic.id) + 1)
    : 1;

  const nextTopicAfterReviewed =
    reviewedAttempt && !isTeacher
      ? (() => {
          const idx = publishedTopics.findIndex(
            (t) => t.id === reviewedAttempt.topicId
          );
          if (idx >= 0 && idx < publishedTopics.length - 1) {
            return publishedTopics[idx + 1];
          }
          return null;
        })()
      : null;

  const selectedCharacterId = getCharacterIdForStudent(
    session.name,
    appState.studentAvatars
  );
  const selectedCharacter = getCharacterById(selectedCharacterId);

  return (
    <AppShell
      session={session}
      activeTab={currentTab}
      onSelectTab={handleSelectTab}
      onSignOut={handleSignOut}
      selectedCharacter={!isTeacher ? selectedCharacter : undefined}
      hideBottomNav={Boolean(activeTopic)}
    >
      {activeTopic ? (
        <QuestStageView
          topic={activeTopic}
          levelNumber={activeLevelNumber}
          studentName={session.name}
          character={selectedCharacter}
          isPreview={isTeacherPreview}
          onComplete={handleQuestComplete}
          onExit={() => {
            setActiveTopic(null);
            setIsTeacherPreview(false);
          }}
        />
      ) : reviewedAttempt ? (
        <ResultsView
          attempt={reviewedAttempt}
          topic={reviewedTopic}
          rankAfter={activeRankAfter}
          backLabel={
            isTeacher
              ? 'Back to Console'
              : studentTab === 'history'
              ? 'Back to History'
              : 'Back to Quest Map'
          }
          onBack={() => {
            setReviewedAttempt(null);
            setIsTeacherPreview(false);
          }}
          onViewLeaderboard={
            !isTeacher
              ? () => {
                  setReviewedAttempt(null);
                  setStudentTab('leaderboard');
                }
              : undefined
          }
          onRetake={
            reviewedTopic && !isTeacher
              ? () => handleStartTopic(reviewedTopic, false)
              : undefined
          }
          onNextLevel={
            nextTopicAfterReviewed
              ? () => handleStartTopic(nextTopicAfterReviewed, false)
              : undefined
          }
        />
      ) : isTeacher ? (
        teacherTab === 'overview' ? (
          <TeacherOverviewView
            teacherName={session.name}
            topics={appState.topics}
            attempts={appState.attempts}
            roster={appState.roster}
            onInspectAttempt={(att) => {
              setIsTeacherPreview(false);
              setReviewedAttempt(att);
            }}
          />
        ) : teacherTab === 'topics' ? (
          <TeacherTopicsView
            topics={appState.topics}
            attempts={appState.attempts}
            onSaveTopic={handleSaveTopic}
            onDeleteTopic={handleDeleteTopic}
            onTogglePublish={handleTogglePublish}
            onPreviewTopic={(topic) => handleStartTopic(topic, true)}
          />
        ) : (
          <LeaderboardView
            currentUserName={session.name}
            isTeacher={true}
            topics={appState.topics}
            attempts={appState.attempts}
            roster={appState.roster}
            studentAvatars={appState.studentAvatars}
            onResetDemoData={handleResetDemoData}
          />
        )
      ) : studentTab === 'topics' ? (
        <QuestMapView
          studentName={session.name}
          selectedCharacter={selectedCharacter}
          topics={appState.topics}
          attempts={appState.attempts}
          roster={appState.roster}
          onPlayTopic={(topic) => handleStartTopic(topic, false)}
          onViewLeaderboard={() => setStudentTab('leaderboard')}
          onOpenCharacters={() => setStudentTab('characters')}
        />
      ) : studentTab === 'characters' ? (
        <CharactersView
          studentName={session.name}
          selectedCharacterId={selectedCharacterId}
          onSelectCharacter={handleSelectCharacter}
          onGoToQuestMap={() => setStudentTab('topics')}
        />
      ) : studentTab === 'leaderboard' ? (
        <LeaderboardView
          currentUserName={session.name}
          isTeacher={false}
          topics={appState.topics}
          attempts={appState.attempts}
          roster={appState.roster}
          studentAvatars={appState.studentAvatars}
        />
      ) : (
        <HistoryView
          studentName={session.name}
          attempts={appState.attempts}
          onReviewAttempt={(att) => setReviewedAttempt(att)}
          onGoToTopics={() => setStudentTab('topics')}
        />
      )}
    </AppShell>
  );
}
