import bank from "@/data/examenBank.json";

import type { ExamenCategory, ExamenQuestion } from "@/types";

type RawQuestion = {
  id: string;
  question_text: string;
  default_type: "mortal" | "venial";
  confession_phrase: string;
};

type RawCategory = {
  id: string;
  title: string;
  description?: string;
  questions: RawQuestion[];
};

type RawBank = {
  indulgenceWindowDays: number;
  categories: RawCategory[];
};

const typedBank = bank as RawBank;

export const indulgenceWindowDays = typedBank.indulgenceWindowDays ?? 20;

export const examenCategories: ExamenCategory[] = typedBank.categories.map((category) => ({
  id: category.id,
  title: category.title,
  description: category.description,
  questions: category.questions.map((question) => ({
    id: question.id,
    category: category.title,
    question_text: question.question_text,
    default_type: question.default_type,
    confession_phrase: question.confession_phrase,
  })),
}));

export const examenQuestions: ExamenQuestion[] = examenCategories.flatMap((category) => category.questions);

export const findQuestionById = (questionId: string) => examenQuestions.find((question) => question.id === questionId);
