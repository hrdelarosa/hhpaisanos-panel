import { applyDecorators, BadRequestException } from '@nestjs/common';
import { Transform } from 'class-transformer';
import {
  IsISO8601,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export function TrimmedText(max: number, min = 1) {
  return applyDecorators(
    Transform(({ value }: { value: unknown }) =>
      typeof value === 'string' ? value.trim() : value,
    ),
    IsString(),
    MinLength(min),
    MaxLength(max),
  );
}

export function OperationalDate() {
  return applyDecorators(
    Matches(/^\d{4}-\d{2}-\d{2}$/),
    IsISO8601({ strict: true }),
  );
}

export function assertChanges(dto: object): void {
  if (Object.values(dto).every((value) => value === undefined)) {
    throw new BadRequestException(
      'Proporciona al menos un campo para actualizar',
    );
  }
}

export function assertDateRange(startDate: string, endDate: string): void {
  if (endDate < startDate) {
    throw new BadRequestException(
      'La fecha final debe ser igual o posterior a la inicial',
    );
  }
}
