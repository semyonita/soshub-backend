import type { CanActivate, ExecutionContext } from '@nestjs/common';
import {
  Injectable,
  Logger,
  UnauthorizedException,
  InternalServerErrorException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import type { AuthorizedRequest, LightAuthorizedRequest } from './types';
import type { TelegramUserData } from './auth.types';

@Injectable()
export class LightTelegramAuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const type = context.getType();
    let token: string | null = null;
    let requestUrl: string;

    if (type === 'http') {
      const request = context.switchToHttp().getRequest<AuthorizedRequest>();
      token = this.extractTokenFromHttp(request);
      requestUrl = request.url;
    }

    if (!token) {
      Logger.warn(`[TelegramAuthGuard] No token provided for ${requestUrl}`);
      throw new UnauthorizedException('No token provided');
    }

    return this.validateToken(token, requestUrl, context);
  }

  private extractTokenFromHttp(request: Request): string | null {
    return request.headers['authorization'] ?? null;
  }

  async validateToken(
    token: string,
    requestUrl: string,
    context: ExecutionContext,
  ): Promise<boolean> {
    try {
      const queryMap = this.authService.getQueryMap(token);
      const payload = await this.validatePayload(queryMap, requestUrl);
      if (!payload) {
        throw new UnauthorizedException('Invalid token payload');
      }

      this.injectUserInContext(context, payload);

      return true;
    } catch (err) {
      Logger.error(
        `[TelegramAuthGuard][validateToken] Failed to validate token: ${err.message}`,
        err,
        err.stack,
      );
      if (err instanceof UnauthorizedException) {
        throw err;
      }
      throw new InternalServerErrorException(
        'Unknown error occurred while validating token',
      );
    }
  }

  private async validatePayload(
    queryMap: any,
    requestUrl: string,
  ): Promise<TelegramUserData> {
    try {
      const authResult = this.authService.validator.validate(queryMap);
      if (authResult === null) {
        throw new UnauthorizedException('Invalid auth request');
      }
      return authResult;
    } catch (err) {
      if (!this.authService.validatorsLocal?.length) {
        throw err;
      }
      Logger.warn(
        `[TelegramAuthGuard] Validation failed: ${err.message} for ${requestUrl}. Retrying with local validators...`,
        err,
      );

      let localResult: TelegramUserData | null = null;
      for (const validator of this.authService.validatorsLocal) {
        localResult = validator.validate(queryMap);
        if (localResult) {
          return localResult;
        }
      }
      throw err;
    }
  }

  private injectUserInContext(
    context: ExecutionContext,
    user: TelegramUserData,
  ): void {
    const type = context.getType();

    if (type === 'http') {
      const request = context
        .switchToHttp()
        .getRequest<LightAuthorizedRequest>();
      request.user = user;
    }
  }
}
