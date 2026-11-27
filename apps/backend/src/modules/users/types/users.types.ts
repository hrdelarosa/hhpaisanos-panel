export interface CreateUserInput {
  id: string;
  username: string;
  fullName: string;
  passwordHash: string;
  isActive: boolean;
}

export interface ProvisionUserInput {
  username: string;
  fullName: string;
  password: string;
}
