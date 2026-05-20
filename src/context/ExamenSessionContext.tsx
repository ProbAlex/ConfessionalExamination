import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";

import { examenQuestions } from "@/data/examenBank";
import { clearExamenDraft, loadExamenDraft, loadExamenHistory, saveExamenDraft, saveExamenHistory } from "@/services/domain";
import type { ExamenQuestion, ExamenResponse, ExamenSessionRecord, SinType } from "@/types";

type ExamenSessionValue = {
  questions: ExamenQuestion[];
  responses: Record<string, ExamenResponse>;
  currentIndex: number;
  setCurrentIndex: (index: number) => void;
  resetSession: () => void;
  setResponseType: (questionId: string, type: SinType | null) => void;
  setResponseCount: (questionId: string, count: number) => void;
  saveDraft: () => Promise<void>;
  saveCompleted: () => Promise<void>;
  hasDraft: boolean;
  resumeDraft: () => Promise<void>;
};

const initialResponses: Record<string, ExamenResponse> = Object.fromEntries(
  examenQuestions.map((question) => [
    question.id,
    {
      questionId: question.id,
      questionText: question.question_text,
      category: question.category,
      confessionPhrase: question.confession_phrase,
      defaultType: question.default_type,
      type: null,
      count: 1,
    },
  ]),
);

const ExamenSessionContext = createContext<ExamenSessionValue | null>(null);

export const ExamenSessionProvider = ({ children }: { children: ReactNode }) => {
  const [responses, setResponses] = useState<Record<string, ExamenResponse>>(initialResponses);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hasDraft, setHasDraft] = useState(false);

  // Check for a persisted draft once on provider mount.
  useEffect(() => {
    void loadExamenDraft().then((draft) => setHasDraft(draft !== null));
  }, []);

  const resetSession = () => {
    setResponses(initialResponses);
    setCurrentIndex(0);
  };

  const setResponseType = (questionId: string, type: SinType | null) => {
    setResponses((current) => ({
      ...current,
      [questionId]: { ...current[questionId], type },
    }));
  };

  const setResponseCount = (questionId: string, count: number) => {
    setResponses((current) => ({
      ...current,
      [questionId]: { ...current[questionId], count: Math.max(1, count) },
    }));
  };

  // writeHistory closes over `responses`; kept outside useMemo so it always
  // has the latest snapshot when deps change.
  const writeHistory = async (savedAsDraft: boolean) => {
    const history = await loadExamenHistory();
    const record: ExamenSessionRecord = {
      id: `${Date.now()}`,
      startedAt: history[0]?.startedAt ?? new Date().toISOString(),
      completedAt: savedAsDraft ? undefined : new Date().toISOString(),
      responses: Object.values(responses),
      savedAsDraft,
    };
    await saveExamenHistory([record, ...history]);
  };

  const value = useMemo<ExamenSessionValue>(
    () => ({
      questions: examenQuestions,
      responses,
      currentIndex,
      hasDraft,
      setCurrentIndex,
      resetSession,
      setResponseType,
      setResponseCount,
      /** Persists current responses as a draft and records to history. */
      saveDraft: async () => {
        await saveExamenDraft(responses);
        await writeHistory(true);
        setHasDraft(true);
      },
      /** Loads the saved draft into the session; clears it from storage. */
      resumeDraft: async () => {
        const draft = await loadExamenDraft();
        if (draft) {
          // Merge over initialResponses so questions added since the draft
          // are still present with default values.
          setResponses({ ...initialResponses, ...draft });
        }
        await clearExamenDraft();
        setHasDraft(false);
      },
      /** Finalises the session: writes history and removes any draft. */
      saveCompleted: async () => {
        await writeHistory(false);
        await clearExamenDraft();
        setHasDraft(false);
      },
    }),
    [currentIndex, responses, hasDraft],
  );

  return <ExamenSessionContext.Provider value={value}>{children}</ExamenSessionContext.Provider>;
};

export const useExamenSessionContext = () => {
  const context = useContext(ExamenSessionContext);

  if (!context) {
    throw new Error("useExamenSessionContext must be used within ExamenSessionProvider");
  }

  return context;
};