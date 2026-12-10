"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { EMPTY_STORE_STATE } from "@/data/sampleLearners";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  LearnerRepository,
  SupabaseStorageAdapter,
  type StorageAdapter,
} from "@/services/storage";
import type {
  AccessibilitySettings,
  GameId,
  LearnerProfile,
  LearnerStoreState,
  LevelUpEvent,
  ModuleId,
  SessionRecord,
} from "@/types";
import { compressAvatarImage } from "@/utils/imageCompression";

export interface AuthUserSummary {
  id: string;
  email: string;
}

export function useLearnerStore(adapter?: StorageAdapter) {
  const storageAdapter = useMemo(
    () => adapter ?? new SupabaseStorageAdapter(),
    [adapter]
  );

  const repository = useMemo(
    () => new LearnerRepository(storageAdapter),
    [storageAdapter]
  );

  const [state, setState] = useState<LearnerStoreState>(EMPTY_STORE_STATE);
  const [isReady, setIsReady] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUserSummary | null>(null);
  const [pendingLevelUp, setPendingLevelUp] = useState<LevelUpEvent | null>(
    null
  );

  const cloudConfigured = isSupabaseConfigured();

  const reloadStore = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        setAuthUser({
          id: data.user.id,
          email: data.user.email || "learner",
        });
      } else {
        setAuthUser(null);
        setState(EMPTY_STORE_STATE);
        setIsReady(true);
        return;
      }
    }

    const loaded = await repository.loadState();
    setState(loaded);
    setIsReady(true);
  }, [repository]);

  useEffect(() => {
    let active = true;

    const loadInitial = async () => {
      const supabase = getSupabaseClient();
      if (supabase) {
        const { data } = await supabase.auth.getUser();
        if (!active) return;
        if (data.user) {
          setAuthUser({
            id: data.user.id,
            email: data.user.email || "learner",
          });
        } else {
          setAuthUser(null);
          setState(EMPTY_STORE_STATE);
          setIsReady(true);
          return;
        }
      }

      const loaded = await repository.loadState();
      if (!active) return;
      setState(loaded);
      setIsReady(true);
    };

    void loadInitial();

    const supabase = getSupabaseClient();
    if (!supabase) return;

    const { data: subscription } = supabase.auth.onAuthStateChange(() => {
      if (active) {
        void reloadStore();
      }
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, [reloadStore, repository]);

  const activeLearner: LearnerProfile | null = state.learners[0] ?? null;

  const createPersonalProfile = useCallback(
    async (input: {
      name: string;
      avatarUrl?: string;
      supportNote?: string;
      settings?: Partial<AccessibilitySettings>;
      enabledModules?: ModuleId[];
    }) => {
      const next = await repository.createOrInitPersonalProfile({
        userId: authUser?.id,
        ...input,
      });
      setState(next);
      return next;
    },
    [authUser?.id, repository]
  );

  const updateSettings = useCallback(
    async (learnerId: string, patch: Partial<AccessibilitySettings>) => {
      const next = await repository.updateLearnerSettings(learnerId, patch);
      setState(next);
    },
    [repository]
  );

  const updateLearnerProfile = useCallback(
    async (
      learnerId: string,
      patch: Partial<
        Pick<
          LearnerProfile,
          "name" | "avatarUrl" | "supportNote" | "academicSemester"
        >
      >
    ) => {
      const next = await repository.updateLearnerProfile(learnerId, patch);
      setState(next);
    },
    [repository]
  );

  const updateEnabledModules = useCallback(
    async (learnerId: string, enabledModules: ModuleId[]) => {
      const next = await repository.updateEnabledModules(
        learnerId,
        enabledModules
      );
      setState(next);
    },
    [repository]
  );

  const recordCompletedQuestion = useCallback(
    async (learnerId: string, questionId: string) => {
      const res = await repository.recordCompletedQuestion(
        learnerId,
        questionId
      );
      setState(res.state);
      if (res.levelUpEvent) {
        setPendingLevelUp(res.levelUpEvent);
      }
    },
    [repository]
  );

  const recordCompletedVideo = useCallback(
    async (learnerId: string, videoId: string) => {
      const next = await repository.recordCompletedVideo(learnerId, videoId);
      setState(next);
    },
    [repository]
  );

  const recordGameResult = useCallback(
    async (
      learnerId: string,
      gameId: GameId,
      score: number,
      starsEarned = 1
    ) => {
      const next = await repository.recordGameResult(
        learnerId,
        gameId,
        score,
        starsEarned
      );
      setState(next);
    },
    [repository]
  );

  const toggleVideoModeration = useCallback(
    async (learnerId: string, videoId: string, action: "pin" | "hide") => {
      const next = await repository.toggleVideoModeration(
        learnerId,
        videoId,
        action
      );
      setState(next);
    },
    [repository]
  );

  const saveInProgressQueueStep = useCallback(
    async (
      learnerId: string,
      stepIndex: number,
      answers: Record<string, string>
    ) => {
      const next = await repository.saveInProgressQueueStep(
        learnerId,
        stepIndex,
        answers
      );
      setState(next);
    },
    [repository]
  );

  const recordSession = useCallback(
    async (
      learnerId: string,
      session: SessionRecord,
      completedQuestionIds: string[] = []
    ) => {
      const res = await repository.recordSession(
        learnerId,
        session,
        completedQuestionIds
      );
      setState(res.state);
      if (res.levelUpEvent) {
        setPendingLevelUp(res.levelUpEvent);
      }
    },
    [repository]
  );

  const uploadLearnerAvatar = useCallback(
    async (learnerId: string, file: File): Promise<string> => {
      const compressed = await compressAvatarImage(file, 480, 0.82);
      let finalUrl = compressed.dataUrl;
      if (storageAdapter instanceof SupabaseStorageAdapter) {
        finalUrl = await storageAdapter.uploadAvatar(
          learnerId,
          compressed.blob,
          compressed.dataUrl
        );
      }
      if (finalUrl) {
        const next = await repository.updateLearnerProfile(learnerId, {
          avatarUrl: finalUrl,
        });
        setState(next);
      }
      return finalUrl;
    },
    [repository, storageAdapter]
  );

  const resetProgress = useCallback(async () => {
    if (!activeLearner) return;
    const next = await repository.resetProfileProgress(activeLearner.id);
    setState(next);
    setPendingLevelUp(null);
  }, [activeLearner, repository]);

  const signOut = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setAuthUser(null);
    setState(EMPTY_STORE_STATE);
    setPendingLevelUp(null);
  }, []);

  return {
    state,
    isReady,
    cloudConfigured,
    authUser,
    activeLearner,
    learners: state.learners,
    educatorPin: state.educatorPin,
    pendingLevelUp,
    clearPendingLevelUp: () => setPendingLevelUp(null),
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
  };
}
