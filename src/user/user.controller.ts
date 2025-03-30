import { Controller, Get, Header } from '@nestjs/common';
import { ApiResponse, ApiTags } from '@nestjs/swagger';

import { UserService } from './user.service';
import { UserDTO } from './dto/user.dto';
import { UseTelegramAuth } from '../auth/telegram-auth.decorator';
import { CACHE_MAX_AGE } from './user.constants';
import { UseUserDecorator } from 'src/decorators/use-user.decorator';

@ApiTags('User')
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('tma/me')
  @UseTelegramAuth()
  @Header('Cache-Control', `public, max-age=${CACHE_MAX_AGE}`)
  @ApiResponse({ type: UserDTO, status: 200 })
  getTMAMe(@UseUserDecorator('id') id: bigint): Promise<UserDTO> {
    return this.userService.getByTelegramId(id);
  }
}
