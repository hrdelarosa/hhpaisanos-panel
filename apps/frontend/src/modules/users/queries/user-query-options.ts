import { queryOptions } from "@tanstack/react-query";
import { getUser, listUsers, type UsersFilters } from "../api/users.api";

export const userQueryKeys = {
  all: ["users"] as const,
  lists: ["users", "list"] as const,
  detail: (id: string) => ["users", "detail", id] as const,
};

export function usersQueryOptions(filters: UsersFilters) {
  return queryOptions({
    queryKey: [...userQueryKeys.lists, filters],
    queryFn: ({ signal }) => listUsers(filters, signal),
  });
}

export function userQueryOptions(id: string) {
  return queryOptions({
    queryKey: userQueryKeys.detail(id),
    queryFn: ({ signal }) => getUser(id, signal),
  });
}
