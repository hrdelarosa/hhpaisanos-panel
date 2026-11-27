import {
  ConflictException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';

export class InvalidCredentialsError extends UnauthorizedException {
  constructor() {
    super('Usuario o contraseña incorrectos');
  }
}

export class InvalidCurrentPasswordError extends BadRequestException {
  constructor() {
    super('La contraseña actual es incorrecta');
  }
}

export class PasswordUnchangedError extends BadRequestException {
  constructor() {
    super('La nueva contraseña debe ser diferente a la actual');
  }
}

export class CredentialsChangedError extends ConflictException {
  constructor() {
    super('Las credenciales han cambiado. Inicia sesión nuevamente');
  }
}
