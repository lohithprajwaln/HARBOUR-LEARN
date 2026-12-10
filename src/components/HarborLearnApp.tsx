"use client";

import React, { useCallback, useMemo, useState } from "react";
import { ComfortDrawer } from "@/components/accessibility/ComfortDrawer";
import { AuthGateView } from "@/components/auth/AuthGateView";
import { CloudSyncModal } from "@/components/auth/CloudSyncModal";
import { EducatorDashboard } from "@/components/educator/EducatorDashboard";
import { EducatorGateModal } from "@/components/educator/EducatorGateModal";
import { GamesHub } from "@/components/games/GamesHub";
import { MobileGlassDock } from "@/components/layout/MobileGlassDock";
import { TopNavBar, type AppView } from "@/components/layout/TopNavBar";
import { ActivityWorkspace } from "@/components/learning/ActivityWorkspace";
import { HeroDashboard } from "@/components/learning/HeroDashboard";
import { LevelUpOverlay } from "@/components/learning/LevelUpOverlay";
import { StudyLessonsSection } from "@/components/learning/StudyLessonsSection";
import { SupportTeamSection } from "@/components/learning/SupportTeamSection";
import { MyProfileView } from "@/components/profiles/MyProfileView";
import { PersonalOnboardingView } from "@/components/profiles/PersonalOnboardingView";
import { LiquidLoadingScreen } from "@/components/ui/LiquidLoadingScreen";
import { DEFAULT_ACCESSIBILITY_SETTINGS } from "@/types";
import {
  useAccessibility,
  useLearnerStore,
  useTextToSpeech,
} from "@/hooks";
import { buildDailyUnseenLesson } from "@/services/curriculum/dailyEngine";
import { getLessonsForLevelAndSemester } from "@/services/curriculum/progressionEngine";
import { getCurrentQueueItem } from "@/services/curriculum/queueEngine";
import type { Lesson, ModuleId, SessionRecord, SupportGuide } from "@/types";

interface HarborLearnAppProps {
  skipSplash?: boolean;
}

export function HarborLearnApp({ skipSplash = false }: HarborLearnAppProps) {
  const {
    isReady,
    cloudConfigured,
    authUser,
    activeLearner,
    educatorPin,
    pendingLevelUp,
    clearPendingLevelUp,
    reloadStore,
    createPersonalProfile,
    updateSettings,
    updateLearnerProfile,
    updateEnabledModules,
    recordCompletedQuestion,
    recordCompletedVideo,
    recordGameResult,
    toggleVideoModeration,
    saveInProgressQueueStep,
    recordSession,
    uploadLearnerAvatar,
    resetProgress,
    signOut,
  } = useLearnerStore();

  const effectiveSettings =
    activeLearner?.settings ?? DEFAULT_ACCESSIBILITY_SETTINGS;

  useAccessibility(effectiveSettings);

  const tts = useTextToSpeech(
    effectiveSettings.speechRate,
    effectiveSettings.speechPitch,
    effectiveSettings.activeVoiceGender ?? "female"
  );

  const [showSplash, setShowSplash] = useState(!skipSplash);
  const [currentView, setCurrentView] = useState<AppView>("home");
  const [selectedModuleId, setSelectedModuleId] =
    useState<ModuleId>("communication");
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [activeLessonInitialStep, setActiveLessonInitialStep] = useState(0);
  const [videoTopicLesson, setVideoTopicLesson] = useState<Lesson | null>(null);

  const [isComfortOpen, setIsComfortOpen] = useState(false);
  const [isGateOpen, setIsGateOpen] = useState(false);
  const [isCloudSyncOpen, setIsCloudSyncOpen] = useState(false);
  const [helpSignal, setHelpSignal] = useState(0);

  const unlockedLessons = useMemo(() => {
    if (!activeLearner) return [];
    return getLessonsForLevelAndSemester(
      activeLearner.currentLevel,
      activeLearner.currentSemester,
      activeLearner.enabledModules
    );
  }, [activeLearner]);

  const dailyPlan = useMemo(() => {
    if (!activeLearner) return null;
    return buildDailyUnseenLesson(activeLearner, 4);
  }, [activeLearner]);

  const activeVideoTopic =
    videoTopicLesson ?? activeLesson ?? unlockedLessons[0] ?? null;

  const handleNavigate = useCallback(
    (view: AppView) => {
      tts.stop();
      if (view === "educator") {
        setIsGateOpen(true);
        return;
      }
      if (view === "learn" && activeLearner) {
        if (!activeLesson) {
          const currentItem = getCurrentQueueItem(activeLearner.semesterQueue);
          const nextLesson =
            unlockedLessons.find((l) => l.id === currentItem?.lessonId) ??
            dailyPlan?.lesson ??
            unlockedLessons[0] ??
            null;
          setActiveLesson(nextLesson);
          setActiveLessonInitialStep(
            nextLesson ? activeLearner.semesterQueue.inProgressStepIndex ?? 0 : 0
          );
        }
        setCurrentView("learn");
        return;
      }
      setCurrentView(view);
    },
    [activeLearner, activeLesson, dailyPlan, tts, unlockedLessons]
  );

  const handleStartTodaySession = useCallback(() => {
    if (!dailyPlan) return;
    tts.stop();
    setActiveLesson(dailyPlan.lesson);
    setActiveLessonInitialStep(0);
    setCurrentView("learn");
  }, [dailyPlan, tts]);

  const handleResumeQueueLesson = useCallback(() => {
    if (!activeLearner) return;
    const currentItem = getCurrentQueueItem(activeLearner.semesterQueue);
    const lesson =
      unlockedLessons.find((l) => l.id === currentItem?.lessonId) ?? null;
    if (!lesson) {
      handleStartTodaySession();
      return;
    }
    tts.stop();
    setActiveLesson(lesson);
    setActiveLessonInitialStep(
      activeLearner.semesterQueue.inProgressStepIndex ?? 0
    );
    setCurrentView("learn");
  }, [activeLearner, handleStartTodaySession, tts, unlockedLessons]);

  const handleOpenLessonVideo = useCallback(
    (lesson: Lesson) => {
      tts.stop();
      setVideoTopicLesson(lesson);
      setCurrentView("videos");
    },
    [tts]
  );

  const handleStartLesson = useCallback(
    (lesson: Lesson) => {
      tts.stop();
      setActiveLesson(lesson);
      setActiveLessonInitialStep(0);
      setCurrentView("learn");
    },
    [tts]
  );

  const handleHelpRepeat = useCallback(() => {
    if (!activeLearner) return;
    if (currentView === "learn" && activeLesson) {
      setHelpSignal((c) => c + 1);
      return;
    }
    if (currentView === "games") {
      tts.speak("Pick a calm game below.", {
        rate: effectiveSettings.speechRate,
        pitch: effectiveSettings.speechPitch,
        gender: effectiveSettings.activeVoiceGender,
      });
      return;
    }
    if (currentView === "videos" && activeVideoTopic) {
      tts.speak(`Watch ${activeVideoTopic.title}, then tap Ready to Practice.`, {
        rate: effectiveSettings.speechRate,
        pitch: effectiveSettings.speechPitch,
        gender: effectiveSettings.activeVoiceGender,
      });
      return;
    }
    tts.speak(
      `Hi ${activeLearner.name}. Tap Start Practice.`,
      {
        id: "hero-greeting",
        rate: effectiveSettings.speechRate,
        pitch: effectiveSettings.speechPitch,
        gender: effectiveSettings.activeVoiceGender,
      }
    );
  }, [
    activeLearner,
    activeLesson,
    activeVideoTopic,
    currentView,
    effectiveSettings.activeVoiceGender,
    effectiveSettings.speechPitch,
    effectiveSettings.speechRate,
    tts,
  ]);

  const handleTestGuideVoice = useCallback(
    (guide: SupportGuide) => {
      if (!activeLearner) return;
      void updateSettings(activeLearner.id, {
        activeGuideId: guide.id,
        activeVoiceGender: guide.voiceGender,
        speechRate: guide.voiceRate,
        speechPitch: guide.voicePitch,
      });
      tts.speak(guide.sampleGreeting, {
        rate: guide.voiceRate,
        pitch: guide.voicePitch,
        gender: guide.voiceGender,
      });
    },
    [activeLearner, tts, updateSettings]
  );

  const handleAssignFocus = useCallback(
    (guide: SupportGuide, moduleId: ModuleId) => {
      if (!activeLearner) return;
      void updateSettings(activeLearner.id, {
        activeGuideId: guide.id,
        activeVoiceGender: guide.voiceGender,
        speechRate: guide.voiceRate,
        speechPitch: guide.voicePitch,
      });
      setSelectedModuleId(moduleId);
      setCurrentView("home");
    },
    [activeLearner, updateSettings]
  );

  const handleCompleteSession = useCallback(
    (record: SessionRecord, completedQuestionIds: string[]) => {
      if (!activeLearner) return;
      void recordSession(activeLearner.id, record, completedQuestionIds);
    },
    [activeLearner, recordSession]
  );

  if (showSplash) {
    return (
      <div className="flex min-h-[100dvh] w-full max-w-full overflow-x-hidden flex-col bg-[var(--bg-app)] text-[var(--text-primary)]">
        <LiquidLoadingScreen
          reducedMotion={effectiveSettings.reducedMotion}
          onFinished={() => setShowSplash(false)}
        />
      </div>
    );
  }

  const needsAuth =
    isReady &&
    ((cloudConfigured && !authUser) || (!cloudConfigured && !activeLearner));

  if (needsAuth) {
    return (
      <div className="flex min-h-[100dvh] w-full max-w-full overflow-x-hidden flex-col bg-[var(--bg-app)] text-[var(--text-primary)]">
        <AuthGateView
          onAuthenticated={() => void reloadStore()}
          onLocalGuestStart={(name) => {
            void createPersonalProfile({ name });
          }}
        />
      </div>
    );
  }

  if (isReady && !activeLearner) {
    return (
      <div className="flex min-h-[100dvh] w-full max-w-full overflow-x-hidden flex-col bg-[var(--bg-app)] text-[var(--text-primary)]">
        <PersonalOnboardingView
          email={authUser?.email}
          onCompleteSetup={async (payload) => {
            const nextState = await createPersonalProfile({
              name: payload.name,
              avatarUrl: payload.avatarUrl,
              settings: payload.settings,
            });
            const created = nextState.learners[0];
            if (payload.avatarFile && created) {
              await uploadLearnerAvatar(created.id, payload.avatarFile);
            }
            setCurrentView("home");
          }}
        />
      </div>
    );
  }

  if (!activeLearner) {
    return (
      <div className="flex min-h-[100dvh] w-full max-w-full overflow-x-hidden flex-col items-center justify-center bg-[var(--bg-app)] text-[var(--text-primary)]">
        <p className="text-base font-semibold">Loading studio...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-[100dvh] w-full max-w-full overflow-x-hidden box-border flex-col bg-[var(--bg-app)] text-[var(--text-primary)]">
      <TopNavBar
        activeLearner={activeLearner}
        currentView={currentView}
        isComfortOpen={isComfortOpen}
        onNavigate={handleNavigate}
        onStartTodaySession={handleStartTodaySession}
        onHelpRepeat={handleHelpRepeat}
        onToggleComfort={() => setIsComfortOpen((prev) => !prev)}
      />

      {currentView === "home" && dailyPlan && (
        <main className="mx-auto flex w-full max-w-6xl box-border flex-1 flex-col gap-10 px-4 py-6 pb-28 md:pb-12 sm:px-6">
          <HeroDashboard
            activeLearner={activeLearner}
            cloudConfigured={cloudConfigured}
            selectedModuleId={selectedModuleId}
            unseenRemaining={dailyPlan.unseenRemaining}
            isReviewCycle={dailyPlan.isReviewCycle}
            onSelectModule={(modId) => setSelectedModuleId(modId)}
            onStartDailySession={handleStartTodaySession}
            onResumeQueueLesson={handleResumeQueueLesson}
            onWatchLessonVideo={handleOpenLessonVideo}
            onStartLesson={handleStartLesson}
            onSpeakText={(text, id) =>
              tts.speak(text, {
                id,
                rate: activeLearner.settings.speechRate,
                pitch: activeLearner.settings.speechPitch,
                gender: activeLearner.settings.activeVoiceGender,
              })
            }
          />

          <SupportTeamSection
            activeGuideId={activeLearner.settings.activeGuideId}
            onTestGuideVoice={handleTestGuideVoice}
            onAssignFocus={handleAssignFocus}
          />
        </main>
      )}

      {currentView === "games" && (
        <main className="mx-auto flex w-full max-w-5xl box-border flex-1 flex-col gap-6 px-4 py-6 pb-28 md:pb-12 sm:px-6">
          <GamesHub
            learner={activeLearner}
            onSpeak={(text) =>
              tts.speak(text, {
                rate: activeLearner.settings.speechRate,
                pitch: activeLearner.settings.speechPitch,
                gender: activeLearner.settings.activeVoiceGender,
              })
            }
            onRecordGameResult={(gameId, score, stars) =>
              void recordGameResult(activeLearner.id, gameId, score, stars)
            }
          />
        </main>
      )}

      {currentView === "videos" && activeVideoTopic && (
        <main className="mx-auto flex w-full max-w-5xl box-border flex-1 flex-col gap-5 px-4 py-6 pb-28 md:pb-12 sm:px-6">
          <div>
            <h1 className="font-editorial text-3xl font-semibold text-[var(--text-primary)]">
              Level {activeLearner.currentLevel}{" "}
              <span className="italic text-[var(--accent)]">Study</span>{" "}
              Videos
            </h1>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Choose unlocked topic"
          >
            {unlockedLessons.map((lesson) => {
              const selected = activeVideoTopic.id === lesson.id;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setVideoTopicLesson(lesson)}
                  aria-pressed={selected}
                  className={`min-h-[48px] rounded-full border px-4 py-2 text-sm font-bold cursor-pointer ${
                    selected
                      ? "border-[var(--accent)] bg-[var(--emerald-deep)] text-white"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  {lesson.title}
                </button>
              );
            })}
          </div>

          <StudyLessonsSection
            topicId={activeVideoTopic.id}
            topicTitle={activeVideoTopic.title}
            moduleId={activeVideoTopic.moduleId}
            learner={activeLearner}
            autoOpenFirst
            onMarkWatched={(youtubeId) =>
              void recordCompletedVideo(activeLearner.id, youtubeId)
            }
            onReadyToPractice={() => handleStartLesson(activeVideoTopic)}
            onReadTitle={(title) =>
              tts.speak(title, {
                rate: activeLearner.settings.speechRate,
                pitch: activeLearner.settings.speechPitch,
                gender: activeLearner.settings.activeVoiceGender,
              })
            }
          />
        </main>
      )}

      {currentView === "learn" && activeLesson && (
        <ActivityWorkspace
          key={`${activeLearner.id}-${activeLesson.id}`}
          lesson={activeLesson}
          learner={activeLearner}
          tts={tts}
          helpSignal={helpSignal}
          initialStepIndex={activeLessonInitialStep}
          onQuestionCompleted={(qId) =>
            void recordCompletedQuestion(activeLearner.id, qId)
          }
          onStepProgress={(stepIdx, answers) =>
            void saveInProgressQueueStep(activeLearner.id, stepIdx, answers)
          }
          onOpenStudyVideo={() => handleOpenLessonVideo(activeLesson)}
          onCompleteSession={handleCompleteSession}
          onReturnHome={() => handleNavigate("home")}
        />
      )}

      {currentView === "profiles" && (
        <MyProfileView
          learner={activeLearner}
          email={authUser?.email}
          cloudConfigured={cloudConfigured}
          onUpdateProfile={(id, patch) => void updateLearnerProfile(id, patch)}
          onUploadAvatar={uploadLearnerAvatar}
          onSignOut={() => void signOut()}
        />
      )}

      {currentView === "educator" && (
        <EducatorDashboard
          learner={activeLearner}
          onUpdateSettings={(id, patch) => void updateSettings(id, patch)}
          onUpdateProfile={(id, patch) => void updateLearnerProfile(id, patch)}
          onUploadAvatar={uploadLearnerAvatar}
          onUpdateEnabledModules={(id, modules) =>
            void updateEnabledModules(id, modules)
          }
          onToggleVideoModeration={(id, youtubeId, action) =>
            void toggleVideoModeration(id, youtubeId, action)
          }
          onResetProgress={() => void resetProgress()}
          onExit={() => handleNavigate("home")}
        />
      )}

      <MobileGlassDock currentView={currentView} onNavigate={handleNavigate} />

      {isComfortOpen && (
        <ComfortDrawer
          settings={activeLearner.settings}
          cloudConnected={Boolean(cloudConfigured && authUser)}
          inEducatorMode={currentView === "educator"}
          onUpdate={(patch) => void updateSettings(activeLearner.id, patch)}
          onTestVoice={() =>
            tts.speak(
              `Hello ${activeLearner.name}. Calm voice active.`,
              {
                rate: activeLearner.settings.speechRate,
                pitch: activeLearner.settings.speechPitch,
                gender: activeLearner.settings.activeVoiceGender,
              }
            )
          }
          onOpenCloudSync={() => setIsCloudSyncOpen(true)}
          onOpenEducator={() => setIsGateOpen(true)}
          onExitEducator={() => handleNavigate("home")}
          onClose={() => setIsComfortOpen(false)}
        />
      )}

      {pendingLevelUp && (
        <LevelUpOverlay
          learnerName={activeLearner.name}
          event={pendingLevelUp}
          reducedMotion={activeLearner.settings.reducedMotion}
          onSpeakCongratulations={(msg) =>
            tts.speak(msg, {
              rate: activeLearner.settings.speechRate,
              pitch: activeLearner.settings.speechPitch,
              gender: activeLearner.settings.activeVoiceGender,
            })
          }
          onContinue={() => {
            clearPendingLevelUp();
            setActiveLesson(null);
            setVideoTopicLesson(null);
            setCurrentView("home");
          }}
        />
      )}

      {isGateOpen && (
        <EducatorGateModal
          expectedPin={educatorPin}
          onUnlock={() => {
            setIsGateOpen(false);
            setIsComfortOpen(false);
            tts.stop();
            setCurrentView("educator");
          }}
          onCancel={() => setIsGateOpen(false)}
        />
      )}

      {isCloudSyncOpen && (
        <CloudSyncModal
          onAuthChanged={() => void reloadStore()}
          onClose={() => setIsCloudSyncOpen(false)}
        />
      )}
    </div>
  );
}
