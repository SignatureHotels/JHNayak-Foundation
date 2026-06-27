import { PaginatedResponse } from '@ef-workspace/shared-utility';

export const normalizePagination = (limit: number, offset: number) => {
  const numLimit = Math.min(Math.max(Number(limit) || 100, 1), 2000);
  const numOffset = Math.max(Number(offset) || 0, 0);
  return { numLimit, numOffset };
};

export const buildPaginatedResponse = <T>(
  data: T[],
  total: number,
  limit: number,
  offset: number,
  hasNextPage: boolean
): PaginatedResponse<T> => {
  const { numLimit, numOffset } = normalizePagination(limit, offset);
  return {
    data,
    total,
    page: Math.floor(numOffset / numLimit) + 1,
    limit: numLimit,
    hasNextPage,
  };
};
