import { Controller, Get } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  HEALTH_SERVICE_NAME,
  HealthResponse,
} from '../common/swagger/api.models';
import { Public } from '../common/decorators/public.decorator';

@Controller('health')
@ApiTags('Health')
@Public()
@SkipThrottle()
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Comprobar el estado del servicio' })
  @ApiResponse({ status: 200, type: HealthResponse })
  checkHealth(): HealthResponse {
    return {
      status: 'ok',
      service: HEALTH_SERVICE_NAME,
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    };
  }
}
