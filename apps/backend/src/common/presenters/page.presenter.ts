import type { PaginatedResponse } from '@hhpaisanos/shared';
import type { PageResult } from '../types/page-result.type';

export function mapPage<T, U>(
  page: PageResult<T>,
  present: (item: T) => U,
): PaginatedResponse<U> {
  const totalPages = Math.ceil(page.total / page.limit);

  return {
    items: page.items.map(present),
    meta: {
      page: page.page,
      limit: page.limit,
      total: page.total,
      totalPages,
      hasPreviousPage: page.page > 1,
      hasNextPage: page.page < totalPages,
    },
  };
}
