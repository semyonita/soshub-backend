import type { CanActivate, ExecutionContext } from '@nestjs/common';
import {
  Injectable,
  Logger,
  Inject,
  UnauthorizedException,
  InternalServerErrorException,
  HttpException,
} from '@nestjs/common';
import type { JwtPayload } from 'jsonwebtoken';
import { JsonWebTokenError, verify } from 'jsonwebtoken';
import { UserService } from '../user/user.service';
import type { User } from '../user/user.entity';
import { AuthService } from './auth.service';
import type { AuthorizedRequest } from './types';
import type { TelegramUserData } from './auth.types';

const TIMER_CACHE = new Map<string, number>();
const CACHE_TTL = 2000;

@Injectable()
export class TelegramAuthGuard implements CanActivate {
  constructor(
    @Inject() private readonly userService: UserService,
    private readonly authService: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const type = context.getType();
    let token: string | null = null;
    let requestUrl: string;
    let ipAddress: string = '';

    if (type === 'http') {
      const request = context.switchToHttp().getRequest<AuthorizedRequest>();
      token = this.extractTokenFromHttp(request);
      ipAddress = this.extractIpFromHttp(request);
      requestUrl = request.url;
    }

    if (!token) {
      Logger.warn(`[TelegramAuthGuard] No token provided for ${requestUrl}`);
      throw new UnauthorizedException('No token provided');
    }

    return this.validateToken(token, requestUrl, context, ipAddress);
  }

  private extractTokenFromHttp(request: Request): string | null {
    return request.headers['authorization'] ?? null;
  }

  private extractIpFromHttp(request: Request): string | null {
    return request.headers['x-forwarded-for']?.split(', ')[0] ?? '';
  }

  async validateToken(
    token: string,
    requestUrl: string,
    context: ExecutionContext,
    ipAddress: string = '',
  ): Promise<boolean> {
    try {
      const queryMap = this.authService.getQueryMap(token);
      const payload = await this.validatePayload(queryMap, requestUrl);
      if (!payload) {
        throw new UnauthorizedException('Invalid token payload');
      }

      try {
        const user = await this.userService.getOrCreateUser(payload);

        this.setSession(user.id, ipAddress);

        this.injectUserInContext(context, user);

        return true;
      } catch (err) {
        Logger.error(
          `[TelegramAuthGuard][validateToken] Failed to get or create user: ${err.message}`,
          err,
          err.stack,
        );
        throw err;
      }
    } catch (err) {
      if (err instanceof UnauthorizedException) {
        return this.validateJWT(token, context);
      }
      if (err instanceof HttpException) {
        throw err;
      }
      Logger.error(
        `[TelegramAuthGuard][validateToken] Failed to validate token: ${err.message}`,
        err,
        err.stack,
      );
      throw new InternalServerErrorException(
        'Unknown error occurred while validating token',
      );
    }
  }

  private async setSession(userId: string, ipAddress: string) {
    if (!ipAddress) {
      return;
    }
    const currentDate = new Date();
    const currentTime = currentDate.getTime();
    const lastSent = TIMER_CACHE.get(userId);
    if (lastSent) {
      const timeSinceLastAction = currentTime - lastSent;
      if (timeSinceLastAction < CACHE_TTL) {
        return;
      }
    }
    await this.userService.updateSession({
      userId,
      lastLoginAt: currentDate,
      ipAddress,
    });
    TIMER_CACHE.set(userId, currentTime);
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

  private async validateJWT(
    jwt: string,
    context: ExecutionContext,
  ): Promise<boolean> {
    try {
      const data = verify(jwt, process.env.JWT_SECRET) as JwtPayload;
      const user = await this.userService.getByTelegramId(data.id);

      this.injectUserInContext(context, user);
      return true;
    } catch (err) {
      Logger.warn(
        `Not jwt token provided or invalid auth request ${err.message}`,
      );
      if (err instanceof JsonWebTokenError) {
        throw new UnauthorizedException();
      }
      if (err instanceof HttpException) {
        throw err;
      }
      Logger.error(
        `[TelegramAuthGuard][validateJWT] Failed to validate JWT: ${err.message}`,
        err,
        err.stack,
      );
      throw new InternalServerErrorException();
    }
  }

  private injectUserInContext(context: ExecutionContext, user: User): void {
    const type = context.getType();

    if (type === 'http') {
      const request = context.switchToHttp().getRequest<AuthorizedRequest>();
      request.user = user;
    }
  }
}
