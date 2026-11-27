import type { HealthResponse as HealthResponseContract } from '@hhpaisanos/shared';
import { ApiProperty } from '@nestjs/swagger';

export const HEALTH_SERVICE_NAME = 'HH Paisanos Panel Backend';

export class HealthResponse implements HealthResponseContract {
  @ApiProperty({ example: 'ok' }) status!: string;
  @ApiProperty({ example: HEALTH_SERVICE_NAME }) service!: string;
  @ApiProperty({ example: '1.0.0' }) version!: string;
  @ApiProperty({ example: '2026-01-01T12:00:00.000Z', format: 'date-time' })
  timestamp!: string;
}
