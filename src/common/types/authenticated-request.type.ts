import type { Request } from 'express';
import type { AuthenticatedUserModel } from '../../modules/auth/models/authenticated-user.model';

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUserModel;
}
