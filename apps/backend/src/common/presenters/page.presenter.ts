import type { PaginatedResponse } from '@hhpaisanos/shared';

export function mapPage<T, U>(
  page: PaginatedResponse<T>,
  present: (item: T) => U,
): PaginatedResponse<U> {
  return { ...page, items: page.items.map(present) };
}
