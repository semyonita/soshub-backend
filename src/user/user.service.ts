import { QueryFailedError, Repository } from 'typeorm';
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './user.entity';
import type { TelegramUserData } from '../auth/auth.types';
import type { UpdateSessionDTO } from './dto/update-session.dto';
import { SessionEntity } from './session.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(SessionEntity)
    private readonly sessionRepository: Repository<SessionEntity>,
  ) {}

  async getOrCreateUser(telegramData: TelegramUserData): Promise<User> {
    let user: User = await this.getByTelegramId(telegramData.id);
    const languageCode = telegramData.language_code ?? 'en';
    if (languageCode.length > 5) {
      Logger.warn(
        `[UserService][getOrCreateUser] Invalid language code: "${languageCode}" (expected 5 characters or less)`,
      );
    }
    Logger.warn(`[UserService][getOrCreateUser] cool`);
    const userData = {
      telegramId: telegramData.id,
      username: telegramData.username,
      firstName: telegramData.first_name,
      lastName: telegramData.last_name,
      photoUrl: telegramData.photo_url,
      languageCode: languageCode.length > 255 ? null : languageCode,
      isPremium: telegramData.is_premium,
    } as Partial<User>;

    if (!user) {
      try {
        user = this.userRepository.create(userData);
        await this.userRepository.save(user);
      } catch (err) {
        if (
          err instanceof QueryFailedError &&
          err.message.includes('duplicate key')
        ) {
          Logger.warn(
            `[UserService][getOrCreateUser][${userData.telegramId}] Duplicate key error while creating user`,
          );
        } else {
          throw err;
        }
      }
    } else {
      const diff = Object.keys(userData).filter(
        (key) => userData[key] !== user[key],
      );
      if (diff.length > 0) {
        await this.userRepository.update(
          { telegramId: telegramData.id },
          userData,
        );
      }
    }

    return user;
  }

  async getByTelegramId(telegramId: bigint): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { telegramId },
    });

    if (!user) {
      return null;
    }

    return user;
  }

  async updateSession(updateInfo: UpdateSessionDTO) {
    const session = await this.sessionRepository.findOneBy({
      user: {
        id: updateInfo.userId,
      },
    });
    if (session) {
      Object.assign(session, updateInfo);
      await this.sessionRepository.save(session);
    } else {
      const newSession = this.sessionRepository.create(updateInfo);
      await this.sessionRepository.save(newSession);
    }
  }
}
