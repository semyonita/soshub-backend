import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthService } from './auth.service';
import { TelegramAuthGuard } from './telegram.guard';
import { User } from '../user/user.entity';
import { UserModule } from '../user/user.module';
import { LightTelegramAuthGuard } from './light-telegram.guard';
@Module({
  imports: [TypeOrmModule.forFeature([User]), forwardRef(() => UserModule)],
  providers: [AuthService, TelegramAuthGuard, LightTelegramAuthGuard],
  exports: [AuthService],
})
export class AuthModule {}
