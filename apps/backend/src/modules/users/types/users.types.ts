export interface CreateUserInput {
  id: string;
  username: string;
  fullName: string;
  passwordHash: string;
  isActive: boolean;
}

export type UpdateUserInput = Partial<Omit<CreateUserInput, 'id'>>;
