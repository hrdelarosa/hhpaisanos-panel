import type { AuthenticatedUserResponse } from '@hhpaisanos/shared';
import type { AuthenticatedUserModel } from '../models/authenticated-user.model';

export function toAuthenticatedUserResponse(
  user: AuthenticatedUserModel,
): AuthenticatedUserResponse {
  return {
    id: user.userId,
    username: user.username,
    fullName: user.fullName,
  };
}
