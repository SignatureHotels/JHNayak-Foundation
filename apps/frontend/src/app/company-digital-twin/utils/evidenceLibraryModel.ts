import {
  TwinCompanySuggestedQuestion,
  TwinTruthSearchResult,
} from '@ef-workspace/shared-utility';

export const formatEvidenceTitle = (result: TwinTruthSearchResult) => {
  const parts = [result.subject_name, result.predicate, result.object_text].filter(
    (value): value is string => !!value?.trim()
  );

  if (!parts.length) {
    return 'Evidence result';
  }

  return parts.join(' · ');
};

export const formatEvidenceDate = (value: string | null | undefined) => {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatEvidenceConfidence = (value: number | null | undefined) => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return null;
  }

  const normalized = value >= 0 && value <= 1 ? value : value / 100;
  return `${Math.round(normalized * 100)}%`;
};

export const resolveSuggestedQuestionLabel = (
  question: TwinCompanySuggestedQuestion
) => question.question_text?.trim() || question.chatbot_query?.trim() || '';

export const resolveSuggestedQuestionQuery = (
  question: TwinCompanySuggestedQuestion
) =>
  question.chatbot_query?.trim() ||
  question.question_text?.trim() ||
  '';

export const getDefaultSuggestedQuestion = (
  questions: TwinCompanySuggestedQuestion[] | null | undefined
): TwinCompanySuggestedQuestion | null => {
  if (!questions?.length) {
    return null;
  }

  return (
    [...questions].sort((left, right) => {
      const categoryDiff =
        (left.category_sort_order ?? Number.MAX_SAFE_INTEGER) -
        (right.category_sort_order ?? Number.MAX_SAFE_INTEGER);
      if (categoryDiff !== 0) {
        return categoryDiff;
      }
      return (
        (left.question_sort_order ?? Number.MAX_SAFE_INTEGER) -
        (right.question_sort_order ?? Number.MAX_SAFE_INTEGER)
      );
    })[0] || null
  );
};
