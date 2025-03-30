import type { User } from '../user/user.entity';
import type { TelegramUserData } from './auth.types';

export interface AuthorizedRequest extends Request {
  user: User;
}

export interface LightAuthorizedRequest extends Request {
  user: TelegramUserData;
}
