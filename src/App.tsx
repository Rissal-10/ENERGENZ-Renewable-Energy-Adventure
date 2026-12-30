import { useCallback, useEffect, useMemo, useState } from 'react';
import { type User } from 'firebase/auth';
import { getMissionById } from './data/missions';
import { computeVillageConsequences } from './game/simulation';
import { soundEngine } from './lib/audio';
import {
  clearWorkspaceAccessToken,
  initWorkspaceAuth,
  signInWithGoogle,
  signOutGoogle,
  syncMissionToFirestore,
  syncSessionToFirestore,
  syncTestToFirestore,
  testFirestoreConnection,
} from './lib/firebase';
import { GraphicsModeContext } from './lib/graphicsMode';
import {
  applyTeacherLinkParamsFromUrl,
  buildMissionTelemetry,
  buildTestTelemetry,
  clearPlayerProgress,
  enqueueAndSendTelemetry,
  flushTelemetryQueue,
  generateSessionId,
  loadGameState,
  saveGameState,
  setResearchMode as persistResearchMode,
} from './lib/telemetry';
import type {
  GameState,
  MissionId,
  MissionResult,
  NotebookEntry,
  ScreenId,
  TestSubmission,
} from './types/game';
import AppHeader from './components/AppHeader';
import HomeScreen from './components/HomeScreen';
import PlayerFormScreen, { type PlayerIdentityInput } from './components/PlayerFormScreen';
import QuizScreen from './components/QuizScreen';
import MapScreen from './components/MapScreen';
import MissionScreen from './components/MissionScreen';
import ResultsScreen from './components/ResultsScreen';
import LabScreen from './components/LabScreen';
import {
  DictionaryModal,
  HowToPlayModal,
  NotebookDrawer,
  ObjectivesModal,
  TeacherDataModal,
} from './components/SupportModals';

export default function App() {
  const [bootParams] = useState(() => applyTeacherLinkParamsFromUrl());
  const [gameState, setGameState] = useState<GameState>(() => {
    const loaded = loadGameState();
    return bootParams.requested2d ? { ...loaded, graphicsMode: '2d' } : loaded;
  });
  const [researchMode, setResearchMode] = useState<boolean>(() => bootParams.researchMode);
  const [screen, setScreen] = useState<ScreenId>('home');
  const [activeMissionId, setActiveMissionId] = useState<MissionId>(1);

  // Modals & side drawers
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showObjectives, setShowObjectives] = useState(false);
  const [showDictionary, setShowDictionary] = useState(false);
  const [dictionaryQuery, setDictionaryQuery] = useState('');
  const [showNotebook, setShowNotebook] = useState(false);
  const [showTeacherModal, setShowTeacherModal] = useState(false);
  const [showEditIdentity, setShowEditIdentity] = useState(false);

  // Google Workspace OAuth & optional Firebase Auth state (access token kept in memory only)
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [workspaceToken, setWorkspaceToken] = useState<string | null>(null);
  const [isCheckingWorkspaceAuth, setIsCheckingWorkspaceAuth] = useState(true);
  const [isWorkspaceSigningIn, setIsWorkspaceSigningIn] = useState(false);
  const [workspaceAuthNotice, setWorkspaceAuthNotice] = useState<string | null>(null);

  const completedCount = useMemo(
    () =>
      ([1, 2, 3, 4, 5, 6] as MissionId[]).filter((id) => gameState.missionResults[id]?.completed)
        .length,
    [gameState.missionResults],
  );
  const labUnlocked = completedCount === 6;

  const consequences = useMemo(
    () => computeVillageConsequences(gameState.decisions),
    [gameState.decisions],
  );

  // Sync audio preference & persist state to localStorage
  useEffect(() => {
    soundEngine.setEnabled(gameState.soundEnabled);
    saveGameState(gameState);
  }, [gameState]);

  // Mirror screen state onto body dataset for testability
  useEffect(() => {
    document.body.dataset.state =
      screen === 'home' ? 'title' : screen === 'results' ? 'gameover' : 'playing';
  }, [screen]);

  // Startup: probe Firestore, subscribe to Workspace/Firebase auth, flush offline webhook queue
  useEffect(() => {
    testFirestoreConnection();
    const unsub = initWorkspaceAuth(
      (signedInUser, accessToken) => {
        setFirebaseUser(signedInUser);
        setWorkspaceToken(accessToken);
        setIsCheckingWorkspaceAuth(false);
      },
      (existingUser) => {
        setFirebaseUser(existingUser);
        setWorkspaceToken(null);
        setIsCheckingWorkspaceAuth(false);
      },
    );
    flushTelemetryQueue();
    const onOnline = () => {
      flushTelemetryQueue();
    };
    window.addEventListener('online', onOnline);
    return () => {
      unsub();
      window.removeEventListener('online', onOnline);
    };
  }, []);

  // Support ?autostart=1|lab|m1..m6 query param to jump straight into playable screens for testing
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const auto = params.get('autostart');
    if (!auto) return;

    setGameState((prev) => {
      const basePlayer = prev.player ?? {
        sessionId: generateSessionId(),
        name: 'S-01',
        classNumber: 'X IPA 2',
        school: 'SMA Nusantara',
        age: '16',
        researchConsent: true,
        startedAt: new Date().toISOString(),
      };
      const basePre = prev.preTest ?? {
        testType: 'pre' as const,
        answers: {},
        correctFlags: Array(10).fill(true),
        score: 60,
        completedAt: new Date().toISOString(),
      };

      if (auto === 'lab') {
        const allDone: Partial<Record<MissionId, MissionResult>> = {};
        for (const id of [1, 2, 3, 4, 5, 6] as MissionId[]) {
          allDone[id] = prev.missionResults[id] ?? {
            missionId: id,
            completed: true,
            decisionId: id === 4 ? 'm4_cooking' : 'default',
            decisionLabel: 'Keputusan Seimbang',
            simulationAttempts: 1,
            firstTryBonus: true,
            reflectionAnswers: ['A', 'A', 'A'],
            reflectionCorrect: 3,
            xpEarned: 150,
            durationSeconds: 60,
            completedAt: new Date().toISOString(),
          };
        }
        return {
          ...prev,
          player: basePlayer,
          preTest: basePre,
          xp: Math.max(prev.xp, 900),
          missionResults: allDone,
          decisions: {
            1: 'm1_fair_split',
            2: 'm2_more_battery',
            3: 'm3_safe_hill',
            4: 'm4_cooking',
            5: 'm5_prio_puskesmas',
            6: 'm6_reason_balanced',
            ...prev.decisions,
          },
        };
      }

      if (prev.player && prev.preTest) return prev;
      return {
        ...prev,
        player: basePlayer,
        preTest: basePre,
      };
    });

    if (auto === 'lab') {
      setScreen('lab');
    } else if (/^m[1-6]$/.test(auto)) {
      setActiveMissionId(Number(auto.slice(1)) as MissionId);
      setScreen('mission');
    } else {
      setScreen('map');
    }
  }, []);

  const handleStartExpedition = useCallback(() => {
    soundEngine.playClick();
    if (!gameState.player) {
      setScreen('player');
    } else if (!gameState.preTest) {
      setScreen('pretest');
    } else {
      setScreen('map');
    }
  }, [gameState.player, gameState.preTest]);

  // Keyboard Enter / Space start handshake on Home screen
  useEffect(() => {
    if (screen !== 'home') return;
    const anyModalOpen =
      showHowToPlay ||
      showObjectives ||
      showDictionary ||
      showNotebook ||
      showTeacherModal ||
      showEditIdentity;
    if (anyModalOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'BUTTON', 'A'].includes(target.tagName)) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleStartExpedition();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    showHowToPlay,
    showObjectives,
    showDictionary,
    showNotebook,
    showTeacherModal,
    showEditIdentity,
    handleStartExpedition,
  ]);

  const handlePlayerSubmit = (input: PlayerIdentityInput) => {
    soundEngine.playSnap();
    const nextState: GameState = {
      ...gameState,
      player: {
        sessionId: gameState.player?.sessionId ?? generateSessionId(),
        name: input.name,
        classNumber: input.classNumber,
        school: input.school,
        age: input.age,
        researchConsent: input.researchConsent,
        startedAt: gameState.player?.startedAt ?? new Date().toISOString(),
      },
    };
    setGameState(nextState);
    syncSessionToFirestore(nextState).catch(() => {});
    if (showEditIdentity) {
      setShowEditIdentity(false);
    } else {
      setScreen(nextState.preTest ? 'map' : 'pretest');
    }
  };

  const handlePlayerSkip = () => {
    soundEngine.playClick();
    if (!gameState.player) {
      const nextState: GameState = {
        ...gameState,
        player: {
          sessionId: generateSessionId(),
          name: 'Anonim',
          classNumber: '',
          school: '',
          age: '',
          researchConsent: false,
          startedAt: new Date().toISOString(),
        },
      };
      setGameState(nextState);
      syncSessionToFirestore(nextState).catch(() => {});
    }
    setScreen(gameState.preTest ? 'map' : 'pretest');
  };

  const handleClearIdentity = () => {
    soundEngine.playClick();
    if (!gameState.player) return;
    const nextState: GameState = {
      ...gameState,
      player: {
        ...gameState.player,
        name: 'Anonim',
        classNumber: '',
        school: '',
        age: '',
        researchConsent: false,
      },
    };
    setGameState(nextState);
    syncSessionToFirestore(nextState).catch(() => {});
  };

  const handleTestComplete = (submission: TestSubmission, orderedAnswers: string[]) => {
    soundEngine.playSuccess();
    const nextState: GameState =
      submission.testType === 'pre'
        ? { ...gameState, preTest: submission }
        : { ...gameState, postTest: submission };
    setGameState(nextState);

    if (nextState.player) {
      const payload = buildTestTelemetry(nextState.player, submission, orderedAnswers);
      enqueueAndSendTelemetry(payload).catch(() => {});
      syncSessionToFirestore(nextState).catch(() => {});
      syncTestToFirestore(nextState.player.sessionId, submission, orderedAnswers).catch(() => {});
    }

    if (submission.testType === 'pre') {
      setScreen('map');
    } else {
      setScreen('results');
    }
  };

  const handleMissionComplete = (result: MissionResult, note: NotebookEntry) => {
    const prevResult = gameState.missionResults[result.missionId];
    // Prevent farming XP endlessly on replay; award full XP first time, or higher delta on replay
    const xpGain = prevResult ? Math.max(0, result.xpEarned - prevResult.xpEarned) : result.xpEarned;

    const updatedNotebook = [
      ...gameState.notebook.filter((n) => n.missionId !== note.missionId),
      note,
    ];

    const nextState: GameState = {
      ...gameState,
      xp: gameState.xp + xpGain,
      missionResults: {
        ...gameState.missionResults,
        [result.missionId]: result,
      },
      decisions: {
        ...gameState.decisions,
        [result.missionId]: result.decisionId,
      },
      notebook: updatedNotebook,
    };

    setGameState(nextState);

    if (nextState.player) {
      const missionCfg = getMissionById(result.missionId);
      const payload = buildMissionTelemetry(
        nextState.player,
        `Misi ${missionCfg.id} - ${missionCfg.energyType}`,
        result,
      );
      enqueueAndSendTelemetry(payload).catch(() => {});
      syncSessionToFirestore(nextState).catch(() => {});
      syncMissionToFirestore(nextState.player.sessionId, result).catch(() => {});
    }

    setScreen('map');
  };

  const handleResetGame = () => {
    soundEngine.playClick();
    const fresh = clearPlayerProgress();
    setGameState({
      ...fresh,
      soundEnabled: gameState.soundEnabled,
      graphicsMode: gameState.graphicsMode,
    });
    setScreen('home');
  };

  return (
    <GraphicsModeContext.Provider value={gameState.graphicsMode}>
      <div className="energenz-bg flex min-h-screen flex-col pt-[52px] sm:pt-[64px] text-slate-100">
        <AppHeader
          xp={gameState.xp}
          notebookCount={gameState.notebook.length}
          soundEnabled={gameState.soundEnabled}
          graphicsMode={gameState.graphicsMode}
          currentScreen={screen}
          onGoHome={() => {
            soundEngine.playClick();
            setScreen('home');
          }}
          onOpenDictionary={() => {
            soundEngine.playClick();
            setDictionaryQuery('');
            setShowDictionary(true);
          }}
          onOpenNotebook={() => {
            soundEngine.playClick();
            setShowNotebook(true);
          }}
          onToggleSound={() => {
            setGameState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
          }}
          onToggleGraphicsMode={() => {
            soundEngine.playClick();
            setGameState((prev) => ({
              ...prev,
              graphicsMode: prev.graphicsMode === '3d' ? '2d' : '3d',
            }));
          }}
          onOpenTeacherModal={() => {
            soundEngine.playClick();
            setShowTeacherModal(true);
          }}
        />

      {screen === 'home' && (
        <HomeScreen
          hasStarted={Boolean(gameState.player)}
          completedCount={completedCount}
          labUnlocked={labUnlocked}
          onStartExpedition={handleStartExpedition}
          onOpenHowToPlay={() => {
            soundEngine.playClick();
            setShowHowToPlay(true);
          }}
          onOpenObjectives={() => {
            soundEngine.playClick();
            setShowObjectives(true);
          }}
          onOpenLab={() => {
            if (!labUnlocked) return;
            soundEngine.playClick();
            setScreen('lab');
          }}
        />
      )}

      {screen === 'player' && (
        <PlayerFormScreen
          initialPlayer={gameState.player}
          researchMode={researchMode}
          onSubmit={handlePlayerSubmit}
          onSkip={handlePlayerSkip}
        />
      )}

      {screen === 'pretest' && gameState.player && (
        <QuizScreen
          testType="pre"
          sessionId={gameState.player.sessionId}
          playerName={gameState.player.name}
          onComplete={handleTestComplete}
        />
      )}

      {screen === 'map' && gameState.player && (
        <MapScreen
          gameState={gameState}
          consequences={consequences}
          onSelectMission={(id) => {
            soundEngine.playClick();
            setActiveMissionId(id);
            setScreen('mission');
          }}
          onOpenPostTest={() => {
            soundEngine.playClick();
            setScreen('posttest');
          }}
          onOpenResults={() => {
            soundEngine.playClick();
            setScreen('results');
          }}
          onOpenLab={() => {
            if (!labUnlocked) return;
            soundEngine.playClick();
            setScreen('lab');
          }}
          onResetGame={handleResetGame}
        />
      )}

      {screen === 'mission' && (
        <MissionScreen
          key={activeMissionId}
          missionId={activeMissionId}
          consequences={consequences}
          onBackToMap={() => setScreen('map')}
          onOpenTerm={(termQuery) => {
            soundEngine.playClick();
            setDictionaryQuery(termQuery);
            setShowDictionary(true);
          }}
          onCompleteMission={handleMissionComplete}
        />
      )}

      {screen === 'posttest' && gameState.player && (
        <QuizScreen
          testType="post"
          sessionId={gameState.player.sessionId}
          playerName={gameState.player.name}
          onComplete={handleTestComplete}
        />
      )}

      {screen === 'results' && (
        <ResultsScreen
          gameState={gameState}
          consequences={consequences}
          onOpenMap={() => setScreen('map')}
          onOpenLab={() => setScreen('lab')}
        />
      )}

      {screen === 'lab' && (
        <LabScreen consequences={consequences} onBackToMap={() => setScreen('map')} />
      )}

      {/* Support Modals & Side Drawer */}
      {showHowToPlay && (
        <HowToPlayModal
          onClose={() => {
            setShowHowToPlay(false);
            setGameState((prev) => ({ ...prev, tutorialSeen: true }));
          }}
        />
      )}
      {showObjectives && <ObjectivesModal onClose={() => setShowObjectives(false)} />}
      {showDictionary && (
        <DictionaryModal
          key={dictionaryQuery || 'all'}
          initialQuery={dictionaryQuery}
          onClose={() => {
            setShowDictionary(false);
            setDictionaryQuery('');
          }}
        />
      )}
      {showNotebook && (
        <NotebookDrawer
          player={gameState.player}
          entries={gameState.notebook}
          onEditIdentity={() => {
            soundEngine.playClick();
            setShowEditIdentity(true);
          }}
          onClearIdentity={handleClearIdentity}
          onClose={() => setShowNotebook(false)}
        />
      )}
      {showEditIdentity && (
        <PlayerFormScreen
          initialPlayer={gameState.player}
          isModal
          onSubmit={handlePlayerSubmit}
          onSkip={() => {
            soundEngine.playClick();
            setShowEditIdentity(false);
          }}
        />
      )}
      {showTeacherModal && (
        <TeacherDataModal
          firebaseUser={firebaseUser}
          workspaceToken={workspaceToken}
          isCheckingAuth={isCheckingWorkspaceAuth}
          isSigningIn={isWorkspaceSigningIn}
          authNotice={workspaceAuthNotice}
          researchMode={researchMode}
          onToggleResearchMode={(enabled) => {
            soundEngine.playClick();
            persistResearchMode(enabled);
            setResearchMode(enabled);
          }}
          onSignIn={async () => {
            setIsWorkspaceSigningIn(true);
            setWorkspaceAuthNotice(null);
            try {
              const { user, accessToken } = await signInWithGoogle();
              setFirebaseUser(user);
              setWorkspaceToken(accessToken);
            } catch (err) {
              console.error('Google Workspace sign-in failed:', err);
              setWorkspaceAuthNotice(
                'Login Google dibatalkan atau pop-up diblokir. Izinkan pop-up browser lalu coba lagi.',
              );
            } finally {
              setIsWorkspaceSigningIn(false);
            }
          }}
          onSignOut={async () => {
            await signOutGoogle();
            setFirebaseUser(null);
            setWorkspaceToken(null);
            setWorkspaceAuthNotice(null);
          }}
          onTokenExpired={(message) => {
            clearWorkspaceAccessToken();
            setWorkspaceToken(null);
            setWorkspaceAuthNotice(message);
          }}
          onClose={() => setShowTeacherModal(false)}
        />
      )}
      </div>
    </GraphicsModeContext.Provider>
  );
}
