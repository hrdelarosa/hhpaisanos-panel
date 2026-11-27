import {
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

export class UserNotFoundError extends NotFoundException {
  constructor() {
    super('User not found');
  }
}

export class UsernameAlreadyExistsError extends ConflictException {
  constructor() {
    super('Username already exists');
  }
}

export class InvalidUserDataError extends BadRequestException {
  constructor(message: string) {
    super(message);
  }
}
