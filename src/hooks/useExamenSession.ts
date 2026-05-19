import { useMemo, useState } from "react";

import type { ExamenQuestion, ExamenResponse, SinType } from "@/types";

const createEmptyResponse = (question: ExamenQuestion): ExamenResponse => ({
  questionId: question.id,
  questionText: question.question_text,
  category: question.category,
  confessionPhrase: question.confession_phrase,
  defaultType: question.default_type,
  type: null,
  count: 1,
});

export const useExamenSession = (questions: ExamenQuestion[]) => {
  const [responses, setResponses] = useState<ExamenResponse[]>(questions.map(createEmptyResponse));
  const [currentIndex, setCurrentIndex] = useState(0);

  const currentQuestion = useMemo(() => questions[currentIndex], [questions, currentIndex]);

  const updateResponse = (index: number, patch: Partial<ExamenResponse>) => {
    setResponses((current) => {
      const next = [...current];
      next[index] = { ...next[index], ...patch };
      return next;
    });
  };

  const flagSin = (type: SinType, count: number) => {
    updateResponse(currentIndex, { type, count });
  };

  const goNext = () => {
    setCurrentIndex((value) => Math.min(value + 1, questions.length - 1));
  };

  const goPrev = () => {
    setCurrentIndex((value) => Math.max(value - 1, 0));
  };

  const reset = () => {
    setResponses(questions.map(createEmptyResponse));
    setCurrentIndex(0);
  };

  return {
    responses,
    currentIndex,
    currentQuestion,
    setCurrentIndex,
    updateResponse,
    flagSin,
    goNext,
    goPrev,
    reset,
  };
};