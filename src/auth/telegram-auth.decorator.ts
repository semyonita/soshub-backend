import { applyDecorators, UseGuards } from '@nestjs/common';
import { ApiResponse, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { ErrorDTO } from '../common/dto/error.dto';
import { TelegramAuthGuard } from './telegram.guard';

export function UseTelegramAuth() {
  return applyDecorators(
    UseGuards(TelegramAuthGuard),
    ApiUnauthorizedResponse({ type: ErrorDTO }),
    ApiResponse({ status: 402, type: ErrorDTO }),
    ApiResponse({ status: 451, type: ErrorDTO }),
  );
}
