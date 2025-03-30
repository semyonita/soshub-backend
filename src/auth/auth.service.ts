import { Injectable } from '@nestjs/common';
import { AuthDataValidator } from './auth.validator';

@Injectable()
export class AuthService {
  private readonly _validator: AuthDataValidator;
  private readonly _validatorsLocal: AuthDataValidator[] | null = null;

  constructor() {
    this._validator = new AuthDataValidator({
      botToken: process.env.BOT_TOKEN,
    });
    if (process.env.BOT_TOKEN_LOCAL) {
      this._validatorsLocal = process.env.BOT_TOKEN_LOCAL.split(',').map(
        (botToken) =>
          new AuthDataValidator({
            botToken,
          }),
      );
    }
  }

  get validator(): Readonly<AuthDataValidator> {
    return Object.freeze(this._validator);
  }

  get validatorsLocal(): Readonly<AuthDataValidator[]> {
    return Object.freeze(this._validatorsLocal);
  }

  getQueryMap(query: string): Map<string, string> {
    return new Map(new URLSearchParams(query).entries());
  }
}
