import { ApiProperty } from '@nestjs/swagger';

export class UserDTO {
  @ApiProperty()
  id?: string;

  @ApiProperty()
  telegramId?: bigint;
  @ApiProperty()
  username?: string;
  @ApiProperty()
  firstName?: string;
  @ApiProperty()
  lastName?: string;

  @ApiProperty()
  photoUrl?: string;

  @ApiProperty()
  languageCode?: string;
  @ApiProperty()
  isPremium?: boolean;

  @ApiProperty()
  createdAt?: Date;
  @ApiProperty()
  updatedAt?: Date;
}
